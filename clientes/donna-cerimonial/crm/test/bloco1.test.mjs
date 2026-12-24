// Bloco 1: etiquetas, ganho/perdido com motivo e tarefas.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { hashSenha } from '../api/src/auth.js';

const BASE = 'http://127.0.0.1:8787';
const n = Date.now(), SENHA = 'senha-de-teste-123', EMAIL = `b1${n}@teste.local`;
let ck, eu;
const req = async (c, metodo = 'GET', dados) => {
  const r = await fetch(BASE + c, { method: metodo, headers: { Origin: BASE, Cookie: ck, ...(dados && { 'Content-Type': 'application/json' }) }, body: dados && JSON.stringify(dados) });
  return { status: r.status, json: await r.json() };
};

before(async () => {
  const sql = `INSERT INTO users (workspace_id,nome,email,senha_hash,papel) VALUES (1,'Teste b1','${EMAIL}','${await hashSenha(SENHA)}','atendente')`;
  assert.equal(spawnSync('npx', ['wrangler', 'd1', 'execute', 'donna-crm', '--local', '--command', sql], { stdio: 'ignore' }).status, 0);
  const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, senha: SENHA }) });
  ck = r.headers.get('set-cookie').split(';')[0];
  eu = (await r.json()).user.id;
});

const novo = async (extra = {}) => (await req('/api/leads', 'POST', { nome: `B1 ${n}`, tipo_evento: 'Casamento', origem: 'Instagram', ...extra })).json.lead;

test('etiquetas: limpa, tira repetidas, busca encontra', async () => {
  const l = await novo({ etiquetas: ' Indicação ,indicação, orçamento   enviado,, ' });
  assert.deepEqual(l.etiquetas, ['Indicação', 'orçamento enviado']);
  const achou = (await req('/api/leads?q=' + encodeURIComponent('orçamento enviado'))).json.leads;
  assert.ok(achou.some((x) => x.id === l.id));
  assert.equal((await req('/api/leads/' + l.id, 'PATCH', { etiquetas: 'x'.repeat(31) })).status, 400);
  assert.equal((await req('/api/leads/' + l.id, 'PATCH', { etiquetas: Array.from({ length: 11 }, (_, i) => 'e' + i) })).status, 400);
});

test('perdido guarda motivo; reabrir limpa o motivo', async () => {
  const l = await novo();
  assert.equal((await req('/api/leads/' + l.id, 'PATCH', { etapa: 'perdido', motivo_perda: 'Inventado' })).status, 400);
  let r = (await req('/api/leads/' + l.id, 'PATCH', { etapa: 'perdido', motivo_perda: 'Preço' })).json.lead;
  assert.equal(r.motivo_perda, 'Preço');
  assert.ok(r.historico.some((h) => /motivo da perda: Preço/.test(h.acao)));
  r = (await req('/api/leads/' + l.id, 'PATCH', { etapa: 'atendimento' })).json.lead;
  assert.equal(r.motivo_perda, null);
});

test('tarefas: cria, aparece no card e em Hoje, conclui, apaga', async () => {
  const l = await novo();
  assert.equal((await req(`/api/leads/${l.id}/tarefas`, 'POST', { titulo: '', vence_em: '2026-12-30' })).status, 400);
  assert.equal((await req(`/api/leads/${l.id}/tarefas`, 'POST', { titulo: 'Ligar', vence_em: '30/12' })).status, 400);
  assert.equal((await req(`/api/leads/${l.id}/tarefas`, 'POST', { titulo: 'Ligar', vence_em: '2026-12-30', responsavel_id: 999999 })).status, 400);
  assert.equal((await req('/api/leads/99999999/tarefas', 'POST', { titulo: 'Ligar', vence_em: '2026-12-30' })).status, 404);
  await req(`/api/leads/${l.id}/tarefas`, 'POST', { titulo: 'Mandar proposta', vence_em: '2027-01-05', responsavel_id: eu });
  const { json: { id } } = await req(`/api/leads/${l.id}/tarefas`, 'POST', { titulo: 'Ligar', vence_em: '2026-12-30', responsavel_id: eu });
  const card = (await req('/api/leads?q=' + encodeURIComponent(`B1 ${n}`))).json.leads.find((x) => x.id === l.id);
  assert.equal(card.proxima_tarefa, 'Ligar');
  assert.equal(card.proxima_tarefa_em, '2026-12-30');
  let hoje = (await req('/api/tarefas')).json.tarefas.find((t) => t.id === id);
  assert.equal(hoje.lead_nome, `B1 ${n}`);
  assert.equal((await req('/api/tarefas/' + id, 'PATCH', { feita: 'sim' })).status, 400);
  assert.equal((await req('/api/tarefas/' + id, 'PATCH', { feita: true })).status, 200);
  assert.ok(!(await req('/api/tarefas')).json.tarefas.some((t) => t.id === id));
  const ficha = (await req('/api/leads/' + l.id)).json.lead;
  assert.equal(ficha.tarefas.at(-1).feita_em !== null, true);
  assert.ok(ficha.historico.some((h) => h.acao === 'concluiu a tarefa "Ligar"'));
  assert.equal((await req('/api/tarefas/' + id, 'DELETE')).status, 200);
  assert.equal((await req('/api/tarefas/' + id, 'DELETE')).status, 404);
});
