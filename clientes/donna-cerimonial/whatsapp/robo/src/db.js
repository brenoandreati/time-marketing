// Acesso ao banco D1 (SQLite da Cloudflare).
import { contatoNovo } from "./engine.js";

export async function carregarContato(db, wa_id, nome = "") {
  const r = await db.prepare("SELECT * FROM contatos WHERE wa_id = ?").bind(wa_id).first();
  if (!r) return { ...contatoNovo(wa_id, nome), novo: true };
  return {
    ...r,
    nome_perfil: r.nome_perfil || nome,
    dados: JSON.parse(r.dados || "{}"),
    aguardando_humano: !!r.aguardando_humano,
    optout: !!r.optout,
    simulado: !!r.simulado,
  };
}

export async function salvarContato(db, c, agora, { entrada = false } = {}) {
  await db.prepare(`INSERT INTO contatos (wa_id, nome_perfil, estado, dados, origem, etiqueta, aguardando_humano, pausado_ate, optout, erros, simulado, criado_em, atualizado_em, ultima_entrada)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?12, ?13)
    ON CONFLICT(wa_id) DO UPDATE SET nome_perfil=?2, estado=?3, dados=?4, origem=?5, etiqueta=?6, aguardando_humano=?7, pausado_ate=?8, optout=?9, erros=?10, atualizado_em=?12,
      ultima_entrada=COALESCE(?13, ultima_entrada)`)
    .bind(c.wa_id, c.nome_perfil || "", c.estado, JSON.stringify(c.dados || {}), c.origem, c.etiqueta, c.aguardando_humano ? 1 : 0, c.pausado_ate || 0,
      c.optout ? 1 : 0, c.erros || 0, c.simulado ? 1 : 0, agora, entrada ? agora : null)
    .run();
}

// Devolve false se a mensagem (wamid) já foi registrada: a Meta às vezes reenvia o webhook
export async function registrarMensagem(db, { wa_id, direcao, autor, conteudo, wamid = null, erro = null, agora }) {
  try {
    await db.prepare("INSERT INTO mensagens (wa_id, direcao, autor, conteudo, wamid, erro, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(wa_id, direcao, autor, JSON.stringify(conteudo), wamid, erro, agora).run();
    return true;
  } catch (e) {
    if (String(e).includes("UNIQUE")) return false;
    throw e;
  }
}

export async function listarConversas(db, { simulado = false, filtro = "todas" } = {}) {
  let where = "c.simulado = ?";
  if (filtro === "aguardando") where += " AND c.aguardando_humano = 1";
  const { results } = await db.prepare(`SELECT c.*, (SELECT conteudo FROM mensagens m WHERE m.wa_id = c.wa_id ORDER BY m.id DESC LIMIT 1) AS ultima
    FROM contatos c WHERE ${where} ORDER BY c.atualizado_em DESC LIMIT 300`).bind(simulado ? 1 : 0).all();
  return results.map((r) => ({ ...r, dados: JSON.parse(r.dados || "{}"), ultima: r.ultima ? JSON.parse(r.ultima) : null }));
}

export async function mensagensDe(db, wa_id, depoisDe = 0) {
  const { results } = await db.prepare("SELECT id, direcao, autor, conteudo, erro, criado_em FROM mensagens WHERE wa_id = ? AND id > ? ORDER BY id LIMIT 500")
    .bind(wa_id, depoisDe).all();
  return results.map((r) => ({ ...r, conteudo: JSON.parse(r.conteudo) }));
}

export async function metricas(db, desde, simulado = false) {
  const s = simulado ? 1 : 0;
  const um = (sql, ...b) => db.prepare(sql).bind(...b).first().then((r) => r?.n || 0);
  const [novos, instagram, aguardando] = await Promise.all([
    um("SELECT COUNT(*) n FROM contatos WHERE simulado = ? AND criado_em >= ?", s, desde),
    um("SELECT COUNT(*) n FROM contatos WHERE simulado = ? AND criado_em >= ? AND origem = 'instagram'", s, desde),
    um("SELECT COUNT(*) n FROM contatos WHERE simulado = ? AND aguardando_humano = 1", s),
  ]);
  const { results } = await db.prepare("SELECT etiqueta, COUNT(*) n FROM contatos WHERE simulado = ? AND criado_em >= ? GROUP BY etiqueta").bind(s, desde).all();
  const porEtiqueta = Object.fromEntries(results.map((r) => [r.etiqueta, r.n]));
  return { novos, instagram, aguardando, porEtiqueta };
}

export async function apagarSimulados(db) {
  await db.batch([
    db.prepare("DELETE FROM mensagens WHERE wa_id IN (SELECT wa_id FROM contatos WHERE simulado = 1)"),
    db.prepare("DELETE FROM contatos WHERE simulado = 1"),
  ]);
}
