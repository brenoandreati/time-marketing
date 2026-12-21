// Senhas (PBKDF2 pela WebCrypto) e sessões por cookie.
const ITER = 100000; // teto do PBKDF2 nos Workers da Cloudflare
const SESSAO_DIAS = 14;
const MAX_FALHAS = 5;
const BLOQUEIO_MIN = 15;
export const COOKIE = '__Host-donna_sessao';

const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function derivar(senha, salt, iter) {
  const chave = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, chave, 256);
}

export async function hashSenha(senha) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITER}$${b64(salt)}$${b64(await derivar(senha, salt, ITER))}`;
}

function iguais(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

export async function conferirSenha(senha, guardado) {
  const [alg, iter, salt, hash] = String(guardado).split('$');
  if (alg !== 'pbkdf2') return false;
  const calc = new Uint8Array(await derivar(senha, deB64(salt), +iter));
  return iguais(calc, deB64(hash));
}

// Hash fixo para gastar o mesmo tempo quando o e-mail não existe.
const HASH_FALSO = 'pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

async function sha256(txt) {
  return b64(await crypto.subtle.digest('SHA-256', enc.encode(txt)));
}

function lerCookie(req) {
  const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  return m ? m[1] : null;
}

const cookie = (valor, maxAge) => `${COOKIE}=${valor}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

export async function login(env, email, senha) {
  const agora = new Date();
  const u = await env.DB.prepare('SELECT id, workspace_id, nome, papel, senha_hash, falhas_login, bloqueado_ate FROM users WHERE email = ?')
    .bind(email).first();
  if (u?.bloqueado_ate && new Date(u.bloqueado_ate) > agora) return { erro: 'bloqueado' };
  const ok = await conferirSenha(senha, u?.senha_hash || HASH_FALSO);
  if (!u || !ok) {
    if (u) {
      const falhas = u.falhas_login + 1;
      const bloq = falhas >= MAX_FALHAS ? new Date(agora.getTime() + BLOQUEIO_MIN * 60000).toISOString() : null;
      await env.DB.prepare('UPDATE users SET falhas_login = ?, bloqueado_ate = ? WHERE id = ?')
        .bind(bloq ? 0 : falhas, bloq, u.id).run();
      if (bloq) return { erro: 'bloqueado' };
    }
    return { erro: 'invalido' };
  }
  const token = b64(crypto.getRandomValues(new Uint8Array(32)));
  const expira = new Date(agora.getTime() + SESSAO_DIAS * 86400000).toISOString();
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET falhas_login = 0, bloqueado_ate = NULL WHERE id = ?').bind(u.id),
    env.DB.prepare('DELETE FROM sessoes WHERE expira_em < ?').bind(agora.toISOString()),
    env.DB.prepare('INSERT INTO sessoes (token_hash, user_id, workspace_id, expira_em) VALUES (?, ?, ?, ?)')
      .bind(await sha256(token), u.id, u.workspace_id, expira),
  ]);
  return { user: { id: u.id, nome: u.nome, papel: u.papel }, setCookie: cookie(token, SESSAO_DIAS * 86400) };
}

export async function sessao(env, req) {
  const token = lerCookie(req);
  if (!token) return null;
  return env.DB.prepare(
    `SELECT u.id, u.nome, u.email, u.papel, s.workspace_id FROM sessoes s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expira_em > ?`,
  ).bind(await sha256(token), new Date().toISOString()).first();
}

export async function logout(env, req) {
  const token = lerCookie(req);
  if (token) await env.DB.prepare('DELETE FROM sessoes WHERE token_hash = ?').bind(await sha256(token)).run();
  return cookie('', 0);
}
