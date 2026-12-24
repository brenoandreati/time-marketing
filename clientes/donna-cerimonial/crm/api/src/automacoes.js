// Automações simples, de ligar e desligar. Nunca mandam mensagem ao cliente: só criam tarefas e avisos para a equipe.
export const AUTOMACOES = {
  confirmar_visita: { nome: 'Confirmar a visita', descricao: 'Quando o contato vai para "Visita agendada", cria a tarefa de confirmar a visita no dia anterior.' },
  espera_2h: { nome: 'Aviso de espera', descricao: 'Mostra na tela Hoje quem está esperando resposta no WhatsApp há mais de 2 horas.' },
  retomar_7d: { nome: 'Retomar contato parado', descricao: 'Todo dia de manhã, cria a tarefa "Retomar contato" para quem está em negociação há 7 dias sem nenhuma mudança e sem tarefa aberta.' },
};

// Hoje no horário de Brasília (UTC-3, sem horário de verão).
export const hojeBR = (deslocDias = 0) => new Date(Date.now() - 3 * 36e5 + deslocDias * 864e5).toISOString().slice(0, 10);

export async function listar(env, ws) {
  const { results } = await env.DB.prepare('SELECT chave, ativa FROM automacoes WHERE workspace_id = ?').bind(ws).all();
  const salvo = Object.fromEntries(results.map((r) => [r.chave, !!r.ativa]));
  return Object.entries(AUTOMACOES).map(([chave, a]) => ({ chave, ...a, ativa: salvo[chave] ?? true }));
}

export const ligada = async (env, ws, chave) => (await listar(env, ws)).find((a) => a.chave === chave).ativa;

export async function mudar(env, ws, chave, ativa) {
  if (!(chave in AUTOMACOES) || typeof ativa !== 'boolean') return false;
  await env.DB.prepare(
    `INSERT INTO automacoes (workspace_id, chave, ativa) VALUES (?, ?, ?)
     ON CONFLICT(workspace_id, chave) DO UPDATE SET ativa = excluded.ativa, atualizado_em = strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
  ).bind(ws, chave, ativa ? 1 : 0).run();
  return true;
}

const dataBR = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
const tarefa = (env, ws, leadId, titulo, vence, resp) => [
  env.DB.prepare('INSERT INTO tarefas (workspace_id, lead_id, titulo, vence_em, responsavel_id) VALUES (?, ?, ?, ?, ?)').bind(ws, leadId, titulo, vence, resp),
  env.DB.prepare('INSERT INTO historico (workspace_id, lead_id, acao) VALUES (?, ?, ?)').bind(ws, leadId, `Automação criou a tarefa "${titulo}" para ${dataBR(vence)}`),
];

// Chamada quando um contato entra em "Visita agendada" (criado ou movido).
export async function aoEntrarEmVisita(env, ws, lead, userId) {
  if (!(await ligada(env, ws, 'confirmar_visita'))) return;
  const titulo = 'Confirmar a visita';
  const ja = await env.DB.prepare('SELECT 1 FROM tarefas WHERE workspace_id = ? AND lead_id = ? AND titulo = ? AND feita_em IS NULL').bind(ws, lead.id, titulo).first();
  if (ja) return;
  const hoje = hojeBR();
  let vence = hoje;
  if (lead.visita_em) {
    const d = new Date(lead.visita_em.slice(0, 10) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - 1);
    vence = d.toISOString().slice(0, 10) > hoje ? d.toISOString().slice(0, 10) : hoje;
  }
  await env.DB.batch(tarefa(env, ws, lead.id, titulo, vence, lead.responsavel_id ?? userId));
}

// Rotina diária (cron). Devolve quantas tarefas criou.
export async function rotinaDiaria(env, ws) {
  if (!(await ligada(env, ws, 'retomar_7d'))) return 0;
  // shortcut: no máximo 200 por dia; o resto entra nos dias seguintes.
  const { results } = await env.DB.prepare(
    `SELECT id, responsavel_id FROM leads l WHERE workspace_id = ? AND etapa IN ('novo','atendimento','orcamento','visita')
       AND atualizado_em < strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days')
       AND NOT EXISTS (SELECT 1 FROM tarefas t WHERE t.workspace_id = l.workspace_id AND t.lead_id = l.id
                       AND (t.feita_em IS NULL OR t.criado_em >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days')))
     LIMIT 200`,
  ).bind(ws).all();
  if (!results.length) return 0;
  const hoje = hojeBR();
  await env.DB.batch(results.flatMap((l) => tarefa(env, ws, l.id, 'Retomar contato', hoje, l.responsavel_id)));
  return results.length;
}
