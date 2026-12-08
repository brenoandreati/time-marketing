import test from "node:test";
import assert from "node:assert/strict";
import { processar, contatoNovo, faq, dentroDoHorario } from "../src/engine.js";

// terça 10/12/2026 14h em Brasília = 17h UTC
const HORARIO = Date.UTC(2026, 11, 8, 17, 0);
// terça 23h em Brasília
const NOITE = Date.UTC(2026, 11, 9, 2, 0);

function conversa(msgs, agora = HORARIO) {
  let c = contatoNovo("5527999990000", "Ana Paula");
  const log = [];
  for (const m of msgs) {
    const entrada = typeof m === "string" ? { tipo: "texto", texto: m } : m;
    const r = processar(c, entrada, agora);
    c = r.contato;
    log.push(r);
  }
  return { c, log, ultima: log.at(-1) };
}

test("primeiro contato vindo do Instagram recebe menu e etiqueta de origem", () => {
  const { c, ultima } = conversa(["Oi, vim do Instagram da Donna e quero checar se minha data está livre"]);
  assert.equal(c.origem, "instagram");
  assert.equal(c.estado, "menu");
  assert.equal(ultima.respostas.at(-1).tipo, "lista");
});

test("fluxo completo de casamento até pedir orçamento", () => {
  const { c, log, ultima } = conversa(["oi", "1", "agosto de 2027", "120", "meu nome é ana", { tipo: "botao", id: "pp_orcamento" }]);
  assert.equal(log[4].respostas[0].tipo, "botoes");
  assert.match(log[4].respostas[0].texto, /Perfeito, Ana!/);
  assert.match(log[4].respostas[0].texto, /23\.990/);
  assert.equal(c.estado, "humano");
  assert.equal(c.aguardando_humano, true);
  assert.equal(ultima.eventos[0].tipo, "handoff");
  assert.match(ultima.eventos[0].resumo, /Data: agosto de 2027/);
  assert.match(ultima.eventos[0].resumo, /Convidados: 120/);
  assert.match(ultima.respostas[0].texto, /em instantes/);
});

test("fora do horário avisa quando a equipe volta", () => {
  const { ultima } = conversa(["oi", "falar com atendente"], NOITE);
  assert.match(ultima.respostas[0].texto, /amanhã a partir das 9h/);
  assert.equal(dentroDoHorario(NOITE), false);
});

test("robô fica quieto enquanto a equipe atende e volta com 'menu'", () => {
  const { c, log } = conversa(["oi", "7", "alô?", "menu"]);
  assert.equal(log[2].respostas.length, 0);
  assert.equal(log[3].respostas[0].tipo, "lista");
  assert.equal(c.aguardando_humano, false);
});

test("pergunta de preço no menu responde e mostra o menu de novo", () => {
  const { ultima } = conversa(["oi", "quanto custa?"]);
  assert.match(ultima.respostas[0].texto, /23\.990/);
  assert.equal(ultima.respostas[1].tipo, "lista");
});

test("pedido de data nunca confirma disponibilidade", () => {
  const r = faq("tem data livre em março?");
  assert.equal(r.acao, "checar_data");
});

test("não entendeu duas vezes passa para a equipe", () => {
  const { c } = conversa(["oi", "xyzw", "qwerty"]);
  assert.equal(c.estado, "humano");
  assert.equal(c.dados.interesse, "naoentendeu");
});

test("áudio vai para a equipe", () => {
  const { c } = conversa(["oi", { tipo: "midia", texto: "" }]);
  assert.equal(c.dados.interesse, "audio");
});

test("SAIR desliga o robô e 'oi' religa", () => {
  const { log } = conversa(["oi", "sair", "alguém?", "oi"]);
  assert.equal(log[2].respostas.length, 0);
  assert.ok(log[3].respostas.length > 0);
});

test("visita pelo menu pede dia e passa para a equipe", () => {
  const { ultima, c } = conversa(["oi", "4", "sábado de manhã"]);
  assert.equal(c.dados.visita, "sábado de manhã");
  assert.match(ultima.eventos[0].resumo, /Visita: sábado de manhã/);
});

test("títulos da lista e dos botões respeitam limites do WhatsApp", () => {
  const { log } = conversa(["oi", "1", "x", "x", "x"]);
  for (const i of log[0].respostas.at(-1).itens) { assert.ok(i.titulo.length <= 24, i.titulo); assert.ok(i.descricao.length <= 72); }
  for (const b of log[4].respostas[0].botoes) assert.ok(b.titulo.length <= 20, b.titulo);
});

test("quem chega do Instagram não recebe link do Instagram e o pedido de data muda a saudação", () => {
  const { ultima } = conversa(["Oi, vim do Instagram da Donna e quero checar se minha data está livre"]);
  assert.equal(ultima.respostas.length, 1);
  assert.match(ultima.respostas[0].texto, /checa sua data sim/);
});

test("pergunta de preço logo na primeira mensagem já recebe a resposta", () => {
  const { ultima } = conversa(["boa tarde, quanto custa o casamento?"]);
  assert.match(ultima.respostas[0].texto, /23\.990/);
  assert.equal(ultima.respostas[1].tipo, "lista");
});

test("nome é extraído de frases comuns", () => {
  for (const [frase, nome] of [["sou a Marcia, mãe da Bia", "Marcia"], ["meu nome é joão pedro", "João"], ["Ana", "Ana"], ["pode me chamar de Lu", "Lu"]]) {
    const { c } = conversa(["oi", "1", "x", "x", frase]);
    assert.equal(c.dados.nome, nome, frase);
  }
});
