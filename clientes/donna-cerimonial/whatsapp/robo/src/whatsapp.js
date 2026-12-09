// Comunicação com a API oficial do WhatsApp (Cloud API da Meta).

const versao = (env) => env.GRAPH_VERSION || "v25.0";

// Converte uma resposta do motor no formato da API
export function paraApi(msg, to) {
  const base = { messaging_product: "whatsapp", recipient_type: "individual", to };
  if (msg.tipo === "texto") return { ...base, type: "text", text: { body: msg.texto, preview_url: false } };
  if (msg.tipo === "imagem") return { ...base, type: "image", image: { link: msg.url, ...(msg.legenda ? { caption: msg.legenda } : {}) } };
  if (msg.tipo === "botoes")
    return {
      ...base, type: "interactive",
      interactive: { type: "button", body: { text: msg.texto }, action: { buttons: msg.botoes.slice(0, 3).map((b) => ({ type: "reply", reply: { id: b.id, title: b.titulo } })) } },
    };
  if (msg.tipo === "lista")
    return {
      ...base, type: "interactive",
      interactive: {
        type: "list", body: { text: msg.texto },
        action: { button: msg.botao, sections: [{ title: "Opções", rows: msg.itens.slice(0, 10).map((i) => ({ id: i.id, title: i.titulo, description: i.descricao })) }] },
      },
    };
  throw new Error(`tipo desconhecido: ${msg.tipo}`);
}

// O WhatsApp às vezes entrega o número brasileiro sem o 9 (55 27 9971-5520).
// Em modo de teste a Meta só aceita o número como foi cadastrado, com o 9.
export function comNove(to) {
  const m = /^55(\d{2})([6-9]\d{7})$/.exec(to || "");
  return m ? `55${m[1]}9${m[2]}` : null;
}

export async function enviar(env, to, msg) {
  try {
    return await enviarUma(env, to, msg);
  } catch (e) {
    const alt = comNove(to);
    if (alt && String(e.message).includes("131030")) return await enviarUma(env, alt, msg);
    throw e;
  }
}

async function enviarUma(env, to, msg) {
  const r = await fetch(`https://graph.facebook.com/${versao(env)}/${env.WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(paraApi(msg, to)),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`WhatsApp ${r.status}: ${JSON.stringify(json.error || json)}`);
  return json.messages?.[0]?.id || null;
}

export async function marcarLida(env, wamid) {
  await fetch(`https://graph.facebook.com/${versao(env)}/${env.WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", status: "read", message_id: wamid }),
  }).catch(() => {});
}

// Extrai as mensagens recebidas do corpo do webhook
export function lerWebhook(corpo) {
  const saida = [];
  for (const entry of corpo.entry || [])
    for (const change of entry.changes || []) {
      const v = change.value || {};
      const nomes = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name || ""]));
      for (const m of v.messages || []) {
        let entrada;
        if (m.type === "text") entrada = { tipo: "texto", texto: m.text?.body || "" };
        else if (m.type === "interactive") {
          const r = m.interactive?.list_reply || m.interactive?.button_reply || {};
          entrada = { tipo: "botao", id: r.id, texto: r.title || "" };
        } else if (m.type === "button") entrada = { tipo: "texto", texto: m.button?.text || "" };
        else if (["reaction", "unsupported", "system"].includes(m.type)) continue;
        else entrada = { tipo: "midia", texto: "", midia: m.type };
        saida.push({ wa_id: m.from, nome: nomes[m.from] || "", wamid: m.id, entrada });
      }
    }
  return saida;
}

// Confere a assinatura X-Hub-Signature-256 enviada pela Meta
export async function assinaturaValida(segredo, corpoBruto, cabecalho) {
  if (!cabecalho?.startsWith("sha256=")) return false;
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", chave, new TextEncoder().encode(corpoBruto));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const esperado = cabecalho.slice(7);
  if (hex.length !== esperado.length) return false;
  let dif = 0;
  for (let i = 0; i < hex.length; i++) dif |= hex.charCodeAt(i) ^ esperado.charCodeAt(i);
  return dif === 0;
}
