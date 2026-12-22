// WhatsApp: rode com o robô falso junto: npx wrangler dev -c wrangler.toml -c test/robo-falso/wrangler.toml
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { hashSenha } from '../api/src/auth.js';

const BASE = 'http://127.0.0.1:8787';
const n = Date.now(), WA = '55279' + String(n).slice(-8), SENHA = 'senha-de-teste-123', EMAIL = `wa${n}@teste.local`;
const sql = (db, c) => assert.equal(spawnSync('npx', ['wrangler', 'd1', 'execute', db, '--local', '--command', c], { stdio: 'ignore' }).status, 0);
let ck;
const req = async (c, dados) => {
  const r = await fetch(BASE + c, { method: dados ? 'POST' : 'GET', headers: { Origin: BASE, Cookie: ck, ...(dados && { 'Content-Type': 'application/json' }) }, body: dados && JSON.stringify(dados) });
  return { status: r.status, json: await r.json() };
};

before(async () => {
  sql('donna-crm', `INSERT INTO users (workspace_id,nome,email,senha_hash,papel) VALUES (1,'Teste wa','${EMAIL}','${await hashSenha(SENHA)}','atendente')`);
  sql('donna-whatsapp', `INSERT INTO contatos (wa_id,nome_perfil,simulado,criado_em,atualizado_em,ultima_entrada) VALUES ('${WA}','Cliente ${n}',0,${n},${n},${n});
    INSERT INTO mensagens (wa_id,direcao,autor,conteudo,criado_em) VALUES ('${WA}','entrada','cliente','{"tipo":"texto","texto":"oi"}',${n})`);
  const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, senha: SENHA }) });
  ck = r.headers.get('set-cookie').split(';')[0];
});

test('número novo vira contato no funil, uma vez só', async () => {
  const a = (await req('/api/conversas')).json.conversas.filter((c) => c.nome === `Cliente ${n}`);
  await req('/api/conversas');
  const leads = (await req('/api/leads?q=' + encodeURIComponent(`Cliente ${n}`))).json.leads;
  assert.equal(a.length, 1);
  assert.equal(leads.length, 1);
  assert.equal(leads[0].origem, 'WhatsApp');
  assert.ok(a[0].sem_resposta && a[0].janela_aberta);
});

test('responde pelo CRM e assume/devolve a conversa', async () => {
  const id = (await req('/api/leads?q=' + encodeURIComponent(`Cliente ${n}`))).json.leads[0].id;
  assert.equal((await req(`/api/leads/${id}/responder`, { texto: 'Olá!' })).status, 200);
  let l = (await req(`/api/leads/${id}`)).json.lead;
  assert.equal(l.conversa.mensagens.at(-1).autor, 'equipe');
  assert.equal(l.conversa.robo_pausado, true);
  assert.equal((await req(`/api/leads/${id}/robo`, { ativo: true })).status, 200);
  l = (await req(`/api/leads/${id}`)).json.lead;
  assert.equal(l.conversa.robo_pausado, false);
  assert.match(l.historico[0].acao, /devolveu a conversa ao robô/);
  assert.equal((await req(`/api/leads/${id}/responder`, { texto: '' })).status, 400);
});
