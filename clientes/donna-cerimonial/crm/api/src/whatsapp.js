// WhatsApp: o robô donna-whatsapp recebe o webhook da Meta (com assinatura validada) e guarda as conversas no banco dele.
// O CRM lê esse banco (BOT_DB) e pede ao robô (BOT, service binding) para responder e para pausar/religar o atendimento automático.
import { ErroValidacao } from './leads.js';

const DIA = 24 * 60 * 60 * 1000;
export const WS_DO_ROBO = 1; // o robô atende só a Donna; outros workspaces não têm WhatsApp ainda

// DDD + 8 últimos dígitos: casa 5527999990000 com 552799990000 (WhatsApp às vezes manda sem o 9).
const chaveTel = (t) => {
  const d = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  return d.length >= 10 ? d.slice(0, 2) + d.slice(-8) : null;
};

export function textoDa(conteudo) {
  let c;
  try { c = JSON.parse(conteudo || '{}'); } catch { return String(conteudo || ''); }
  if (c.texto) return c.texto;
  if (c.tipo === 'midia') return `[${c.midia || 'mídia'}]`;
  if (c.tipo === 'imagem') return '[imagem]';
  return '';
}

// Toda conversa real do robô vira (ou se liga a) um contato do CRM.
// shortcut: varre até 1000 conversas a cada chamada; trocar por marca de "última sincronização" quando passar disso.
export async function sincronizar(env, ws) {
  if (ws !== WS_DO_ROBO || !env.BOT_DB) return;
  const { results: contatos } = await env.BOT_DB.prepare(
    "SELECT wa_id, nome_perfil FROM contatos WHERE simulado = 0 AND wa_id NOT LIKE 'sim-%' ORDER BY criado_em DESC LIMIT 1000",
  ).all();
  if (!contatos.length) return;
  const { results: leads } = await env.DB.prepare('SELECT id, telefone, wa_id FROM leads WHERE workspace_id = ?').bind(ws).all();
  const ligados = new Set(leads.map((l) => l.wa_id).filter(Boolean));
  const porTel = new Map(leads.filter((l) => !l.wa_id && l.telefone).map((l) => [chaveTel(l.telefone), l.id]));
  const passos = [];
  for (const c of contatos) {
    if (ligados.has(c.wa_id)) continue;
    const existente = porTel.get(chaveTel(c.wa_id));
    if (existente) {
      porTel.delete(chaveTel(c.wa_id));
      passos.push(env.DB.prepare('UPDATE leads SET wa_id = ? WHERE workspace_id = ? AND id = ? AND wa_id IS NULL').bind(c.wa_id, ws, existente));
    } else {
      const nome = (c.nome_perfil || '').trim().slice(0, 120) || '+' + c.wa_id;
      passos.push(env.DB.prepare(
        `INSERT INTO leads (workspace_id, nome, telefone, wa_id, tipo_evento, etapa, origem) VALUES (?, ?, ?, ?, 'Outro', 'novo', 'WhatsApp')
         ON CONFLICT(workspace_id, wa_id) DO NOTHING`,
      ).bind(ws, nome, c.wa_id.replace(/\D/g, '').slice(0, 15), c.wa_id));
      passos.push(env.DB.prepare(
        `INSERT INTO historico (workspace_id, lead_id, acao) SELECT ?, id, 'chegou pelo WhatsApp' FROM leads
         WHERE workspace_id = ? AND wa_id = ? AND NOT EXISTS (SELECT 1 FROM historico h WHERE h.lead_id = leads.id)`,
      ).bind(ws, ws, c.wa_id));
    }
  }
  if (passos.length) await env.DB.batch(passos);
}

const estado = (c, agora) => ({
  janela_aberta: agora - (c.ultima_entrada || 0) < DIA,
  robo_pausado: (c.pausado_ate || 0) > agora,
  aguardando_humano: !!c.aguardando_humano,
});

export async function conversas(env, ws) {
  if (ws !== WS_DO_ROBO || !env.BOT_DB) return [];
  await sincronizar(env, ws);
  const { results } = await env.BOT_DB.prepare(
    `SELECT c.wa_id, c.nome_perfil, c.aguardando_humano, c.pausado_ate, c.ultima_entrada, m.conteudo, m.direcao, m.autor, m.criado_em
     FROM contatos c JOIN mensagens m ON m.id = (SELECT MAX(id) FROM mensagens WHERE wa_id = c.wa_id AND autor != 'sistema')
     WHERE c.simulado = 0 AND c.wa_id NOT LIKE 'sim-%' ORDER BY m.criado_em DESC LIMIT 300`,
  ).all();
  const { results: leads } = await env.DB.prepare('SELECT id, nome, wa_id, etapa, responsavel_id FROM leads WHERE workspace_id = ? AND wa_id IS NOT NULL').bind(ws).all();
  const porWa = new Map(leads.map((l) => [l.wa_id, l]));
  const agora = Date.now();
  return results.filter((c) => porWa.has(c.wa_id)).map((c) => {
    const l = porWa.get(c.wa_id);
    return {
      lead_id: l.id, nome: l.nome, etapa: l.etapa, responsavel_id: l.responsavel_id, ultima: textoDa(c.conteudo).slice(0, 140), ultima_autor: c.autor,
      ultima_em: new Date(c.criado_em).toISOString(), sem_resposta: c.direcao === 'entrada' || !!c.aguardando_humano, ...estado(c, agora),
    };
  });
}

export async function conversaDoLead(env, ws, lead) {
  if (ws !== WS_DO_ROBO || !env.BOT_DB || !lead.wa_id) return null;
  const c = await env.BOT_DB.prepare('SELECT wa_id, aguardando_humano, pausado_ate, ultima_entrada FROM contatos WHERE wa_id = ?').bind(lead.wa_id).first();
  if (!c) return null;
  const { results } = await env.BOT_DB.prepare(
    'SELECT id, direcao, autor, conteudo, erro, criado_em FROM mensagens WHERE wa_id = ? ORDER BY id DESC LIMIT 100',
  ).bind(lead.wa_id).all();
  return {
    ...estado(c, Date.now()),
    ligado: !!env.BOT_SENHA,
    mensagens: results.reverse().map((m) => ({
      id: m.id, direcao: m.direcao, autor: m.autor, texto: textoDa(m.conteudo), erro: m.erro || null, em: new Date(m.criado_em).toISOString(),
    })),
  };
}

// Pede ao robô para agir. Ele aplica a janela de 24h e pausa o robô por 24h quando a equipe responde.
async function pedirAoRobo(env, wa_id, acao, dados) {
  if (!env.BOT || !env.BOT_SENHA) throw new ErroValidacao('O CRM ainda não está ligado ao robô do WhatsApp. Falta cadastrar a senha do painel do robô (BOT_SENHA).');
  let r;
  try {
    r = await env.BOT.fetch(`https://donna-whatsapp/api/conversas/${encodeURIComponent(wa_id)}/${acao}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa('crm:' + env.BOT_SENHA) },
      body: JSON.stringify(dados),
    });
  } catch {
    throw new ErroRobo(502, 'Não consegui falar com o robô do WhatsApp agora. Tente de novo em instantes.');
  }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new ErroRobo(502, 'A senha do robô cadastrada no CRM não confere. Confira a BOT_SENHA.');
  if (!r.ok) throw new ErroRobo(r.status === 409 ? 409 : 502, j.erro || 'O robô recusou o pedido.');
  return j;
}

export class ErroRobo extends Error { constructor(status, msg) { super(msg); this.status = status; } }

export async function responder(env, wa_id, texto) {
  const t = String(texto || '').trim();
  if (!t) throw new ErroValidacao('Escreva a mensagem antes de enviar.');
  if (t.length > 4000) throw new ErroValidacao('Mensagem longa demais (máximo 4.000 caracteres).');
  return pedirAoRobo(env, wa_id, 'responder', { texto: t });
}

export const robo = (env, wa_id, ativo) => pedirAoRobo(env, wa_id, 'robo', { ativo: !!ativo });
