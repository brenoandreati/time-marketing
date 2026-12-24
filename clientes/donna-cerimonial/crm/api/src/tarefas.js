// Tarefas ligadas a um contato ("ligar", "mandar proposta"). Toda consulta filtra por workspace_id.
import { ErroValidacao, hist, conferirResponsavel } from './leads.js';

const falha = (msg) => { throw new ErroValidacao(msg); };
const dataBR = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);

function validar(b) {
  if (!b || typeof b !== 'object') falha('Dados inválidos.');
  const titulo = String(b.titulo ?? '').trim();
  if (!titulo) falha('Escreva o que precisa ser feito.');
  if (titulo.length > 200) falha('A tarefa passou de 200 caracteres.');
  const vence_em = String(b.vence_em ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(vence_em) || isNaN(Date.parse(vence_em))) falha('Escolha a data da tarefa.');
  let responsavel_id = null;
  if (b.responsavel_id !== undefined && b.responsavel_id !== null && b.responsavel_id !== '') {
    responsavel_id = Number(b.responsavel_id);
    if (!Number.isInteger(responsavel_id) || responsavel_id < 1) falha('Responsável inválido.');
  }
  return { titulo, vence_em, responsavel_id };
}

export async function criar(env, s, leadId, body) {
  const ws = s.workspace_id;
  const lead = await env.DB.prepare('SELECT id FROM leads WHERE workspace_id = ? AND id = ?').bind(ws, leadId).first();
  if (!lead) return null;
  const d = validar(body);
  await conferirResponsavel(env, ws, d);
  const [r] = await env.DB.batch([
    env.DB.prepare('INSERT INTO tarefas (workspace_id, lead_id, titulo, vence_em, responsavel_id, criado_por) VALUES (?, ?, ?, ?, ?, ?) RETURNING id')
      .bind(ws, leadId, d.titulo, d.vence_em, d.responsavel_id, s.id),
    hist(env, ws, leadId, s.id, `criou a tarefa "${d.titulo}" para ${dataBR(d.vence_em)}`),
  ]);
  return r.results[0].id;
}

// shortcut: devolve até 500 tarefas abertas; paginar se a equipe acumular mais que isso.
export async function abertas(env, ws) {
  const { results } = await env.DB.prepare(
    `SELECT t.id, t.titulo, t.vence_em, t.responsavel_id, u.nome AS responsavel, l.id AS lead_id, l.nome AS lead_nome, l.etapa
     FROM tarefas t JOIN leads l ON l.id = t.lead_id AND l.workspace_id = t.workspace_id LEFT JOIN users u ON u.id = t.responsavel_id
     WHERE t.workspace_id = ? AND t.feita_em IS NULL ORDER BY t.vence_em, t.id LIMIT 500`,
  ).bind(ws).all();
  return results;
}

export async function marcar(env, s, id, feita) {
  const ws = s.workspace_id;
  const t = await env.DB.prepare('SELECT lead_id, titulo FROM tarefas WHERE workspace_id = ? AND id = ?').bind(ws, id).first();
  if (!t) return false;
  if (typeof feita !== 'boolean') falha('Dados inválidos.');
  await env.DB.batch([
    env.DB.prepare(`UPDATE tarefas SET feita_em = ${feita ? "strftime('%Y-%m-%dT%H:%M:%fZ','now')" : 'NULL'} WHERE workspace_id = ? AND id = ?`).bind(ws, id),
    hist(env, ws, t.lead_id, s.id, `${feita ? 'concluiu' : 'reabriu'} a tarefa "${t.titulo}"`),
  ]);
  return true;
}

export async function excluir(env, s, id) {
  const ws = s.workspace_id;
  const t = await env.DB.prepare('SELECT lead_id, titulo FROM tarefas WHERE workspace_id = ? AND id = ?').bind(ws, id).first();
  if (!t) return false;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM tarefas WHERE workspace_id = ? AND id = ?').bind(ws, id),
    hist(env, ws, t.lead_id, s.id, `apagou a tarefa "${t.titulo}"`),
  ]);
  return true;
}
