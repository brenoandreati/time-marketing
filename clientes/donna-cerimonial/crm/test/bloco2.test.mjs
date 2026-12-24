// Bloco 2: números do Painel e Agenda.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { hashSenha } from '../api/src/auth.js';

const BASE = 'http://127.0.0.1:8787';
const n = Date.now(), SENHA = 'senha-de-teste-123', EMAIL = `b2${n}@teste.local`;
let ck;
const req = async (c, metodo = 'GET', dados) => {
  const r = await fetch(BASE + c, { method: metodo, headers: { Origin: BASE, Cookie: ck, ...(dados && { 'Content-Type': 'application/json' }) }, body: dados && JSON.stringify(dados) });
  return { status: r.status, json: await r.json() };
};
// Mês de hoje no horário de Brasília, como o servidor calcula.
const mes = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 7);

before(async () => {
  const sql = `INSERT INTO users (workspace_id,nome,email,senha_hash,papel) VALUES (1,'Teste b2','${EMAIL}','${await hashSenha(SENHA)}','atendente')`;
  assert.equal(spawnSync('npx', ['wrangler', 'd1', 'execute', 'donna-crm', '--local', '--command', sql], { stdio: 'ignore' }).status, 0);
  const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, senha: SENHA }) });
  ck = r.headers.get('set-cookie').split(';')[0];
});

test('painel conta novos, fechados com valor e perdidos por motivo', async () => {
  assert.equal((await req('/api/painel?mes=2026-13')).status, 400);
  assert.equal((await req("/api/painel?mes=2026-12' OR 1=1")).status, 400);
  const antes = (await req('/api/painel?mes=' + mes)).json;
  const base = { tipo_evento: 'Casamento', origem: 'Indicação' };
  const a = (await req('/api/leads', 'POST', { nome: `B2a ${n}`, ...base, valor_contrato: '1000' })).json.lead;
  const b = (await req('/api/leads', 'POST', { nome: `B2b ${n}`, ...base })).json.lead;
  await req('/api/leads/' + a.id, 'PATCH', { etapa: 'orcamento' });
  await req('/api/leads/' + a.id, 'PATCH', { etapa: 'fechado' });
  await req('/api/leads/' + b.id, 'PATCH', { etapa: 'perdido', motivo_perda: 'Data ocupada' });
  const d = (await req('/api/painel?mes=' + mes)).json;
  assert.equal(d.novos, antes.novos + 2);
  assert.equal(d.ganhos, antes.ganhos + 1);
  assert.equal(d.valor_fechado, antes.valor_fechado + 100000);
  assert.equal(d.perdidos, antes.perdidos + 1);
  const mot = (r) => r.motivos.find((m) => m.motivo === 'Data ocupada')?.n || 0;
  assert.equal(mot(d), mot(antes) + 1);
  assert.ok(d.origens.some((o) => o.origem === 'Indicação' && o.ganhos >= 1));
  assert.ok(d.tempo_etapa.some((t) => t.etapa === 'orcamento' && t.dias >= 0));
  const vazio = (await req('/api/painel?mes=1999-01')).json;
  assert.equal(vazio.novos, 0); assert.equal(vazio.ganhos, 0);
});

test('agenda junta visitas, eventos e tarefas; conferir data', async () => {
  assert.equal((await req('/api/agenda?mes=2027')).status, 400);
  assert.equal((await req('/api/agenda?dia=31/12/2031')).status, 400);
  const l = (await req('/api/leads', 'POST', { nome: `B2c ${n}`, tipo_evento: '15 anos', origem: 'Instagram', data_evento: '2031-12-20', visita_em: '2031-12-05T15:30' })).json.lead;
  await req(`/api/leads/${l.id}/tarefas`, 'POST', { titulo: 'Mandar proposta B2', vence_em: '2031-12-06' });
  const a = (await req('/api/agenda?mes=2031-12')).json;
  assert.ok(a.eventos.some((e) => e.id === l.id));
  assert.ok(a.visitas.some((v) => v.id === l.id && v.visita_em === '2031-12-05T15:30'));
  assert.ok(a.tarefas.some((t) => t.titulo === 'Mandar proposta B2'));
  assert.ok((await req('/api/agenda?dia=2031-12-20')).json.eventos.some((e) => e.id === l.id));
  await req('/api/leads/' + l.id, 'PATCH', { etapa: 'perdido' });
  assert.ok(!(await req('/api/agenda?dia=2031-12-20')).json.eventos.some((e) => e.id === l.id));
});
