// Cria um usuário. Uso: npm run usuario -- --nome "Breno" --email breno@exemplo.com [--papel admin] [--remoto]
// A senha é gerada aqui e aparece só no terminal.
import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { parseArgs } from 'node:util';
import { hashSenha } from '../api/src/auth.js';

const { values: a } = parseArgs({ options: { nome: { type: 'string' }, email: { type: 'string' }, papel: { type: 'string', default: 'atendente' }, remoto: { type: 'boolean', default: false } } });
if (!a.nome || !/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(a.email || '') || !['admin', 'atendente'].includes(a.papel)) {
  console.error('Informe --nome, um --email válido e --papel admin ou atendente.');
  process.exit(1);
}
const letras = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const senha = Array.from({ length: 14 }, () => letras[randomInt(letras.length)]).join('');
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const sql = `INSERT INTO users (workspace_id, nome, email, senha_hash, papel) VALUES (1, ${q(a.nome.slice(0, 80))}, ${q(a.email)}, ${q(await hashSenha(senha))}, ${q(a.papel)})`;
const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'donna-crm', a.remoto ? '--remote' : '--local', '--command', sql], { stdio: ['ignore', 'ignore', 'inherit'] });
if (r.status !== 0) process.exit(r.status || 1);
console.log(`\nUsuário criado.\n  E-mail: ${a.email}\n  Senha:  ${senha}\nGuarde a senha agora: ela não fica salva em lugar nenhum.`);
