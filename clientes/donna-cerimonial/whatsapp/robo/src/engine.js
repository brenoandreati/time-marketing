// Motor da conversa. Função pura: recebe o contato e a mensagem, devolve o contato
// atualizado, as respostas a enviar e os eventos (ex.: passar para a equipe).
// Não fala com WhatsApp nem com banco: isso fica em index.js.

import { NEGOCIO, PACOTES, FOTOS, CAPACIDADE, RESPOSTAS, MENU, PROXIMO_PASSO } from "./conteudo.js";

const H24 = 24 * 60 * 60 * 1000;
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

export function normalizar(t = "") {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function contatoNovo(wa_id, nome_perfil = "") {
  return {
    wa_id, nome_perfil, estado: "novo", dados: {}, origem: "outro", etiqueta: "novo",
    aguardando_humano: false, pausado_ate: 0, optout: false, erros: 0,
  };
}

// ---------- horário (Brasília, UTC-3, sem horário de verão) ----------
function brt(agora) {
  const d = new Date(agora - 3 * 3600 * 1000);
  return { dia: d.getUTCDay(), hora: d.getUTCHours() + d.getUTCMinutes() / 60 };
}

export function dentroDoHorario(agora) {
  const { dia, hora } = brt(agora);
  const h = NEGOCIO.horario;
  return h.dias.includes(dia) && hora >= h.inicio && hora < h.fim;
}

function quandoVolta(agora) {
  const h = NEGOCIO.horario;
  const { dia, hora } = brt(agora);
  if (h.dias.includes(dia) && hora < h.inicio) return `hoje a partir das ${h.inicio}h`;
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    if (h.dias.includes(d)) return `${i === 1 ? "amanhã" : DIAS[d]} a partir das ${h.inicio}h`;
  }
  return "em breve";
}

// ---------- mensagens ----------
const txt = (texto) => ({ tipo: "texto", texto });

function menu(texto) {
  return {
    tipo: "lista",
    texto,
    botao: "Ver opções",
    itens: MENU.map((m, i) => ({ id: m.id, titulo: `${i + 1}. ${m.titulo}`, descricao: m.descricao })),
  };
}

const MSG_BOAS_VINDAS =
  `Oi! Que bom ter você aqui ✨ Aqui é a equipe ${NEGOCIO.nome}, em ${NEGOCIO.bairro}.\n\n` +
  `Me conta, o que você está planejando? Toca em *Ver opções* ou responde com o número.`;

function textoPacote(tipo, nome) {
  const p = PACOTES[tipo] || PACOTES.outros;
  const abertura = nome ? `Perfeito, ${nome}!` : "Perfeito!";
  const preco = p.preco
    ? `Nosso pacote de ${p.titulo.toLowerCase()} sai ${p.preco}, com tudo num lugar só:`
    : `Pra ${p.titulo.toLowerCase()}, a gente monta tudo num lugar só:`;
  const fim = p.preco
    ? "O valor exato depende da data e do número de convidados."
    : "A equipe te passa os valores certinhos pra sua data e número de convidados.";
  return `${abertura} ${preco}\n${p.itens.map((i) => `• ${i}`).join("\n")}\n\n${fim} Qual o próximo passo?`;
}

function botoesProximo(texto) {
  return { tipo: "botoes", texto, botoes: PROXIMO_PASSO };
}

// ---------- perguntas frequentes ----------
const tem = (n, lista) => lista.some((p) => n.includes(p));

export function faq(textoOriginal) {
  const n = normalizar(textoOriginal);
  if (!n) return null;
  if (tem(n, ["data livre", "disponivel", "disponibilidade", "tem vaga", "tem data", "checar minha data", "minha data", "agenda"]) || n === "data")
    return { acao: "checar_data" };
  if (tem(n, ["quanto custa", "valor", "preco", "orcamento", "valores", "quanto fica", "quanto sai"])) {
    const p = PACOTES.casamento;
    return {
      texto: p.preco
        ? `O pacote de casamento sai ${p.preco}, com espaço, buffet, decoração, fotógrafo e equipe no dia ✨ O valor exato depende da data e do número de convidados.`
        : "O valor depende da data e do número de convidados. A equipe te passa certinho.",
    };
  }
  if (tem(n, ["inclui", "incluso", "o que vem", "o que tem no pacote"]))
    return { texto: `O pacote de casamento inclui:\n${PACOTES.casamento.itens.map((i) => `• ${i}`).join("\n")}` };
  if (tem(n, ["capacidade", "quantas pessoas", "cabe", "comporta", "quantos convidados"]))
    return { texto: `O salão recebe ${CAPACIDADE}.` };
  if (tem(n, ["endereco", "onde fica", "localizacao", "como chego", "fica onde"]))
    return {
      texto: NEGOCIO.endereco
        ? `A gente fica em ${NEGOCIO.endereco}.${NEGOCIO.mapa ? `\nMapa: ${NEGOCIO.mapa}` : ""}`
        : `A gente fica em ${NEGOCIO.bairro}. A equipe te manda a localização certinha.`,
    };
  if (tem(n, ["pagamento", "parcel", "pix", "cartao", "entrada", "pagar"]))
    return { texto: RESPOSTAS.pagamento || "A equipe te explica as condições de pagamento junto com o orçamento." };
  if (tem(n, ["fornecedor", "levar meu", "levar o meu", "de fora"]))
    return { texto: RESPOSTAS.fornecedor || "Sobre fornecedor de fora, a equipe te explica certinho como funciona." };
  if (tem(n, ["bebida", "alcool", "cerveja", "drink", "refrigerante"]))
    return { texto: RESPOSTAS.bebida || "Sobre bebidas, a equipe te passa o que está incluso no seu pacote." };
  if (tem(n, ["fotos do espaco", "ver o espaco", "ver fotos", "tem fotos"]))
    return { texto: `Tem muitas festas reais no nosso Instagram: ${NEGOCIO.instagram} ✨` };
  return null;
}

// ---------- interpretação ----------
const PALAVRAS_MENU = [
  ["casamento", ["casamento", "casar", "noiva", "noivo", "bodas"]],
  ["15anos", ["15 anos", "15anos", "debutante", "quinze"]],
  ["outros", ["formatura", "corporativo", "empresa", "aniversario", "outro evento", "evento social"]],
  ["visita", ["visita", "conhecer", "visitar"]],
  ["baile", ["baile"]],
  ["cliente", ["ja sou cliente", "sou cliente", "meu contrato", "ja fechei"]],
  ["equipe", ["falar com a equipe"]],
];

function opcaoDoMenu(entrada) {
  if (entrada.id && MENU.some((m) => m.id === entrada.id)) return entrada.id;
  const n = normalizar(entrada.texto);
  const num = n.match(/^(\d)\b/);
  if (num && MENU[+num[1] - 1]) return MENU[+num[1] - 1].id;
  for (const [id, palavras] of PALAVRAS_MENU) if (tem(n, palavras)) return id;
  return null;
}

function opcaoProximo(entrada) {
  if (entrada.id && PROXIMO_PASSO.some((b) => b.id === entrada.id)) return entrada.id;
  const n = normalizar(entrada.texto);
  if (/^1\b/.test(n) || tem(n, ["visita", "conhecer"])) return "pp_visita";
  if (/^2\b/.test(n) || tem(n, ["data", "orcamento", "valor", "checar"])) return "pp_orcamento";
  if (/^3\b/.test(n) || tem(n, ["pesquisando", "so olhando", "depois"])) return "pp_pesquisando";
  return null;
}

const QUER_HUMANO = ["atendente", "humano", "falar com alguem", "falar com uma pessoa", "pessoa de verdade", "falar com a donna"];
const QUER_SAIR = ["sair", "parar", "pare", "stop", "nao quero mais", "descadastrar"];
const VOLTAR = ["menu", "voltar", "inicio", "recomecar"];

function nomeLimpo(t) {
  const p = t.replace(/[^\p{L}\s'-]/gu, " ").trim().split(/\s+/).filter(Boolean);
  const ignorar = ["meu", "minha", "nome", "e", "eu", "sou", "me", "chamo", "aqui", "oi", "ola", "a", "o", "da", "do", "de", "pode", "chamar", "bom", "dia", "boa", "tarde", "noite"];
  const util = p.filter((w) => w.length >= 2 && !ignorar.includes(normalizar(w)));
  const nome = (util[0] || p[0] || "").slice(0, 30);
  return nome ? nome[0].toUpperCase() + nome.slice(1).toLowerCase() : "";
}

export function resumo(c) {
  const d = c.dados;
  const motivos = { orcamento: "checar data e orçamento", visita: "agendar visita", baile: "Baile do Donna", cliente: "JÁ É CLIENTE", equipe: "falar com a equipe", audio: "mandou áudio ou arquivo", naoentendeu: "robô não entendeu", humano: "pediu atendente" };
  return [
    `🔔 LEAD · ${d.nome || c.nome_perfil || c.wa_id}`,
    d.tipo ? `Evento: ${PACOTES[d.tipo]?.titulo || d.tipo}` : null,
    d.data ? `Data: ${d.data}` : null,
    d.convidados ? `Convidados: ${d.convidados}` : null,
    d.visita ? `Visita: ${d.visita}` : null,
    `Quer: ${motivos[d.interesse] || d.interesse || "-"}`,
    `Origem: ${c.origem === "instagram" ? "Instagram" : "outro"}`,
    `WhatsApp: +${c.wa_id}`,
  ].filter(Boolean).join("\n");
}

// ---------- processamento ----------
export function processar(contatoIn, entrada, agora = Date.now()) {
  const c = structuredClone(contatoIn);
  c.dados = c.dados || {};
  const out = [];
  const eventos = [];
  const n = normalizar(entrada.texto || "");

  function passarParaEquipe(motivo, mensagem) {
    c.dados.interesse = motivo;
    c.estado = "humano";
    c.aguardando_humano = true;
    c.pausado_ate = agora + H24;
    c.erros = 0;
    const quando = dentroDoHorario(agora) ? "em instantes" : quandoVolta(agora);
    const nome = c.dados.nome ? `, ${c.dados.nome}` : "";
    out.push(txt(mensagem || `Pronto${nome}! Já passei tudo pra equipe e a gente te responde por aqui ${quando} 💛`));
    eventos.push({ tipo: "handoff", motivo, resumo: resumo(c) });
  }

  function iniciarPerguntas(tipo, intro) {
    c.dados.tipo = tipo;
    c.estado = "p_data";
    out.push(txt(`${intro ? intro + " " : ""}Qual a data ou o mês que vocês pensam? Se ainda não tiver, escreve *ainda não sei*.`));
  }

  // 1. descadastro
  if (c.optout) {
    if (tem(n, VOLTAR) || /^(oi|ola|bom dia|boa tarde|boa noite)\b/.test(n)) c.optout = false;
    else return { contato: c, respostas: out, eventos };
  }
  if (QUER_SAIR.includes(n)) {
    c.optout = true;
    out.push(txt("Tudo bem, não te mando mais mensagens. Se precisar, é só chamar 😊"));
    return { contato: c, respostas: out, eventos };
  }

  // 2. pausado: a equipe está cuidando da conversa
  if (c.pausado_ate > agora) {
    if (VOLTAR.includes(n)) {
      c.pausado_ate = 0;
      c.aguardando_humano = false;
      c.estado = "menu";
      out.push(menu("Claro! Escolhe uma opção 👇"));
    }
    return { contato: c, respostas: out, eventos };
  }

  // 3. primeiro contato
  if (c.estado === "novo") {
    if (tem(n, ["instagram", "direct", "insta"])) c.origem = "instagram";
    c.estado = "menu";
    const f = faq(entrada.texto);
    if (f?.texto) out.push(txt(f.texto));
    out.push(menu(f?.acao === "checar_data"
      ? `Oi! Que bom ter você aqui ✨ Aqui é a equipe ${NEGOCIO.nome}.\n\nA gente checa sua data sim! Primeiro me diz o tipo de evento: toca em *Ver opções* ou responde com o número.`
      : MSG_BOAS_VINDAS));
    return { contato: c, respostas: out, eventos };
  }

  // 4. pedidos que valem em qualquer etapa
  if (entrada.tipo === "midia") {
    passarParaEquipe("audio", "Recebi! Vou passar pra equipe ver e já te respondem por aqui 💛");
    return { contato: c, respostas: out, eventos };
  }
  if (tem(n, QUER_HUMANO)) {
    passarParaEquipe("humano");
    return { contato: c, respostas: out, eventos };
  }
  if (VOLTAR.includes(n)) {
    c.estado = "menu";
    out.push(menu("Claro! Escolhe uma opção 👇"));
    return { contato: c, respostas: out, eventos };
  }

  // 5. etapas
  switch (c.estado) {
    case "p_data":
      c.dados.data = (entrada.texto || "").slice(0, 60);
      c.estado = "p_convidados";
      out.push(txt("E mais ou menos quantos convidados?"));
      break;

    case "p_convidados":
      c.dados.convidados = (entrada.texto || "").slice(0, 40);
      c.estado = "p_nome";
      out.push(txt("Pra eu te chamar pelo nome: como você se chama?"));
      break;

    case "p_nome": {
      c.dados.nome = nomeLimpo(entrada.texto || "") || c.nome_perfil || "";
      c.estado = "p_proximo";
      c.etiqueta = "qualificado";
      out.push(botoesProximo(textoPacote(c.dados.tipo, c.dados.nome)));
      for (const url of FOTOS) out.push({ tipo: "imagem", url });
      break;
    }

    case "p_proximo": {
      const op = opcaoProximo(entrada);
      if (op === "pp_visita") {
        c.estado = "p_visita";
        out.push(txt("Vamos adorar te receber! Qual dia da semana e período ficam melhor pra você? (manhã, tarde ou noite)"));
      } else if (op === "pp_orcamento") {
        passarParaEquipe("orcamento");
      } else if (op === "pp_pesquisando") {
        c.estado = "fim";
        out.push(txt(`Sem problema! Salva nosso contato e acompanha as festas reais no Instagram: ${NEGOCIO.instagram} ✨\nQuando quiser checar sua data, é só mandar *DATA* aqui.`));
      } else {
        const f = faq(entrada.texto);
        if (f?.texto) out.push(botoesProximo(`${f.texto}\n\nE agora, qual o próximo passo?`));
        else naoEntendeu(() => out.push(botoesProximo("Não entendi 😅 Escolhe uma das opções:")));
      }
      break;
    }

    case "p_visita":
      c.dados.visita = (entrada.texto || "").slice(0, 80);
      passarParaEquipe("visita", `Anotado! Já passei pra equipe e a gente te confirma o horário da visita ${dentroDoHorario(agora) ? "em instantes" : quandoVolta(agora)} 💛`);
      break;

    case "menu":
    case "fim":
    case "humano":
    default: {
      const op = opcaoDoMenu(entrada);
      if (op) return escolherMenu(op);
      const f = faq(entrada.texto);
      if (f?.acao === "checar_data") {
        c.estado = "menu";
        out.push(menu("A gente checa sim! Primeiro me diz o tipo de evento 👇"));
      } else if (f?.texto) {
        c.estado = "menu";
        out.push(txt(f.texto));
        out.push(menu("Quer seguir? Me diz o que você está planejando 👇"));
      } else if (c.estado !== "menu") {
        c.estado = "menu";
        out.push(menu("Oi de novo! Que bom te ver por aqui ✨ Como posso te ajudar?"));
      } else {
        naoEntendeu(() => out.push(menu("Não entendi 😅 Escolhe uma das opções:")));
      }
    }
  }
  if (!["p_proximo", "menu"].includes(c.estado)) c.erros = 0;
  return { contato: c, respostas: out, eventos };

  function naoEntendeu(repetir) {
    c.erros = (c.erros || 0) + 1;
    if (c.erros >= 2) passarParaEquipe("naoentendeu", "Vou chamar alguém da equipe pra te ajudar melhor, tá? Já te respondem por aqui 💛");
    else repetir();
  }

  function escolherMenu(op) {
    c.erros = 0;
    if (op === "casamento") iniciarPerguntas("casamento", "Que lindo! 💍");
    else if (op === "15anos") iniciarPerguntas("15anos", "Que demais! ✨");
    else if (op === "outros") iniciarPerguntas("outros", "Ótimo!");
    else if (op === "visita") {
      c.estado = "p_visita";
      out.push(txt("Vamos adorar te receber! Qual dia da semana e período ficam melhor pra você? (manhã, tarde ou noite)"));
    } else if (op === "baile") {
      if (RESPOSTAS.baile) out.push(txt(RESPOSTAS.baile));
      passarParaEquipe("baile", RESPOSTAS.baile ? "Se quiser garantir seu lugar, a equipe te ajuda por aqui 💛" : undefined);
    } else if (op === "cliente") passarParaEquipe("cliente", "Oi! Já avisei a equipe e a gente te responde por aqui o quanto antes 💛");
    else passarParaEquipe("equipe");
    return { contato: c, respostas: out, eventos };
  }
}
