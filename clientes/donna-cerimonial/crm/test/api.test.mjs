// Testes da API contra o servidor local (npm run dev em outra aba).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { hashSenha } from '../api/src/auth.js';

const BASE = process.env.CRM_URL || 'http://127.0.0.1:8787';
const SENHA = 'senha-de-teste-123';
const sufixo = Date.now();
const contas = { admin: `adm${sufixo}@teste.local`, atendente: `at${sufixo}@teste.local` };

async function req(caminho, { metodo = 'GET', dados, cookie, origem = BASE } = {}) {
  const h = { Origin: origem };
  if (dados) h['Content-Type'] = 'application/json';
  if (cookie) h.Cookie = cookie;
  const r = await fetch(BASE + caminho, { method: metodo, headers: h, body: dados ? JSON.stringify(dados) : undefined });
  return { status: r.status, json: await r.json().catch(() => null), setCookie: r.headers.get('set-cookie') };
}
const entrar = async (email) => (await req('/api/login', { metodo: 'POST', dados: { email, senha: SENHA } })).setCookie.split(';')[0];

let adm, at;
before(async () => {
  const h = await hashSenha(SENHA);
  const sql = Object.entries(contas).map(([papel, email]) => `INSERT INTO users (workspace_id,nome,email,senha_hash,papel) VALUES (1,'Teste ${papel}','${email}','${h}','${papel}');`).join('');
  const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'donna-crm', '--local', '--command', sql], { stdio: 'ignore' });
  assert.equal(r.status, 0, 'não consegui criar os usuários de teste');
  adm = await entrar(contas.admin);
  at = await entrar(contas.atendente);
});

test('sem login nenhuma rota devolve dados', async () => {
  for (const c of ['/api/me', '/api/leads', '/api/leads/1']) assert.equal((await req(c)).status, 401, c);
});

test('senha errada é recusada e cookie é seguro', async () => {
  assert.equal((await req('/api/login', { metodo: 'POST', dados: { email: contas.admin, senha: 'errada' } })).status, 401);
  const r = await req('/api/login', { metodo: 'POST', dados: { email: contas.admin, senha: SENHA } });
  assert.match(r.setCookie, /HttpOnly/); assert.match(r.setCookie, /Secure/); assert.match(r.setCookie, /SameSite=Lax/);
});

test('pedido de outro site é recusado', async () => {
  assert.equal((await req('/api/leads', { metodo: 'POST', dados: { nome: 'x' }, cookie: adm, origem: 'https://malicioso.example' })).status, 403);
});

test('cria, lista, muda etapa e grava histórico', async () => {
  const c = await req('/api/leads', { metodo: 'POST', cookie: adm, dados: { nome: 'Ana Teste', telefone: '(27) 99999-0000', tipo_evento: 'Casamento', origem: 'Instagram', valor_contrato: '15000.50' } });
  assert.equal(c.status, 201);
  assert.equal(c.json.lead.telefone, '5527999990000');
  assert.equal(c.json.lead.valor_contrato, 1500050);
  const id = c.json.lead.id;
  const lista = await req('/api/leads?q=Ana%20Teste', { cookie: at });
  assert.ok(lista.json.leads.some((l) => l.id === id));
  const m = await req('/api/leads/' + id, { metodo: 'PATCH', cookie: at, dados: { etapa: 'visita' } });
  assert.equal(m.json.lead.etapa, 'visita');
  assert.match(m.json.lead.historico[0].acao, /de Novo contato para Visita agendada/);
  assert.equal(m.json.lead.historico[0].autor, 'Teste atendente');
});

test('valida o que chega', async () => {
  const base = { nome: 'B', tipo_evento: 'Casamento', origem: 'Instagram' };
  for (const ruim of [{ telefone: '123' }, { tipo_evento: 'Show' }, { etapa: 'xyz' }, { data_evento: '2026-13-45' }, { convidados: -1 }, { nome: '' }]) {
    assert.equal((await req('/api/leads', { metodo: 'POST', cookie: adm, dados: { ...base, ...ruim } })).status, 400, JSON.stringify(ruim));
  }
});

test('busca com aspas e porcentagem não quebra nem vaza', async () => {
  const r = await req("/api/leads?q=" + encodeURIComponent("' OR 'a'='a' --%_"), { cookie: adm });
  assert.equal(r.status, 200);
  assert.equal(r.json.leads.length, 0);
});

test('só admin exclui', async () => {
  const c = await req('/api/leads', { metodo: 'POST', cookie: adm, dados: { nome: 'Para excluir', tipo_evento: 'Outro', origem: 'Outro' } });
  const id = c.json.lead.id;
  assert.equal((await req('/api/leads/' + id, { metodo: 'DELETE', cookie: at })).status, 403);
  assert.equal((await req('/api/leads/' + id, { metodo: 'DELETE', cookie: adm })).status, 200);
  assert.equal((await req('/api/leads/' + id, { cookie: adm })).status, 404);
});

test('logout encerra a sessão', async () => {
  const c = await entrar(contas.admin);
  await req('/api/logout', { metodo: 'POST', cookie: c });
  assert.equal((await req('/api/me', { cookie: c })).status, 401);
});
