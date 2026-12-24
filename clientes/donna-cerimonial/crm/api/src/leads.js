import * as auto from './automacoes.js';
// Contatos (leads): validação, CRUD e histórico. Toda consulta filtra por workspace_id.
export const ETAPAS = {
  novo: 'Novo contato', atendimento: 'Em atendimento', orcamento: 'Orçamento enviado', visita: 'Visita agendada',
  fechado: 'Contrato fechado', realizado: 'Evento realizado', perdido: 'Perdido',
};
export const TIPOS = ['Casamento', '15 anos', 'Bodas', 'Corporativo', 'Outro'];
export const ORIGENS = ['Instagram', 'WhatsApp', 'Indicação', 'Google', 'Outro'];
export const MOTIVOS = ['Preço', 'Data ocupada', 'Fechou com outro', 'Parou de responder', 'Desistiu do evento', 'Outro'];

const CAMPOS = ['nome', 'telefone', 'tipo_evento', 'data_evento', 'convidados', 'valor_contrato', 'etapa', 'origem', 'visita_em', 'notas', 'responsavel_id', 'motivo_perda', 'etiquetas'];
const ROTULO = {
  nome: 'nome', telefone: 'WhatsApp', tipo_evento: 'tipo de evento', data_evento: 'data do evento', convidados: 'convidados',
  valor_contrato: 'valor do contrato', origem: 'origem', visita_em: 'visita', notas: 'anotações', responsavel_id: 'responsável', motivo_perda: 'motivo da perda', etiquetas: 'etiquetas',
};

export class ErroValidacao extends Error {}
const falha = (msg) => { throw new ErroValidacao(msg); };
const vazio = (v) => v === undefined || v === null || String(v).trim() === '';

// Telefone brasileiro com DDD vira E.164 sem "+": 27 99999-0000 -> 5527999990000.
export function telefoneE164(v) {
  if (vazio(v)) return null;
  let d = String(v).replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;
  if (d.length < 12 || d.length > 15) falha('WhatsApp inválido. Use DDD e número, por exemplo 27 99999-0000.');
  return d;
}

function data(v, rot) {
  if (vazio(v)) return null;
  const s = String(v);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(Date.parse(s))) falha(`Data inválida em ${rot}.`);
  return s;
}

function dataHora(v) {
  if (vazio(v)) return null;
  const s = String(v).slice(0, 16);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) || isNaN(Date.parse(s))) falha('Data ou hora da visita inválida.');
  return s;
}

function inteiro(v, rot, max) {
  if (vazio(v)) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > max) falha(`Valor inválido em ${rot}.`);
  return n;
}

// Recebe reais (ex. 15000.50) e guarda centavos.
function centavos(v) {
  if (vazio(v)) return null;
  const n = Number(String(v).replace(',', '.'));
  if (!Number.isFinite(n) || n < 0 || n > 100000000) falha('Valor do contrato inválido.');
  return Math.round(n * 100);
}

function texto(v, max, rot) {
  if (vazio(v)) return null;
  const s = String(v).trim();
  if (s.length > max) falha(`${rot} passou de ${max} caracteres.`);
  return s;
}

// Aceita lista ou texto separado por vírgula; guarda JSON sem repetidas.
function etiquetas(v) {
  if (vazio(v)) return null;
  const lista = Array.isArray(v) ? v : String(v).split(',');
  const vistas = new Set(), out = [];
  for (const e of lista) {
    const t = String(e).trim().replace(/\s+/g, ' ');
    if (!t) continue;
    if (t.length > 30) falha('Cada etiqueta pode ter até 30 caracteres.');
    if (vistas.has(t.toLowerCase())) continue;
    vistas.add(t.toLowerCase()); out.push(t);
  }
  if (out.length > 10) falha('Use no máximo 10 etiquetas.');
  return out.length ? JSON.stringify(out) : null;
}

export function validar(body, parcial) {
  if (!body || typeof body !== 'object') falha('Dados inválidos.');
  const out = {};
  for (const k of CAMPOS) {
    if (parcial && !(k in body)) continue;
    const v = body[k];
    if (!parcial && vazio(v) && ['etapa', 'tipo_evento', 'origem'].includes(k)) continue;
    switch (k) {
      case 'nome': out.nome = texto(v, 120, 'Nome') ?? falha('Informe o nome.'); break;
      case 'telefone': out.telefone = telefoneE164(v); break;
      case 'tipo_evento': if (!TIPOS.includes(v)) falha('Tipo de evento inválido.'); out[k] = v; break;
      case 'origem': if (!ORIGENS.includes(v)) falha('Origem inválida.'); out[k] = v; break;
      case 'etapa': if (!(v in ETAPAS)) falha('Etapa inválida.'); out[k] = v; break;
      case 'data_evento': out[k] = data(v, 'data do evento'); break;
      case 'visita_em': out[k] = dataHora(v); break;
      case 'convidados': out[k] = inteiro(v, 'convidados', 100000); break;
      case 'valor_contrato': out[k] = centavos(v); break;
      case 'notas': out[k] = texto(v, 5000, 'Anotações'); break;
      case 'responsavel_id': out[k] = inteiro(v, 'responsável', 1e9); break;
      case 'motivo_perda': if (!vazio(v) && !MOTIVOS.includes(v)) falha('Motivo da perda inválido.'); out[k] = vazio(v) ? null : v; break;
      case 'etiquetas': out[k] = etiquetas(v); break;
    }
  }
  if (!parcial) {
    out.etapa ??= 'novo';
    out.tipo_evento ?? falha('Informe o tipo de evento.');
    out.origem ?? falha('Informe a origem.');
  }
  return out;
}

const COLS = `id, nome, telefone, wa_id, tipo_evento, data_evento, convidados, valor_contrato, etapa, origem, visita_em, notas,
  responsavel_id, robo_pausado, motivo_perda, etiquetas, criado_em, atualizado_em`;
const saida = (l) => ({ ...l, etiquetas: l.etiquetas ? JSON.parse(l.etiquetas) : [] });
const ABERTA = 't.workspace_id = leads.workspace_id AND t.lead_id = leads.id AND t.feita_em IS NULL ORDER BY t.vence_em, t.id LIMIT 1';

// shortcut: devolve até 500 contatos de uma vez; paginar quando passar disso.
export async function listar(env, ws, { q, tipo, etapa }) {
  const where = ['workspace_id = ?'];
  const args = [ws];
  if (q) {
    const like = '%' + String(q).slice(0, 80).replace(/[\\%_]/g, (c) => '\\' + c) + '%';
    const digitos = String(q).replace(/\D/g, '').slice(0, 15);
    if (digitos) { where.push("(nome LIKE ? ESCAPE '\\' OR etiquetas LIKE ? ESCAPE '\\' OR telefone LIKE ?)"); args.push(like, like, '%' + digitos + '%'); }
    else { where.push("(nome LIKE ? ESCAPE '\\' OR etiquetas LIKE ? ESCAPE '\\')"); args.push(like, like); }
  }
  if (tipo && TIPOS.includes(tipo)) { where.push('tipo_evento = ?'); args.push(tipo); }
  if (etapa && etapa in ETAPAS) { where.push('etapa = ?'); args.push(etapa); }
  const { results } = await env.DB.prepare(
    `SELECT ${COLS}, (SELECT t.titulo FROM tarefas t WHERE ${ABERTA}) AS proxima_tarefa, (SELECT t.vence_em FROM tarefas t WHERE ${ABERTA}) AS proxima_tarefa_em
     FROM leads WHERE ${where.join(' AND ')} ORDER BY atualizado_em DESC LIMIT 500`,
  ).bind(...args).all();
  return results.map(saida);
}

export async function obter(env, ws, id) {
  const lead = await env.DB.prepare(`SELECT ${COLS} FROM leads WHERE workspace_id = ? AND id = ?`).bind(ws, id).first();
  if (!lead) return null;
  const { results: historico } = await env.DB.prepare(
    `SELECT h.acao, h.criado_em, u.nome AS autor FROM historico h LEFT JOIN users u ON u.id = h.user_id
     WHERE h.workspace_id = ? AND h.lead_id = ? ORDER BY h.criado_em DESC, h.id DESC LIMIT 200`,
  ).bind(ws, id).all();
  const { results: tarefas } = await env.DB.prepare(
    `SELECT t.id, t.titulo, t.vence_em, t.feita_em, t.responsavel_id, u.nome AS responsavel FROM tarefas t LEFT JOIN users u ON u.id = t.responsavel_id
     WHERE t.workspace_id = ? AND t.lead_id = ? ORDER BY t.feita_em IS NOT NULL, t.vence_em, t.id LIMIT 200`,
  ).bind(ws, id).all();
  return { ...saida(lead), historico, tarefas };
}

export const hist = (env, ws, lead, user, acao) =>
  env.DB.prepare('INSERT INTO historico (workspace_id, lead_id, user_id, acao) VALUES (?, ?, ?, ?)').bind(ws, lead, user, acao);

export async function conferirResponsavel(env, ws, d) {
  if (d.responsavel_id == null) return;
  const u = await env.DB.prepare('SELECT 1 FROM users WHERE workspace_id = ? AND id = ?').bind(ws, d.responsavel_id).first();
  if (!u) falha('Responsável inválido.');
}

export async function criar(env, s, body) {
  const d = validar(body, false);
  await conferirResponsavel(env, s.workspace_id, d);
  const ks = Object.keys(d);
  const novo = await env.DB.prepare(
    `INSERT INTO leads (workspace_id, ${ks.join(', ')}) VALUES (?, ${ks.map(() => '?').join(', ')}) RETURNING id`,
  ).bind(s.workspace_id, ...ks.map((k) => d[k])).first();
  await hist(env, s.workspace_id, novo.id, s.id, `criou o contato em ${ETAPAS[d.etapa]}`).run();
  if (d.etapa === 'visita') await auto.aoEntrarEmVisita(env, s.workspace_id, { id: novo.id, ...d }, s.id);
  return obter(env, s.workspace_id, novo.id);
}

export async function atualizar(env, s, id, body) {
  const atual = await env.DB.prepare(`SELECT ${COLS} FROM leads WHERE workspace_id = ? AND id = ?`).bind(s.workspace_id, id).first();
  if (!atual) return null;
  const d = validar(body, true);
  await conferirResponsavel(env, s.workspace_id, d);
  // Saiu de Perdido: o motivo antigo não vale mais.
  if (d.etapa && d.etapa !== 'perdido' && atual.motivo_perda && !('motivo_perda' in d)) d.motivo_perda = null;
  const mudou = Object.keys(d).filter((k) => d[k] !== atual[k]);
  if (!mudou.length) return obter(env, s.workspace_id, id);
  const passos = [
    env.DB.prepare(
      `UPDATE leads SET ${mudou.map((k) => `${k} = ?`).join(', ')}, atualizado_em = strftime('%Y-%m-%dT%H:%M:%fZ','now')
       WHERE workspace_id = ? AND id = ?`,
    ).bind(...mudou.map((k) => d[k]), s.workspace_id, id),
  ];
  if (mudou.includes('etapa')) passos.push(hist(env, s.workspace_id, id, s.id, `mudou a etapa de ${ETAPAS[atual.etapa]} para ${ETAPAS[d.etapa]}`));
  if (mudou.includes('motivo_perda') && d.motivo_perda) passos.push(hist(env, s.workspace_id, id, s.id, `marcou o motivo da perda: ${d.motivo_perda}`));
  const outros = mudou.filter((k) => k !== 'etapa' && k !== 'motivo_perda');
  if (outros.length) passos.push(hist(env, s.workspace_id, id, s.id, `editou ${outros.map((k) => ROTULO[k]).join(', ')}`));
  await env.DB.batch(passos);
  if (d.etapa === 'visita' && atual.etapa !== 'visita') await auto.aoEntrarEmVisita(env, s.workspace_id, { ...atual, ...d }, s.id);
  return obter(env, s.workspace_id, id);
}

export async function excluir(env, s, id) {
  const r = await env.DB.prepare('DELETE FROM leads WHERE workspace_id = ? AND id = ?').bind(s.workspace_id, id).run();
  return r.meta.changes > 0;
}

export async function equipe(env, ws) {
  const { results } = await env.DB.prepare('SELECT id, nome FROM users WHERE workspace_id = ? ORDER BY nome').bind(ws).all();
  return results;
}
