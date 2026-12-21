// Worker do CRM: API em /api/*. As telas vêm de /web (Workers Assets).
import { login, logout, sessao } from './auth.js';
import * as leads from './leads.js';

const SEGURANCA = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Cache-Control': 'no-store',
};

const json = (dados, status = 200, extra = {}) =>
  new Response(JSON.stringify(dados), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...SEGURANCA, ...extra } });
const erro = (status, mensagem) => json({ erro: mensagem }, status);

async function corpo(req) {
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) throw new leads.ErroValidacao('Envie JSON.');
  const txt = await req.text();
  if (txt.length > 20000) throw new leads.ErroValidacao('Dados grandes demais.');
  try { return JSON.parse(txt); } catch { throw new leads.ErroValidacao('JSON inválido.'); }
}

// Pedido que muda dados precisa vir do próprio site (defesa extra além do SameSite=Lax).
function origemOk(req, url) {
  if (req.method === 'GET' || req.method === 'HEAD') return true;
  const o = req.headers.get('Origin');
  return o === url.origin;
}

async function rotear(req, env, url) {
  const { pathname: p } = url;
  const m = req.method;

  if (p === '/api/login' && m === 'POST') {
    const b = await corpo(req);
    const email = String(b.email || '').trim().slice(0, 200);
    const senha = String(b.senha || '').slice(0, 200);
    if (!email || !senha) return erro(400, 'Preencha e-mail e senha.');
    const r = await login(env, email, senha);
    if (r.erro === 'bloqueado') return erro(429, 'Muitas tentativas erradas. Espere 15 minutos e tente de novo.');
    if (r.erro) return erro(401, 'E-mail ou senha não conferem.');
    return json({ user: r.user }, 200, { 'Set-Cookie': r.setCookie });
  }
  if (p === '/api/logout' && m === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': await logout(env, req) });

  const s = await sessao(env, req);
  if (!s) return erro(401, 'Entre com seu e-mail e senha.');
  const ws = s.workspace_id;

  if (p === '/api/me' && m === 'GET') {
    return json({ user: { id: s.id, nome: s.nome, email: s.email, papel: s.papel }, equipe: await leads.equipe(env, ws) });
  }
  if (p === '/api/leads' && m === 'GET') {
    const q = url.searchParams;
    return json({ leads: await leads.listar(env, ws, { q: q.get('q'), tipo: q.get('tipo'), etapa: q.get('etapa') }) });
  }
  if (p === '/api/leads' && m === 'POST') return json({ lead: await leads.criar(env, s, await corpo(req)) }, 201);

  const mm = p.match(/^\/api\/leads\/(\d{1,12})$/);
  if (mm) {
    const id = Number(mm[1]);
    if (m === 'GET') {
      const l = await leads.obter(env, ws, id);
      return l ? json({ lead: l }) : erro(404, 'Contato não encontrado.');
    }
    if (m === 'PATCH') {
      const l = await leads.atualizar(env, s, id, await corpo(req));
      return l ? json({ lead: l }) : erro(404, 'Contato não encontrado.');
    }
    if (m === 'DELETE') {
      if (s.papel !== 'admin') return erro(403, 'Só quem é administrador pode excluir contatos.');
      return (await leads.excluir(env, s, id)) ? json({ ok: true }) : erro(404, 'Contato não encontrado.');
    }
  }
  return erro(404, 'Rota não encontrada.');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (!origemOk(req, url)) return erro(403, 'Origem não permitida.');
    try {
      return await rotear(req, env, url);
    } catch (e) {
      if (e instanceof leads.ErroValidacao) return erro(400, e.message);
      console.error(e);
      return erro(500, 'Algo deu errado do nosso lado. Tente de novo.');
    }
  },
};
