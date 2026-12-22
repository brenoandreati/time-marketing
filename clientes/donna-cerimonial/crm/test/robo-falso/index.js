// Robô falso, só para testar localmente o caminho CRM -> robô (mesmas rotas e respostas do donna-whatsapp).
export default {
  async fetch(req, env) {
    const m = new URL(req.url).pathname.match(/^\/api\/conversas\/([^/]+)\/(responder|robo)$/);
    if (!m) return new Response('Não encontrado', { status: 404 });
    if (req.headers.get('Authorization') !== 'Basic ' + btoa('crm:' + env.PAINEL_SENHA)) return new Response('Senha necessária', { status: 401 });
    const wa = decodeURIComponent(m[1]), b = await req.json(), agora = Date.now();
    const c = await env.DB.prepare('SELECT ultima_entrada FROM contatos WHERE wa_id = ?').bind(wa).first();
    if (!c) return Response.json({ erro: 'Conversa não encontrada' }, { status: 404 });
    if (m[2] === 'responder') {
      if (agora - (c.ultima_entrada || 0) > 864e5) return Response.json({ erro: 'Passou de 24 horas desde a última mensagem do cliente.' }, { status: 409 });
      await env.DB.batch([
        env.DB.prepare("INSERT INTO mensagens (wa_id, direcao, autor, conteudo, criado_em) VALUES (?, 'saida', 'equipe', ?, ?)").bind(wa, JSON.stringify({ tipo: 'texto', texto: b.texto }), agora),
        env.DB.prepare('UPDATE contatos SET pausado_ate = ?, aguardando_humano = 0 WHERE wa_id = ?').bind(agora + 864e5, wa),
      ]);
    } else await env.DB.prepare('UPDATE contatos SET pausado_ate = ? WHERE wa_id = ?').bind(b.ativo ? 0 : agora + 365 * 864e5, wa).run();
    return Response.json({ ok: true });
  },
};
