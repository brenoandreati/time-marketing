// Robô de WhatsApp da Donna · Cloudflare Worker
// Rotas:
//   GET/POST /webhook          → recebe mensagens da Meta
//   GET      /painel           → painel de atendimento + simulador (com senha)
//   /api/...                   → usado pelo painel (com senha)

import { processar } from "./engine.js";
import { enviar, marcarLida, lerWebhook, assinaturaValida } from "./whatsapp.js";
import * as db from "./db.js";
import PAINEL_HTML from "./painel.html";
import PRIVACIDADE_HTML from "./privacidade.html";

const H24 = 24 * 60 * 60 * 1000;
const json = (dados, status = 200) => new Response(JSON.stringify(dados), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

// ---------- atendimento (usado pelo webhook e pelo simulador) ----------
export async function atender(env, { wa_id, nome = "", wamid = null, entrada, simulado = false }, agora = Date.now()) {
  const contato = await db.carregarContato(env.DB, wa_id, nome);
  if (simulado) contato.simulado = true;

  const nova = await db.registrarMensagem(env.DB, { wa_id, direcao: "entrada", autor: "cliente", conteudo: entrada, wamid, agora });
  if (!nova) return { duplicada: true, respostas: [] };

  const { contato: c, respostas, eventos } = processar(contato, entrada, agora);
  c.simulado = contato.simulado;
  await db.salvarContato(env.DB, c, agora, { entrada: true });

  const envia = !c.simulado && env.WHATSAPP_TOKEN;
  if (envia && wamid) await marcarLida(env, wamid);
  for (const msg of respostas) {
    let id = null, erro = null;
    if (envia) {
      try { id = await enviar(env, wa_id, msg); } catch (e) { erro = String(e.message || e); console.error(erro); }
    }
    await db.registrarMensagem(env.DB, { wa_id, direcao: "saida", autor: "robo", conteudo: msg, wamid: id, erro, agora });
  }

  for (const ev of eventos) {
    if (ev.tipo !== "handoff") continue;
    await db.registrarMensagem(env.DB, { wa_id, direcao: "saida", autor: "sistema", conteudo: { tipo: "nota", texto: ev.resumo }, agora });
    // Aviso no WhatsApp da Donna (só chega se ela tiver falado com o número do robô nas últimas 24 horas)
    if (envia && env.NOTIFICAR_NUMERO) {
      try { await enviar(env, env.NOTIFICAR_NUMERO, { tipo: "texto", texto: ev.resumo }); } catch (e) { console.error("aviso:", e.message); }
    }
  }
  return { respostas, eventos };
}

// ---------- senha do painel ----------
function autorizado(req, env) {
  const h = req.headers.get("Authorization") || "";
  if (!h.startsWith("Basic ")) return false;
  const [, senha] = atob(h.slice(6)).split(":");
  return !!env.PAINEL_SENHA && senha === env.PAINEL_SENHA;
}
const pedirSenha = () => new Response("Senha necessária", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Painel Donna", charset="UTF-8"' } });

// ---------- rotas ----------
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;

    // Verificação do webhook (feita pela Meta uma vez, ao configurar)
    if (p === "/webhook" && req.method === "GET") {
      const ok = url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env.VERIFY_TOKEN;
      return ok ? new Response(url.searchParams.get("hub.challenge")) : new Response("Token inválido", { status: 403 });
    }

    // Mensagens recebidas
    if (p === "/webhook" && req.method === "POST") {
      const bruto = await req.text();
      if (env.APP_SECRET && !(await assinaturaValida(env.APP_SECRET, bruto, req.headers.get("X-Hub-Signature-256"))))
        return new Response("Assinatura inválida", { status: 401 });
      let corpo;
      try { corpo = JSON.parse(bruto); } catch { return new Response("JSON inválido", { status: 400 }); }
      // Status de entrega: guarda a falha na mensagem enviada, para aparecer no painel
      for (const e of corpo.entry || [])
        for (const ch of e.changes || [])
          for (const st of ch.value?.statuses || []) {
            console.log("status", st.status, st.recipient_id, JSON.stringify(st.errors || ""));
            if (st.status === "failed" && st.id) {
              const motivo = (st.errors || []).map((x) => `${x.code}: ${x.error_data?.details || x.message || x.title}`).join("; ");
              ctx.waitUntil(env.DB.prepare("UPDATE mensagens SET erro = ? WHERE wamid = ?").bind(motivo || "falha na entrega", st.id).run().catch(() => {}));
            }
          }
      const tarefas = lerWebhook(corpo).map((m) => atender(env, m).catch((e) => console.error("atender:", e)));
      ctx.waitUntil(Promise.all(tarefas));
      return new Response("ok");
    }

    if (p === "/") return Response.redirect(new URL("/painel", url).toString(), 302);
    if (p === "/saude") return json({ ok: true, whatsapp: !!env.WHATSAPP_TOKEN });
    if (p === "/privacidade") return new Response(PRIVACIDADE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });

    // Daqui pra baixo, só com senha
    if (p === "/painel" || p.startsWith("/api/")) {
      if (!env.PAINEL_SENHA) return new Response("Configure a variável PAINEL_SENHA", { status: 500 });
      if (!autorizado(req, env)) return pedirSenha();
    }

    if (p === "/painel") return new Response(PAINEL_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });

    if (p === "/api/conversas" && req.method === "GET") {
      const simulado = url.searchParams.get("simulado") === "1";
      return json(await db.listarConversas(env.DB, { simulado, filtro: url.searchParams.get("filtro") || "todas" }));
    }

    const m = p.match(/^\/api\/conversas\/([^/]+)(?:\/(\w+))?$/);
    if (m) {
      const wa_id = decodeURIComponent(m[1]);
      const acao = m[2];
      const agora = Date.now();
      const c = await db.carregarContato(env.DB, wa_id);
      if (c.novo) return json({ erro: "Conversa não encontrada" }, 404);

      if (!acao && req.method === "GET")
        return json({ contato: c, mensagens: await db.mensagensDe(env.DB, wa_id, +(url.searchParams.get("depois") || 0)) });

      const body = await req.json().catch(() => ({}));

      if (acao === "responder" && req.method === "POST") {
        const texto = String(body.texto || "").trim();
        if (!texto) return json({ erro: "Mensagem vazia" }, 400);
        if (!c.simulado && agora - (c.ultima_entrada || 0) > H24)
          return json({ erro: "Passou de 24 horas desde a última mensagem do cliente. O WhatsApp só deixa responder com um modelo aprovado." }, 409);
        let id = null, erro = null;
        if (!c.simulado && env.WHATSAPP_TOKEN) {
          try { id = await enviar(env, wa_id, { tipo: "texto", texto }); } catch (e) { erro = String(e.message || e); }
        }
        await db.registrarMensagem(env.DB, { wa_id, direcao: "saida", autor: "equipe", conteudo: { tipo: "texto", texto }, wamid: id, erro, agora });
        c.pausado_ate = agora + H24;
        c.aguardando_humano = false;
        await db.salvarContato(env.DB, c, agora);
        return erro ? json({ erro }, 502) : json({ ok: true });
      }

      if (acao === "robo" && req.method === "POST") {
        c.pausado_ate = body.ativo ? 0 : agora + 365 * H24;
        if (body.ativo) { c.aguardando_humano = false; c.estado = "menu"; c.erros = 0; }
        await db.salvarContato(env.DB, c, agora);
        return json({ ok: true });
      }

      if (acao === "etiqueta" && req.method === "POST") {
        c.etiqueta = String(body.etiqueta || "novo");
        if (body.resolvido) c.aguardando_humano = false;
        await db.salvarContato(env.DB, c, agora);
        return json({ ok: true });
      }

      if (acao === "resolver" && req.method === "POST") {
        c.aguardando_humano = false;
        await db.salvarContato(env.DB, c, agora);
        return json({ ok: true });
      }
    }

    // Diagnóstico da ligação com a Meta (GET lê, POST inscreve a conta no app)
    if (p === "/api/diagnostico") {
      const v = env.GRAPH_VERSION || "v25.0";
      const h = { Authorization: `Bearer ${env.WHATSAPP_TOKEN}` };
      const g = (u, m = "GET") => fetch(`https://graph.facebook.com/${v}/${u}`, { method: m, headers: h }).then((r) => r.json()).catch((e) => ({ erro: String(e) }));
      const out = {};
      if (req.method === "POST" && env.WABA_ID) out.inscricao = await g(`${env.WABA_ID}/subscribed_apps`, "POST");
      out.numero = await g(`${env.WHATSAPP_PHONE_ID}?fields=display_phone_number,verified_name,quality_rating,code_verification_status,platform_type`);
      if (env.WABA_ID) out.apps_inscritos = await g(`${env.WABA_ID}/subscribed_apps`);
      return json(out);
    }

    if (p === "/api/metricas") {
      const dias = +(url.searchParams.get("dias") || 30);
      return json(await db.metricas(env.DB, Date.now() - dias * H24, url.searchParams.get("simulado") === "1"));
    }

    if (p === "/api/simular" && req.method === "POST") {
      const b = await req.json();
      const wa_id = `sim-${String(b.wa_id || "teste").replace(/[^\w-]/g, "").slice(0, 30)}`;
      const r = await atender(env, { wa_id, nome: b.nome || "Teste", entrada: b.entrada, simulado: true });
      return json({ wa_id, ...r });
    }

    if (p === "/api/simulador" && req.method === "DELETE") {
      await db.apagarSimulados(env.DB);
      return json({ ok: true });
    }

    return new Response("Não encontrado", { status: 404 });
  },
};
