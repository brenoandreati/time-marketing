// Worker do CRM: API em /api/*. As telas vêm de /web (Workers Assets).
import { login, logout, sessao } from './auth.js';
import * as leads from './leads.js';
import * as wa from './whatsapp.js';
import * as tarefas from './tarefas.js';
import * as painel from './painel.js';
import * as auto from './automacoes.js';

// O CRM continua funcionando mesmo se o banco do robô falhar.
const semFalhar = (p, padrao) => p.catch((e) => { console.error('whatsapp:', e); return padrao; });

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
  if (p === '/api/conversas' && m === 'GET') return json({ conversas: await semFalhar(wa.conversas(env, ws), []) });
  if (p === '/api/leads' && m === 'GET') {
    await semFalhar(wa.sincronizar(env, ws));
    const q = url.searchParams;
    return json({ leads: await leads.listar(env, ws, { q: q.get('q'), tipo: q.get('tipo'), etapa: q.get('etapa') }) });
  }
  if (p === '/api/leads' && m === 'POST') return json({ lead: await leads.criar(env, s, await corpo(req)) }, 201);

  const mm = p.match(/^\/api\/leads\/(\d{1,12})$/);
  if (mm) {
    const id = Number(mm[1]);
    if (m === 'GET') {
      const l = await leads.obter(env, ws, id);
      if (!l) return erro(404, 'Contato não encontrado.');
      return json({ lead: { ...l, conversa: await semFalhar(wa.conversaDoLead(env, ws, l), null) } });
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
  if (p === '/api/automacoes' && m === 'GET') return json({ automacoes: await auto.listar(env, ws) });
  const mauto = p.match(/^\/api\/automacoes\/([a-z0-9_]{1,40})$/);
  if (mauto && m === 'PUT') {
    if (s.papel !== 'admin') return erro(403, 'Só quem é administrador liga ou desliga automações.');
    return (await auto.mudar(env, ws, mauto[1], (await corpo(req)).ativa)) ? json({ automacoes: await auto.listar(env, ws) }) : erro(400, 'Automação inválida.');
  }
  if (p === '/api/painel' && m === 'GET') return json(await painel.numeros(env, ws, url.searchParams.get('mes')));
  if (p === '/api/agenda' && m === 'GET') {
    const dia = url.searchParams.get('dia');
    return json(dia ? { dia, eventos: await painel.data(env, ws, dia) } : await painel.agenda(env, ws, url.searchParams.get('mes')));
  }
  if (p === '/api/tarefas' && m === 'GET') return json({ tarefas: await tarefas.abertas(env, ws) });
  const mt = p.match(/^\/api\/tarefas\/(\d{1,12})$/);
  if (mt) {
    const id = Number(mt[1]);
    let ok = null;
    if (m === 'PATCH') ok = await tarefas.marcar(env, s, id, (await corpo(req)).feita);
    if (m === 'DELETE') ok = await tarefas.excluir(env, s, id);
    if (ok !== null) return ok ? json({ ok: true }) : erro(404, 'Tarefa não encontrada.');
  }
  const ml = p.match(/^\/api\/leads\/(\d{1,12})\/tarefas$/);
  if (ml && m === 'POST') {
    const id = await tarefas.criar(env, s, Number(ml[1]), await corpo(req));
    return id ? json({ id }, 201) : erro(404, 'Contato não encontrado.');
  }
  const ma = p.match(/^\/api\/leads\/(\d{1,12})\/(responder|robo)$/);
  if (ma && m === 'POST') {
    const l = await leads.obter(env, ws, Number(ma[1]));
    if (!l) return erro(404, 'Contato não encontrado.');
    if (!l.wa_id || ws !== wa.WS_DO_ROBO) return erro(400, 'Este contato ainda não conversou pelo WhatsApp.');
    const b = await corpo(req);
    if (ma[2] === 'responder') await wa.responder(env, l.wa_id, b.texto);
    else {
      await wa.robo(env, l.wa_id, b.ativo);
      await env.DB.prepare('INSERT INTO historico (workspace_id, lead_id, user_id, acao) VALUES (?, ?, ?, ?)')
        .bind(ws, l.id, s.id, b.ativo ? 'devolveu a conversa ao robô' : 'assumiu a conversa (robô pausado)').run();
    }
    return json({ ok: true });
  }
  return erro(404, 'Rota não encontrada.');
}

export default {
  // Cron diário (wrangler.toml): rotinas das automações em cada equipe.
  async scheduled(_evento, env) {
    const { results } = await env.DB.prepare('SELECT id FROM workspaces').all();
    for (const w of results) {
      try { await auto.rotinaDiaria(env, w.id); } catch (e) { console.error('automações', w.id, e); }
    }
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (!origemOk(req, url)) return erro(403, 'Origem não permitida.');
    try {
      return await rotear(req, env, url);
    } catch (e) {
      if (e instanceof leads.ErroValidacao) return erro(400, e.message);
      if (e instanceof wa.ErroRobo) return erro(e.status, e.message);
      console.error(e);
      return erro(500, 'Algo deu errado do nosso lado. Tente de novo.');
    }
  },
};
