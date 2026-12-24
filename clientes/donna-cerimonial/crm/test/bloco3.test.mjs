// Bloco 3: automações. O servidor precisa rodar com --test-scheduled (rota /__scheduled).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { hashSenha } from '../api/src/auth.js';

const BASE = 'http://127.0.0.1:8787';
const n = Date.now(), SENHA = 'senha-de-teste-123';
const sql = (c) => assert.equal(spawnSync('npx', ['wrangler', 'd1', 'execute', 'donna-crm', '--local', '--command', c], { stdio: 'ignore' }).status, 0);
const ck = {};
const req = async (quem, c, metodo = 'GET', dados) => {
  const r = await fetch(BASE + c, { method: metodo, headers: { Origin: BASE, Cookie: ck[quem], ...(dados && { 'Content-Type': 'application/json' }) }, body: dados && JSON.stringify(dados) });
  return { status: r.status, json: await r.json().catch(() => null) };
};
const novo = async (extra) => (await req('adm', '/api/leads', 'POST', { nome: `B3 ${n} ${Math.random()}`, tipo_evento: 'Casamento', origem: 'Instagram', ...extra })).json.lead;
const tarefas = async (id) => (await req('adm', '/api/leads/' + id)).json.lead.tarefas;

before(async () => {
  const h = await hashSenha(SENHA);
  sql(`INSERT INTO users (workspace_id,nome,email,senha_hash,papel) VALUES (1,'B3 adm','b3a${n}@t.local','${h}','admin'),(1,'B3 at','b3b${n}@t.local','${h}','atendente')`);
  for (const [q, e] of [['adm', `b3a${n}@t.local`], ['at', `b3b${n}@t.local`]]) {
    const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, senha: SENHA }) });
    ck[q] = r.headers.get('set-cookie').split(';')[0];
  }
});
after(() => sql('DELETE FROM automacoes'));

test('lista vem ligada; só admin muda; chave inválida recusada', async () => {
  sql('DELETE FROM automacoes');
  const { automacoes } = (await req('at', '/api/automacoes')).json;
  assert.deepEqual(automacoes.map((a) => [a.chave, a.ativa]), [['confirmar_visita', true], ['espera_2h', true], ['retomar_7d', true]]);
  assert.equal((await req('at', '/api/automacoes/retomar_7d', 'PUT', { ativa: false })).status, 403);
  assert.equal((await req('adm', '/api/automacoes/inventada', 'PUT', { ativa: false })).status, 400);
  assert.equal((await req('adm', '/api/automacoes/retomar_7d', 'PUT', { ativa: 'nao' })).status, 400);
});

test('visita agendada cria "Confirmar a visita" no dia anterior, sem repetir', async () => {
  const l = await novo({ visita_em: '2031-05-10T15:00' });
  await req('adm', '/api/leads/' + l.id, 'PATCH', { etapa: 'visita' });
  let t = await tarefas(l.id);
  assert.equal(t.length, 1);
  assert.equal(t[0].titulo, 'Confirmar a visita');
  assert.equal(t[0].vence_em, '2031-05-09');
  await req('adm', '/api/leads/' + l.id, 'PATCH', { etapa: 'orcamento' });
  await req('adm', '/api/leads/' + l.id, 'PATCH', { etapa: 'visita' });
  assert.equal((await tarefas(l.id)).length, 1);
  await req('adm', '/api/automacoes/confirmar_visita', 'PUT', { ativa: false });
  const l2 = await novo({ etapa: 'visita' });
  assert.equal((await tarefas(l2.id)).length, 0);
  await req('adm', '/api/automacoes/confirmar_visita', 'PUT', { ativa: true });
});

test('rotina diária cria "Retomar contato" para quem está parado há 7 dias, uma vez', async () => {
  const parado = await novo(), mexido = await novo(), comTarefa = await novo(), fechado = await novo({ etapa: 'fechado' });
  await req('adm', `/api/leads/${comTarefa.id}/tarefas`, 'POST', { titulo: 'Ligar', vence_em: '2031-01-01' });
  sql(`UPDATE leads SET atualizado_em = strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 days') WHERE id IN (${parado.id},${comTarefa.id},${fechado.id})`);
  const rodar = async () => assert.equal((await fetch(BASE + '/__scheduled?cron=0+11+*+*+*')).status, 200);
  await rodar();
  assert.deepEqual((await tarefas(parado.id)).map((t) => t.titulo), ['Retomar contato']);
  assert.equal((await tarefas(mexido.id)).length, 0);
  assert.equal((await tarefas(comTarefa.id)).length, 1);
  assert.equal((await tarefas(fechado.id)).length, 0);
  const tid = (await tarefas(parado.id))[0].id;
  await req('adm', '/api/tarefas/' + tid, 'PATCH', { feita: true });
  await rodar();
  assert.equal((await tarefas(parado.id)).length, 1, 'não cria de novo logo depois de concluir');
  const outro = await novo();
  sql(`UPDATE leads SET atualizado_em = strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 days') WHERE id = ${outro.id}`);
  await req('adm', '/api/automacoes/retomar_7d', 'PUT', { ativa: false });
  await rodar();
  assert.equal((await tarefas(outro.id)).length, 0);
});
