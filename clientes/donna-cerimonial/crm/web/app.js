'use strict';
// CRM Donna: telas em JavaScript puro. Os dados vêm da API em /api.
(() => {
const ETAPAS = [['novo', 'Novo contato'], ['atendimento', 'Em atendimento'], ['orcamento', 'Orçamento enviado'], ['visita', 'Visita agendada'],
  ['fechado', 'Contrato fechado'], ['realizado', 'Evento realizado'], ['perdido', 'Perdido']];
const NOME_ETAPA = Object.fromEntries(ETAPAS);
const TIPOS = ['Casamento', '15 anos', 'Bodas', 'Corporativo', 'Outro'];
const ORIGENS = ['Instagram', 'WhatsApp', 'Indicação', 'Google', 'Outro'];
const MOTIVOS = ['Preço', 'Data ocupada', 'Fechou com outro', 'Parou de responder', 'Desistiu do evento', 'Outro'];
const SUGESTOES = ['Ligar', 'Mandar proposta', 'Confirmar visita', 'Cobrar retorno'];

const $ = (s, el = document) => el.querySelector(s);
const tela = $('#tela');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const brl = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const dia = (d) => d ? new Date(d.length === 10 ? d + 'T12:00' : d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
const quando = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const telVisivel = (t) => {
  if (!t) return '';
  const m = String(t).match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : '+' + t;
};
const opts = (lista, sel) => lista.map((o) => {
  const [v, t] = Array.isArray(o) ? o : [o, o];
  return `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`;
}).join('');
const etapaTag = (e) => `<span class="etapa e-${esc(e)}">${esc(NOME_ETAPA[e])}</span>`;
// Datas de tarefa: AAAA-MM-DD no fuso do aparelho.
const isoDia = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hojeISO = () => isoDia(new Date());
const amanhaISO = () => { const d = new Date(); d.setDate(d.getDate() + 1); return isoDia(d); };
const prazo = (v) => {
  const h = hojeISO();
  if (v < h) return `<span class="prazo atrasada">Atrasada · ${esc(dia(v))}</span>`;
  if (v === h) return '<span class="prazo hoje">Hoje</span>';
  return `<span class="prazo">${esc(v === amanhaISO() ? 'Amanhã' : dia(v))}</span>`;
};
const primeiroNome = (id) => (equipe.find((u) => u.id === id)?.nome || '').split(' ')[0];
const chips = (lista, max = 10) => lista?.length ? `<span class="chips">${lista.slice(0, max).map((e) => `<span class="chip">${esc(e)}</span>`).join('')}${lista.length > max ? `<span class="chip">+${lista.length - max}</span>` : ''}</span>` : '';
const icone = (id) => `<svg class="ic" aria-hidden="true"><use href="#i-${id}"/></svg>`;

let eu = null, equipe = [], pulso = null;

// ---------- API ----------
class ErroApi extends Error { constructor(msg, status) { super(msg); this.status = status; } }
async function api(caminho, { metodo = 'GET', dados } = {}) {
  let r;
  try {
    r = await fetch('/api' + caminho, {
      method: metodo, credentials: 'same-origin',
      headers: dados ? { 'Content-Type': 'application/json' } : {},
      body: dados ? JSON.stringify(dados) : undefined,
    });
  } catch {
    throw new ErroApi('Sem conexão. Confira a internet e tente de novo.', 0);
  }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && caminho !== '/login') { mostrarLogin(); throw new ErroApi(j.erro || 'Entre de novo.', 401); }
  if (!r.ok) throw new ErroApi(j.erro || 'Algo deu errado. Tente de novo.', r.status);
  return j;
}

// ---------- Avisos ----------
function avisar(msg, { ruim = false, desfazer } = {}) {
  const el = document.createElement('div');
  el.className = 'aviso' + (ruim ? ' ruim' : '');
  el.innerHTML = `<span>${esc(msg)}</span>`;
  if (desfazer) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Desfazer';
    b.onclick = () => { el.remove(); desfazer(); };
    el.append(b);
  }
  $('#avisos').append(el);
  setTimeout(() => el.remove(), desfazer ? 7000 : 4000);
}

// ---------- Login ----------
function mostrarLogin() {
  eu = null;
  $('#carregando').hidden = true; $('#app').hidden = true; $('#login').hidden = false;
  $('#l-email').focus();
}
$('#form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = $('#l-erro'), btn = e.submitter || $('#form-login .pri');
  erro.hidden = true; btn.disabled = true; btn.textContent = 'Entrando…';
  try {
    await api('/login', { metodo: 'POST', dados: { email: $('#l-email').value, senha: $('#l-senha').value } });
    $('#l-senha').value = '';
    await iniciar();
  } catch (x) {
    erro.textContent = x.message; erro.hidden = false;
  } finally { btn.disabled = false; btn.textContent = 'Entrar'; }
});
const sair = async () => { await api('/logout', { metodo: 'POST' }).catch(() => {}); mostrarLogin(); };
$('#sair').onclick = sair;
document.addEventListener('click', (e) => { if (e.target.closest('[data-sair]')) sair(); });

// ---------- Rotas ----------
const ROTAS = [
  [/^#\/funil$/, telaFunil], [/^#\/clientes$/, telaClientes], [/^#\/contato\/novo$/, () => telaFicha(null)],
  [/^#\/contato\/(\d+)$/, (m) => telaFicha(+m[1])], [/^#\/painel$/, telaHoje],
  [/^#\/agenda$/, telaAgenda], [/^#\/numeros$/, telaNumeros], [/^#\/automacoes$/, telaAutomacoes],
  [/^#\/atendimento$/, telaAtendimento],
];
function rota() {
  if (!eu) return;
  const h = location.hash || '#/painel';
  const r = ROTAS.find(([re]) => re.test(h));
  if (!r) { location.replace('#/funil'); return; }
  const secao = { contato: 'clientes', numeros: 'painel', automacoes: 'painel' }[h.split('/')[1]] || h.split('/')[1];
  document.querySelectorAll('.menu a').forEach((a) => (a.hash === '#/' + secao ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  clearInterval(pulso); pulso = null;
  r[1](h.match(r[0]));
  tela.focus({ preventScroll: true });
  scrollTo(0, 0);
}
addEventListener('hashchange', rota);

function falhou(x, tentar) {
  tela.innerHTML = `<div class="vazio"><strong>Não consegui carregar</strong><p class="dica">${esc(x.message)}</p><button type="button" class="pri">Tentar de novo</button></div>`;
  $('.vazio button', tela).onclick = tentar;
}

// ---------- Funil ----------
let etapaMovel = 'novo';
async function telaFunil() {
  document.title = 'Funil · CRM Donna';
  tela.innerHTML = `<div class="topo"><div><h1>Funil</h1><p class="sub" id="f-total">&nbsp;</p></div>
    <div class="acoes"><button type="button" class="fantasma sair-movel" data-sair>${icone('sair')}Sair</button><a class="botao pri" href="#/contato/novo">${icone('mais')}Novo contato</a></div></div>
    <div class="cards">${'<div class="esqueleto"></div>'.repeat(4)}</div>`;
  let leads;
  try { ({ leads } = await api('/leads')); } catch (x) { if (x.status !== 401) falhou(x, telaFunil); return; }
  if (location.hash !== '#/funil' && location.hash !== '') return;
  desenharFunil(leads);
}

function cardLead(l) {
  return `<article class="card" draggable="true" data-id="${l.id}">
    <a class="nome" href="#/contato/${l.id}">${esc(l.nome)}</a>
    <div class="linha"><span class="tipo">${esc(l.tipo_evento)}</span>${l.data_evento ? `<span class="meta">${esc(dia(l.data_evento))}</span>` : ''}${l.valor_contrato ? `<span class="meta">${esc(brl(l.valor_contrato))}</span>` : ''}</div>
    <div class="linha meta">${esc(l.origem)}${l.responsavel_id ? ` · ${esc(primeiroNome(l.responsavel_id))}` : ''}${l.motivo_perda ? ` · ${esc(l.motivo_perda)}` : ''}</div>
    ${l.proxima_tarefa ? `<div class="tarefa-card">${prazo(l.proxima_tarefa_em)}<span>${esc(l.proxima_tarefa)}</span></div>` : (['fechado', 'realizado', 'perdido'].includes(l.etapa) ? '' : '<div class="tarefa-card sem">Sem tarefa marcada</div>')}
    ${chips(l.etiquetas, 3)}
    <select aria-label="Mover ${esc(l.nome)} para outra etapa" data-mover>${opts(ETAPAS, l.etapa)}</select>
  </article>`;
}

function desenharFunil(leads) {
  const por = Object.fromEntries(ETAPAS.map(([k]) => [k, leads.filter((l) => l.etapa === k)]));
  const ativos = leads.filter((l) => l.etapa !== 'perdido').length;
  $('#f-total').textContent = leads.length ? `${ativos} ${ativos === 1 ? 'contato ativo' : 'contatos ativos'}` : '';
  const topo = $('.topo', tela).outerHTML;
  if (!leads.length) {
    tela.innerHTML = topo + `<div class="vazio"><strong>Nenhum contato ainda</strong>
      <p class="dica">Cadastre quem chamou no Instagram ou no WhatsApp. Cada contato vira um card aqui, na etapa em que estiver.</p>
      <a class="botao pri" href="#/contato/novo">${icone('mais')}Cadastrar o primeiro contato</a></div>`;
    return;
  }
  const coluna = ([k, t]) => `<section class="coluna" data-etapa="${k}" aria-label="${esc(t)}">
      <h2>${etapaTag(k)}<span class="n">${por[k].length}</span></h2>
      <div class="cards">${por[k].map(cardLead).join('') || '<p class="vazio-col">Nenhum contato nesta etapa.</p>'}</div></section>`;
  tela.innerHTML = topo + `
    <div class="abas-etapa" role="group" aria-label="Escolher etapa">${ETAPAS.map(([k, t]) => `<button type="button" data-aba="${k}" aria-pressed="${k === etapaMovel}">${esc(t)} · ${por[k].length}</button>`).join('')}</div>
    <div class="quadro desktop">${ETAPAS.map(coluna).join('')}</div>
    <div class="lista-movel">${coluna(ETAPAS.find(([k]) => k === etapaMovel))}</div>`;

  tela.querySelectorAll('[data-aba]').forEach((b) => b.onclick = () => { etapaMovel = b.dataset.aba; desenharFunil(leads); $(`[data-aba="${etapaMovel}"]`, tela).focus(); });

  const mover = async (id, etapa) => {
    const l = leads.find((x) => x.id === id);
    if (!l || l.etapa === etapa) return;
    const antes = l.etapa;
    l.etapa = etapa; desenharFunil(leads);
    try {
      await api('/leads/' + id, { metodo: 'PATCH', dados: { etapa } });
      avisar(`${l.nome} foi para ${NOME_ETAPA[etapa]}.`, { desfazer: () => mover(id, antes) });
    } catch (x) {
      l.etapa = antes; desenharFunil(leads);
      if (x.status !== 401) avisar('Não consegui mover. ' + x.message, { ruim: true });
    }
  };
  tela.querySelectorAll('[data-mover]').forEach((sel) => sel.onchange = () => mover(+sel.closest('.card').dataset.id, sel.value));
  const quadro = $('.quadro', tela);
  quadro.addEventListener('dragstart', (e) => { const c = e.target.closest('.card'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.id); c.classList.add('arrastando'); } });
  quadro.addEventListener('dragend', (e) => e.target.closest?.('.card')?.classList.remove('arrastando'));
  quadro.addEventListener('dragover', (e) => { const col = e.target.closest('.coluna'); if (col) { e.preventDefault(); quadro.querySelectorAll('.alvo').forEach((c) => c !== col && c.classList.remove('alvo')); col.classList.add('alvo'); } });
  quadro.addEventListener('dragleave', (e) => { if (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget)) quadro.querySelectorAll('.alvo').forEach((c) => c.classList.remove('alvo')); });
  quadro.addEventListener('drop', (e) => { const col = e.target.closest('.coluna'); if (col) { e.preventDefault(); mover(+e.dataTransfer.getData('text/plain'), col.dataset.etapa); } });
}

// ---------- Clientes ----------
let filtro = { q: '', tipo: '' };
async function telaClientes() {
  document.title = 'Clientes · CRM Donna';
  tela.innerHTML = `<div class="topo"><div><h1>Clientes</h1><p class="sub" id="c-total">&nbsp;</p></div>
    <a class="botao pri" href="#/contato/novo">${icone('mais')}Novo contato</a></div>
    <div class="ferramentas">
      <label class="busca"><span class="sprite">Buscar</span>${icone('busca')}<input id="c-busca" type="search" placeholder="Buscar por nome, telefone ou etiqueta" value="${esc(filtro.q)}" autocomplete="off"></label>
      <select id="c-tipo" aria-label="Filtrar por tipo de evento"><option value="">Todos os eventos</option>${opts(TIPOS, filtro.tipo)}</select>
    </div><div id="c-lista">${'<div class="esqueleto"></div>'.repeat(3)}</div>`;
  let t;
  $('#c-busca').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { filtro.q = e.target.value.trim(); carregarClientes(); }, 250); };
  $('#c-tipo').onchange = (e) => { filtro.tipo = e.target.value; carregarClientes(); };
  carregarClientes();
}
async function carregarClientes() {
  const p = new URLSearchParams();
  if (filtro.q) p.set('q', filtro.q);
  if (filtro.tipo) p.set('tipo', filtro.tipo);
  let leads;
  try { ({ leads } = await api('/leads?' + p)); } catch (x) { if (x.status !== 401) { $('#c-lista').innerHTML = `<p class="erro">${esc(x.message)}</p>`; } return; }
  const caixa = $('#c-lista');
  if (!caixa) return;
  const filtrando = filtro.q || filtro.tipo;
  $('#c-total').textContent = leads.length ? `${leads.length} ${leads.length === 1 ? 'contato' : 'contatos'}${filtrando ? ' encontrados' : ''}` : '';
  if (!leads.length) {
    caixa.innerHTML = filtrando
      ? `<div class="vazio"><strong>Ninguém encontrado</strong><p class="dica">Confira a grafia ou busque só pelos últimos números do telefone.</p></div>`
      : `<div class="vazio"><strong>Nenhum contato ainda</strong><p class="dica">Todo contato cadastrado aparece aqui, com busca por nome e telefone.</p><a class="botao pri" href="#/contato/novo">${icone('mais')}Cadastrar contato</a></div>`;
    return;
  }
  caixa.innerHTML = `<table class="tabela"><thead><tr><th>Nome</th><th>Evento</th><th>Data</th><th>Etapa</th><th class="num">Valor</th></tr></thead><tbody>
    ${leads.map((l) => `<tr><td><a class="nome" href="#/contato/${l.id}">${esc(l.nome)}</a>${l.telefone ? `<div class="meta">${esc(telVisivel(l.telefone))}</div>` : ''}${chips(l.etiquetas, 4)}</td>
      <td>${esc(l.tipo_evento)}</td><td>${esc(dia(l.data_evento))}</td><td>${etapaTag(l.etapa)}</td><td class="num">${l.valor_contrato ? esc(brl(l.valor_contrato)) : ''}</td></tr>`).join('')}
    </tbody></table>`;
}

// ---------- Ficha ----------
async function telaFicha(id) {
  document.title = (id ? 'Contato' : 'Novo contato') + ' · CRM Donna';
  let l = { nome: '', tipo_evento: 'Casamento', etapa: 'novo', origem: 'Instagram', historico: [], tarefas: [], etiquetas: [] };
  if (id) {
    tela.innerHTML = '<div class="esqueleto"></div>';
    try { ({ lead: l } = await api('/leads/' + id)); } catch (x) {
      if (x.status === 404) tela.innerHTML = `<div class="vazio"><strong>Contato não encontrado</strong><p class="dica">Ele pode ter sido excluído.</p><a class="botao" href="#/clientes">Ver todos os contatos</a></div>`;
      else if (x.status !== 401) falhou(x, () => telaFicha(id));
      return;
    }
    document.title = l.nome + ' · CRM Donna';
  }
  const wa = l.telefone ? `https://wa.me/${encodeURIComponent(l.telefone)}` : '';
  const podeExcluir = id && eu.papel === 'admin';
  tela.innerHTML = `
    <a class="voltar" href="#/funil">${icone('voltar')}Funil</a>
    <div class="topo"><div><h1>${id ? esc(l.nome) : 'Novo contato'}</h1>${id ? `<p class="sub">${etapaTag(l.etapa)} · criado em ${esc(dia(l.criado_em.slice(0, 10)))}</p>` : ''}</div>
      <div class="acoes">${id && !['fechado', 'realizado', 'perdido'].includes(l.etapa) ? '<button type="button" class="ganho" id="ganho">Ganho</button><button type="button" id="perdeu">Perdido</button>' : ''}
      ${id && l.etapa === 'perdido' ? `<span class="sub">Motivo: ${esc(l.motivo_perda || 'não informado')}</span><button type="button" id="reabrir">Reabrir</button>` : ''}
      ${wa ? `<a class="botao" href="${esc(wa)}" target="_blank" rel="noopener">${icone('atendimento')}Abrir no WhatsApp</a>` : ''}</div></div>
    <dialog id="d-perda" aria-labelledby="d-perda-t"><form method="dialog" class="form">
      <h2 id="d-perda-t">Por que não fechou?</h2>
      <label>Motivo<select id="d-motivo">${opts(MOTIVOS)}</select></label>
      <div class="acoes"><button value="cancelar" type="submit">Cancelar</button><button class="pri" value="ok" type="submit">Marcar como perdido</button></div>
    </form></dialog>
    <div class="ficha">
      <form id="ficha" class="form" novalidate>
        <fieldset><legend>Contato</legend>
          <label>Nome<input name="nome" required maxlength="120" value="${esc(l.nome)}" autocomplete="off"></label>
          <label>WhatsApp com DDD<input name="telefone" inputmode="tel" placeholder="27 99999-0000" value="${esc(telVisivel(l.telefone))}"></label>
          <label>Origem<select name="origem">${opts(ORIGENS, l.origem)}</select></label>
          <label class="cheio">Etiquetas<input name="etiquetas" maxlength="400" placeholder="Ex.: indicação, orçamento enviado" value="${esc(l.etiquetas.join(', '))}"><span class="dica">Separe por vírgula.</span></label>
          <label>Responsável<select name="responsavel_id"><option value="">Ninguém ainda</option>${opts(equipe.map((u) => [String(u.id), u.nome]), String(l.responsavel_id ?? ''))}</select></label>
        </fieldset>
        <fieldset><legend>Evento</legend>
          <label>Tipo de evento<select name="tipo_evento">${opts(TIPOS, l.tipo_evento)}</select></label>
          <label>Data do evento<input name="data_evento" type="date" value="${esc(l.data_evento)}"></label>
          <label>Convidados<input name="convidados" type="number" min="0" inputmode="numeric" value="${esc(l.convidados)}"></label>
          <label>Valor do contrato (R$)<input name="valor_contrato" type="number" min="0" step="0.01" inputmode="decimal" value="${l.valor_contrato != null ? l.valor_contrato / 100 : ''}"></label>
        </fieldset>
        <fieldset><legend>Andamento</legend>
          <label>Etapa<select name="etapa">${opts(ETAPAS, l.etapa)}</select></label>
          <label>Motivo da perda<select name="motivo_perda"><option value="">—</option>${opts(MOTIVOS, l.motivo_perda)}</select></label>
          <label>Visita ao espaço<input name="visita_em" type="datetime-local" value="${esc(l.visita_em)}"></label>
          <label class="cheio">Anotações<textarea name="notas" maxlength="5000">${esc(l.notas)}</textarea></label>
        </fieldset>
        <p id="ficha-erro" class="erro" role="alert" hidden></p>
        <div class="acoes">
          ${podeExcluir ? `<button type="button" class="perigo" id="excluir">${icone('lixo')}Excluir</button>` : ''}
          <div class="direita"><a class="botao" href="#/funil">Cancelar</a><button class="pri" type="submit">${id ? 'Salvar' : 'Cadastrar'}</button></div>
        </div>
      </form>
      ${id ? `<aside class="lado"><section class="painel-lado" id="tarefas"></section><section class="painel-lado" id="conversa"></section><section class="painel-lado"><h2>Histórico</h2>
        ${l.historico.length ? `<ol class="hist">${l.historico.map((h) => `<li><span>${h.autor ? `<b>${esc(h.autor)}</b> ` : ''}${esc(h.acao)}</span><time datetime="${esc(h.criado_em)}">${esc(quando(h.criado_em))}</time></li>`).join('')}</ol>` : '<p class="dica">Nada registrado ainda.</p>'}
        </section></aside>` : ''}
    </div>`;

  if (id) { iniciarConversa(id, l); tarefasDaFicha(id, l.tarefas); }
  const etapaRapida = async (dados, msg) => {
    try { await api('/leads/' + id, { metodo: 'PATCH', dados }); avisar(msg); telaFicha(id); }
    catch (x) { if (x.status !== 401) avisar(x.message, { ruim: true }); }
  };
  if ($('#ganho')) $('#ganho').onclick = () => etapaRapida({ etapa: 'fechado' }, `${l.nome} foi para Contrato fechado.`);
  if ($('#reabrir')) $('#reabrir').onclick = () => etapaRapida({ etapa: 'atendimento' }, `${l.nome} voltou para Em atendimento.`);
  const dlg = $('#d-perda');
  if ($('#perdeu')) $('#perdeu').onclick = () => dlg.showModal();
  dlg.onclose = () => { if (dlg.returnValue === 'ok') etapaRapida({ etapa: 'perdido', motivo_perda: $('#d-motivo').value }, `${l.nome} marcado como perdido.`); };
  const form = $('#ficha');
  if (!id) form.nome.focus();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = $('#ficha-erro'), btn = e.submitter;
    erro.hidden = true;
    form.nome.removeAttribute('aria-invalid');
    if (!form.nome.value.trim()) { form.nome.setAttribute('aria-invalid', 'true'); erro.textContent = 'Informe o nome.'; erro.hidden = false; form.nome.focus(); return; }
    const dados = Object.fromEntries(new FormData(form));
    dados.responsavel_id = dados.responsavel_id || null;
    btn.disabled = true;
    try {
      const r = await api(id ? '/leads/' + id : '/leads', { metodo: id ? 'PATCH' : 'POST', dados });
      avisar(id ? 'Ficha salva.' : `${r.lead.nome} cadastrado em ${NOME_ETAPA[r.lead.etapa]}.`);
      if (id) telaFicha(id); else location.hash = '#/contato/' + r.lead.id;
    } catch (x) {
      if (x.status !== 401) { erro.textContent = x.message; erro.hidden = false; erro.scrollIntoView({ block: 'nearest' }); }
    } finally { btn.disabled = false; }
  });
  const ex = $('#excluir');
  if (ex) ex.onclick = async () => {
    if (!ex.classList.contains('confirmar')) {
      ex.classList.add('confirmar'); ex.lastChild.textContent = 'Confirmar exclusão';
      setTimeout(() => { if (ex.isConnected) { ex.classList.remove('confirmar'); ex.lastChild.textContent = 'Excluir'; } }, 5000);
      return;
    }
    ex.disabled = true;
    try { await api('/leads/' + id, { metodo: 'DELETE' }); avisar(`${l.nome} foi excluído.`); location.hash = '#/funil'; }
    catch (x) { ex.disabled = false; if (x.status !== 401) avisar(x.message, { ruim: true }); }
  };
}

// ---------- Tarefas ----------
const itemTarefa = (t, comContato) => `<li class="tarefa${t.feita_em ? ' feita' : ''}">
  <label class="marcar"><input type="checkbox" data-tarefa="${t.id}"${t.feita_em ? ' checked' : ''}><span class="sprite">Concluir</span></label>
  <span class="t-corpo"><span class="t-titulo">${esc(t.titulo)}</span>
    <span class="t-meta">${t.feita_em ? 'Feita' : prazo(t.vence_em)}${comContato ? ` · <a href="#/contato/${t.lead_id}">${esc(t.lead_nome)}</a>` : ''}${t.responsavel ? ` · ${esc(t.responsavel.split(' ')[0])}` : ''}</span></span>
  ${comContato ? '' : `<button type="button" class="fantasma mini" data-apagar="${t.id}" aria-label="Apagar tarefa ${esc(t.titulo)}">${icone('lixo')}</button>`}</li>`;

function ligarTarefas(caixa, depois) {
  caixa.querySelectorAll('[data-tarefa]').forEach((c) => c.onchange = async () => {
    c.disabled = true;
    try { await api('/tarefas/' + c.dataset.tarefa, { metodo: 'PATCH', dados: { feita: c.checked } }); if (c.checked) avisar('Tarefa concluída.', { desfazer: async () => { await api('/tarefas/' + c.dataset.tarefa, { metodo: 'PATCH', dados: { feita: false } }).catch(() => {}); depois(); } }); depois(); }
    catch (x) { c.checked = !c.checked; c.disabled = false; if (x.status !== 401) avisar(x.message, { ruim: true }); }
  });
  caixa.querySelectorAll('[data-apagar]').forEach((b) => b.onclick = async () => {
    try { await api('/tarefas/' + b.dataset.apagar, { metodo: 'DELETE' }); avisar('Tarefa apagada.'); depois(); }
    catch (x) { if (x.status !== 401) avisar(x.message, { ruim: true }); }
  });
}

function tarefasDaFicha(id, tarefas) {
  const caixa = $('#tarefas');
  const abertas = tarefas.filter((t) => !t.feita_em), feitas = tarefas.filter((t) => t.feita_em).slice(0, 5);
  caixa.innerHTML = `<h2>Tarefas</h2>
    ${abertas.length ? `<ul class="tarefas">${abertas.map((t) => itemTarefa(t)).join('')}</ul>` : '<p class="dica">Nenhuma tarefa aberta. Marque o próximo passo para não esquecer.</p>'}
    <form id="t-form" class="nova-tarefa">
      <div class="sugestoes" role="group" aria-label="Sugestões">${SUGESTOES.map((x) => `<button type="button" class="fantasma mini" data-sug="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <label>O que fazer<input id="t-titulo" maxlength="200" placeholder="Ex.: mandar proposta" autocomplete="off"></label>
      <div class="duas"><label>Quando<input id="t-data" type="date" value="${amanhaISO()}"></label>
      <label>Quem<select id="t-resp">${opts(equipe.map((u) => [String(u.id), u.nome]), String(eu.id))}</select></label></div>
      <p id="t-erro" class="erro" role="alert" hidden></p>
      <button class="pri" type="submit">${icone('mais')}Adicionar tarefa</button>
    </form>
    ${feitas.length ? `<details><summary>Feitas (${feitas.length})</summary><ul class="tarefas">${feitas.map((t) => itemTarefa(t)).join('')}</ul></details>` : ''}`;
  const recarregar = async () => { try { const r = await api('/leads/' + id); if ($('#tarefas')) tarefasDaFicha(id, r.lead.tarefas); } catch {} };
  ligarTarefas(caixa, recarregar);
  caixa.querySelectorAll('[data-sug]').forEach((b) => b.onclick = () => { $('#t-titulo').value = b.dataset.sug; $('#t-titulo').focus(); });
  $('#t-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = $('#t-erro'), btn = e.submitter;
    erro.hidden = true; btn.disabled = true;
    try { await api(`/leads/${id}/tarefas`, { metodo: 'POST', dados: { titulo: $('#t-titulo').value, vence_em: $('#t-data').value, responsavel_id: $('#t-resp').value } }); avisar('Tarefa marcada.'); await recarregar(); }
    catch (x) { if (x.status !== 401) { erro.textContent = x.message; erro.hidden = false; } btn.disabled = false; }
  });
}

let filtroHoje = 'minhas';
async function telaHoje() {
  document.title = 'Hoje · CRM Donna';
  tela.innerHTML = `<div class="topo"><div><h1>Hoje</h1><p class="sub">${esc(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div>
    <div class="acoes"><button type="button" class="fantasma sair-movel" data-sair>${icone('sair')}Sair</button></div></div>
    <div id="h-espera"></div><div id="h-numeros"></div>
    <div class="abas-etapa visivel" role="group" aria-label="Filtrar tarefas">
      <button type="button" data-h="minhas" aria-pressed="${filtroHoje === 'minhas'}">Minhas tarefas</button><button type="button" data-h="todas" aria-pressed="${filtroHoje === 'todas'}">Da equipe toda</button></div>
    <div id="h-lista">${'<div class="esqueleto"></div>'.repeat(3)}</div><p class="ver-mais" id="h-auto"></p>`;
  tela.querySelectorAll('[data-h]').forEach((b) => b.onclick = () => { filtroHoje = b.dataset.h; telaHoje(); });
  Promise.all([api('/conversas'), api('/automacoes')]).then(([{ conversas }, { automacoes }]) => {
    const sem = conversas.filter((c) => c.sem_resposta), n = sem.length;
    const aviso2h = automacoes.find((a) => a.chave === 'espera_2h')?.ativa;
    const velhas = aviso2h ? sem.filter((c) => Date.now() - Date.parse(c.ultima_em) > 2 * 36e5).length : 0;
    if (n && $('#h-espera')) $('#h-espera').innerHTML = `<a class="alerta-caixa${velhas ? ' urgente' : ''}" href="#/atendimento"><b>${n} ${n === 1 ? 'pessoa esperando' : 'pessoas esperando'} resposta no WhatsApp${velhas ? ` · ${velhas} há mais de 2 horas` : ''}</b><span>Abrir Atendimento</span></a>`;
    if ($('#h-auto')) $('#h-auto').innerHTML = `<a href="#/automacoes">Automações: ${automacoes.filter((a) => a.ativa).length} de ${automacoes.length} ligadas</a>`;
  }).catch(() => {});
  api('/painel?mes=' + mesISO(new Date())).then((n) => { if ($('#h-numeros')) $('#h-numeros').innerHTML = blocosNumeros(n, 'Este mês') + '<p class="ver-mais"><a href="#/numeros">Ver os números completos</a></p>'; }).catch(() => {});
  const carregar = async () => {
    let tarefas;
    try { ({ tarefas } = await api('/tarefas')); } catch (x) { if (x.status !== 401 && $('#h-lista')) $('#h-lista').innerHTML = `<p class="erro">${esc(x.message)}</p>`; return; }
    const caixa = $('#h-lista');
    if (!caixa) return;
    if (filtroHoje === 'minhas') tarefas = tarefas.filter((t) => t.responsavel_id === eu.id);
    const h = hojeISO(), semana = (() => { const d = new Date(); d.setDate(d.getDate() + 7); return isoDia(d); })();
    const grupos = [['Atrasadas', tarefas.filter((t) => t.vence_em < h)], ['Para hoje', tarefas.filter((t) => t.vence_em === h)], ['Próximos 7 dias', tarefas.filter((t) => t.vence_em > h && t.vence_em <= semana)]];
    const depois = tarefas.filter((t) => t.vence_em > semana).length;
    if (!grupos.some(([, g]) => g.length)) {
      caixa.innerHTML = `<div class="vazio"><strong>Nada para fazer agora</strong><p class="dica">${depois ? `Há ${depois} ${depois === 1 ? 'tarefa' : 'tarefas'} para mais adiante.` : 'Abra um contato e marque o próximo passo em Tarefas.'}</p><a class="botao" href="#/funil">Ir para o funil</a></div>`;
      return;
    }
    caixa.innerHTML = grupos.filter(([, g]) => g.length).map(([t, g]) => `<section class="grupo-hoje"><h2>${esc(t)} <span class="n">${g.length}</span></h2><ul class="tarefas">${g.map((x) => itemTarefa(x, true)).join('')}</ul></section>`).join('')
      + (depois ? `<p class="dica">E mais ${depois} ${depois === 1 ? 'tarefa' : 'tarefas'} para depois de 7 dias.</p>` : '');
    ligarTarefas(caixa, carregar);
  };
  carregar();
}

// ---------- Números ----------
const mesISO = (d) => isoDia(d).slice(0, 7);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const nomeMes = (m) => cap(new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
const somaMes = (m, n) => { const d = new Date(m + '-15T12:00'); d.setMonth(d.getMonth() + n); return mesISO(d); };
const nfmt = (x, casas = 0) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas });

const blocosNumeros = (n, titulo) => `<section class="numeros" aria-label="${esc(titulo)}">${titulo === 'Este mês' ? `<h2>${esc(titulo)}</h2>` : ''}<div class="blocos">
  <div class="bloco"><span class="rot">Contatos novos</span><b>${nfmt(n.novos)}</b></div>
  <div class="bloco"><span class="rot">Em negociação agora</span><b>${nfmt(n.em_aberto)}</b></div>
  <div class="bloco"><span class="rot">Contratos fechados</span><b>${nfmt(n.ganhos)}</b>${n.perdidos ? `<span class="dica">${nfmt(n.perdidos)} ${n.perdidos === 1 ? 'perdido' : 'perdidos'}</span>` : ''}</div>
  <div class="bloco"><span class="rot">Valor fechado</span><b>${esc(brl(n.valor_fechado))}</b></div></div></section>`;

// Barras horizontais de uma cor só: o comprimento vem de data-v (0 a 100) e o valor fica escrito ao lado.
const barras = (linhas, vazio) => linhas.length ? `<ul class="barras">${linhas.map(([rot, v, txt]) => `<li><span class="b-rot">${esc(rot)}</span>
  <span class="b-trilho" aria-hidden="true"><span class="b-barra" data-v="${Math.max(0, Math.min(100, v))}"></span></span><span class="b-val">${esc(txt)}</span></li>`).join('')}</ul>` : `<p class="dica">${esc(vazio)}</p>`;
const pintarBarras = (el) => el.querySelectorAll('.b-barra').forEach((b) => { b.style.width = b.dataset.v + '%'; });

let mesNumeros = null;
async function telaNumeros() {
  document.title = 'Números · CRM Donna';
  mesNumeros ??= mesISO(new Date());
  tela.innerHTML = `<a class="voltar" href="#/painel">${icone('voltar')}Hoje</a>
    <div class="topo"><div><h1>Números</h1><p class="sub">Como o funil do Donna está andando.</p></div></div>
    <div class="mes-nav"><button type="button" class="fantasma" data-m="-1" aria-label="Mês anterior">‹</button><b>${esc(nomeMes(mesNumeros))}</b><button type="button" class="fantasma" data-m="1" aria-label="Próximo mês">›</button></div>
    <div id="n-corpo">${'<div class="esqueleto"></div>'.repeat(2)}</div>`;
  tela.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { mesNumeros = somaMes(mesNumeros, +b.dataset.m); telaNumeros(); });
  let n;
  try { n = await api('/painel?mes=' + mesNumeros); } catch (x) { if (x.status !== 401) falhou(x, telaNumeros); return; }
  const corpo = $('#n-corpo');
  if (!corpo) return;
  const abertas = ETAPAS.slice(0, 4), maxEtapa = Math.max(1, ...abertas.map(([k]) => n.por_etapa[k] || 0));
  const maxMot = Math.max(1, ...n.motivos.map((m) => m.n));
  const tempo = Object.fromEntries(n.tempo_etapa.map((t) => [t.etapa, t]));
  const maxDias = Math.max(1, ...abertas.map(([k]) => tempo[k]?.dias || 0));
  corpo.innerHTML = blocosNumeros(n, nomeMes(n.mes)) + `<div class="graficos">
    <section class="painel-lado"><h2>Funil agora</h2><p class="dica">Quantos contatos estão em cada etapa hoje.</p>
      ${barras(abertas.map(([k, t]) => [t, (n.por_etapa[k] || 0) / maxEtapa * 100, nfmt(n.por_etapa[k] || 0)]), '')}</section>
    <section class="painel-lado"><h2>De onde vêm os clientes que fecham</h2><p class="dica">Últimos 12 meses. A barra é a parte que fechou contrato.</p>
      ${barras(n.origens.map((o) => [o.origem, o.total ? o.ganhos / o.total * 100 : 0, `${nfmt(o.total ? o.ganhos / o.total * 100 : 0)}% · ${o.ganhos} de ${o.total}`]), 'Nenhum contato nos últimos 12 meses.')}</section>
    <section class="painel-lado"><h2>Por que não fechou</h2><p class="dica">Perdidos em ${esc(nomeMes(n.mes).toLowerCase())}.</p>
      ${barras(n.motivos.map((m) => [m.motivo, m.n / maxMot * 100, nfmt(m.n)]), 'Nenhum contato perdido neste mês.')}</section>
    <section class="painel-lado"><h2>Tempo médio em cada etapa</h2><p class="dica">Últimos 12 meses, até o contato mudar de etapa.</p>
      ${barras(abertas.filter(([k]) => tempo[k]).map(([k, t]) => [t, tempo[k].dias / maxDias * 100, `${nfmt(tempo[k].dias, tempo[k].dias < 10 ? 1 : 0)} ${tempo[k].dias >= 1 && tempo[k].dias < 2 ? 'dia' : 'dias'}`]), 'Ainda não há mudanças de etapa suficientes para medir.')}</section>
    </div>`;
  pintarBarras(corpo);
}

// ---------- Automações ----------
async function telaAutomacoes() {
  document.title = 'Automações · CRM Donna';
  const admin = eu.papel === 'admin';
  tela.innerHTML = `<a class="voltar" href="#/painel">${icone('voltar')}Hoje</a>
    <div class="topo"><div><h1>Automações</h1><p class="sub">Ajudas que já vêm prontas. Nenhuma manda mensagem para o cliente: só criam tarefas e avisos para a equipe.</p></div></div>
    <div id="au-lista">${'<div class="esqueleto"></div>'.repeat(3)}</div>`;
  let automacoes;
  try { ({ automacoes } = await api('/automacoes')); } catch (x) { if (x.status !== 401) falhou(x, telaAutomacoes); return; }
  const desenhar = () => {
    $('#au-lista').innerHTML = `<ul class="automacoes">${automacoes.map((a) => `<li><label class="au-item">
      <span class="au-txt"><b>${esc(a.nome)}</b><span class="dica">${esc(a.descricao)}</span></span>
      <input type="checkbox" role="switch" class="chave" data-chave="${esc(a.chave)}"${a.ativa ? ' checked' : ''}${admin ? '' : ' disabled'}>
      </label></li>`).join('')}</ul>${admin ? '' : '<p class="dica">Só quem é administrador liga ou desliga.</p>'}`;
    tela.querySelectorAll('[data-chave]').forEach((c) => c.onchange = async () => {
      c.disabled = true;
      try { ({ automacoes } = await api('/automacoes/' + c.dataset.chave, { metodo: 'PUT', dados: { ativa: c.checked } })); avisar(c.checked ? 'Automação ligada.' : 'Automação desligada.'); }
      catch (x) { c.checked = !c.checked; if (x.status !== 401) avisar(x.message, { ruim: true }); }
      desenhar();
    });
  };
  desenhar();
}

// ---------- Agenda ----------
let mesAgenda = null;
async function telaAgenda() {
  document.title = 'Agenda · CRM Donna';
  mesAgenda ??= mesISO(new Date());
  tela.innerHTML = `<div class="topo"><div><h1>Agenda</h1><p class="sub">Visitas, eventos e tarefas por dia.</p></div></div>
    <form id="ag-data" class="conferir"><label>Conferir se uma data está livre<span class="duas"><input type="date" id="ag-dia" required><button type="submit">Conferir</button></span></label><p id="ag-res" role="status"></p></form>
    <div class="mes-nav"><button type="button" class="fantasma" data-m="-1" aria-label="Mês anterior">‹</button><b>${esc(nomeMes(mesAgenda))}</b><button type="button" class="fantasma" data-m="1" aria-label="Próximo mês">›</button>
      ${mesAgenda !== mesISO(new Date()) ? '<button type="button" class="fantasma mini" data-m="0">Voltar para este mês</button>' : ''}</div>
    <div id="ag-lista">${'<div class="esqueleto"></div>'.repeat(3)}</div>`;
  tela.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { mesAgenda = +b.dataset.m ? somaMes(mesAgenda, +b.dataset.m) : mesISO(new Date()); telaAgenda(); });
  $('#ag-data').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = $('#ag-res'), d = $('#ag-dia').value;
    if (!d) return;
    try {
      const { eventos } = await api('/agenda?dia=' + d);
      const fechados = eventos.filter((x) => ['fechado', 'realizado'].includes(x.etapa));
      res.innerHTML = !eventos.length ? `<b class="ok">${esc(dia(d))} está livre.</b> Nenhum evento marcado.`
        : `<b class="${fechados.length ? 'ocupada' : ''}">${fechados.length ? `${esc(dia(d))} já tem contrato fechado.` : `${esc(dia(d))} sem contrato fechado, mas em negociação:`}</b>
           ${eventos.map((x) => `<a href="#/contato/${x.id}">${esc(x.nome)}</a> (${esc(x.tipo_evento)}, ${esc(NOME_ETAPA[x.etapa])})`).join(' · ')}`;
    } catch (x) { if (x.status !== 401) res.textContent = x.message; }
  });
  let a;
  try { a = await api('/agenda?mes=' + mesAgenda); } catch (x) { if (x.status !== 401) falhou(x, telaAgenda); return; }
  const caixa = $('#ag-lista');
  if (!caixa) return;
  const dias = {};
  const por = (d) => (dias[d] ??= { visitas: [], eventos: [], tarefas: [] });
  a.visitas.forEach((v) => por(v.visita_em.slice(0, 10)).visitas.push(v));
  a.eventos.forEach((v) => por(v.data_evento).eventos.push(v));
  a.tarefas.forEach((v) => por(v.vence_em).tarefas.push(v));
  const chaves = Object.keys(dias).sort();
  if (!chaves.length) {
    caixa.innerHTML = `<div class="vazio"><strong>Nada marcado em ${esc(nomeMes(mesAgenda))}</strong><p class="dica">Visitas e datas de evento entram aqui sozinhas quando você preenche a ficha do contato.</p></div>`;
    return;
  }
  const h = hojeISO();
  caixa.innerHTML = `<ol class="agenda">${chaves.map((d) => {
    const x = dias[d], fechados = x.eventos.filter((e) => ['fechado', 'realizado'].includes(e.etapa)).length;
    return `<li class="ag-dia${d === h ? ' hoje' : ''}${d < h ? ' passado' : ''}"><h2><span class="ag-n">${esc(d.slice(8, 10))}</span><span class="ag-sem">${esc(cap(new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long' })))}${d === h ? ' · hoje' : ''}</span>
      ${fechados > 1 ? `<span class="selo">${fechados} eventos fechados neste dia</span>` : ''}</h2><ul>
      ${x.eventos.map((e) => `<li class="ag-item evento"><span class="ag-tipo">Evento</span><span><a href="#/contato/${e.id}">${esc(e.nome)}</a> · ${esc(e.tipo_evento)}${e.convidados ? ` · ${nfmt(e.convidados)} convidados` : ''} ${etapaTag(e.etapa)}</span></li>`).join('')}
      ${x.visitas.map((v) => `<li class="ag-item visita"><span class="ag-tipo">Visita ${esc(v.visita_em.slice(11, 16))}</span><span><a href="#/contato/${v.id}">${esc(v.nome)}</a> · ${esc(v.tipo_evento)}</span></li>`).join('')}
      ${x.tarefas.map((t) => `<li class="ag-item tarefa"><span class="ag-tipo">Tarefa</span><span>${esc(t.titulo)} · <a href="#/contato/${t.lead_id}">${esc(t.lead_nome)}</a>${t.responsavel_id ? ` · ${esc(primeiroNome(t.responsavel_id))}` : ''}</span></li>`).join('')}
      </ul></li>`;
  }).join('')}</ol>`;
}

// ---------- WhatsApp ----------
const AUTOR = { cliente: 'Cliente', robo: 'Robô', equipe: 'Equipe', sistema: 'Aviso do robô' };
const horaMsg = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function iniciarConversa(id, l) {
  const caixa = $('#conversa');
  if (!l.conversa) {
    caixa.innerHTML = `<h2>Conversa no WhatsApp</h2><p class="dica">${l.wa_id ? 'Não consegui carregar a conversa agora.' : 'Este contato ainda não mandou mensagem para o WhatsApp do Donna. Quando mandar, a conversa aparece aqui.'}</p>`;
    return;
  }
  caixa.innerHTML = `<h2>Conversa no WhatsApp</h2>
    <p class="estado-conv" id="conv-estado"></p>
    <div class="msgs" id="conv-msgs" tabindex="0" aria-label="Mensagens"></div>
    <form id="conv-form" class="responder">
      <label for="conv-texto">Responder pelo CRM</label>
      <textarea id="conv-texto" rows="3" maxlength="4000" placeholder="Escreva a resposta"></textarea>
      <p id="conv-erro" class="erro" role="alert" hidden></p>
      <div class="acoes"><button type="button" id="conv-robo"></button><button class="pri direita-btn" type="submit">Enviar</button></div>
    </form>`;
  let conv = l.conversa, ultimo = -1;
  const desenhar = () => {
    const est = [];
    est.push(conv.janela_aberta ? '<span class="ok">Janela de 24h aberta</span>' : '<span class="alerta">Janela de 24h fechada</span>');
    est.push(conv.robo_pausado ? 'Robô pausado: a equipe está atendendo' : 'Robô respondendo');
    if (!conv.ligado) est.push('<span class="alerta">Envio pelo CRM ainda não ligado</span>');
    $('#conv-estado').innerHTML = est.join(' · ');
    const fim = conv.mensagens.at(-1)?.id ?? 0;
    if (fim !== ultimo) {
      const box = $('#conv-msgs');
      box.innerHTML = conv.mensagens.map((m) => `<div class="msg ${m.direcao === 'entrada' ? 'dele' : 'nossa'} a-${esc(m.autor)}">
        <span class="quem-msg">${esc(AUTOR[m.autor] || m.autor)}</span><p>${esc(m.texto) || '<i>(mensagem sem texto)</i>'}</p>
        <time datetime="${esc(m.em)}">${esc(horaMsg(m.em))}</time>${m.erro ? `<span class="falhou">Não entregue: ${esc(m.erro)}</span>` : ''}</div>`).join('') || '<p class="dica">Sem mensagens.</p>';
      box.scrollTop = box.scrollHeight;
      ultimo = fim;
    }
    const bt = $('#conv-robo');
    bt.textContent = conv.robo_pausado ? 'Devolver ao robô' : 'Assumir conversa';
    const fechada = !conv.janela_aberta;
    $('#conv-texto').disabled = fechada || !conv.ligado;
    $('#conv-form .pri').disabled = fechada || !conv.ligado;
    $('#conv-texto').placeholder = fechada ? 'Passou de 24h desde a última mensagem do cliente. O WhatsApp só deixa responder com um modelo aprovado pela Meta.' : 'Escreva a resposta';
    bt.disabled = !conv.ligado;
  };
  const recarregar = async () => {
    try { const r = await api('/leads/' + id); if (r.lead.conversa && $('#conversa')) { conv = r.lead.conversa; desenhar(); } } catch {}
  };
  desenhar();
  pulso = setInterval(recarregar, 15000);
  const mostrarErro = (msg) => { const e = $('#conv-erro'); e.textContent = msg; e.hidden = !msg; };
  $('#conv-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = $('#conv-texto'), btn = e.submitter;
    if (!t.value.trim()) { mostrarErro('Escreva a mensagem antes de enviar.'); return; }
    mostrarErro(''); btn.disabled = true; btn.textContent = 'Enviando…';
    try { await api(`/leads/${id}/responder`, { metodo: 'POST', dados: { texto: t.value } }); t.value = ''; avisar('Mensagem enviada. O robô fica pausado por 24h neste contato.'); await recarregar(); }
    catch (x) { if (x.status !== 401) mostrarErro(x.message); }
    finally { btn.textContent = 'Enviar'; desenhar(); }
  });
  $('#conv-robo').onclick = async () => {
    const ativo = conv.robo_pausado;
    $('#conv-robo').disabled = true;
    try { await api(`/leads/${id}/robo`, { metodo: 'POST', dados: { ativo } }); avisar(ativo ? 'Conversa devolvida ao robô.' : 'Você assumiu a conversa. O robô parou de responder este contato.'); await recarregar(); }
    catch (x) { if (x.status !== 401) mostrarErro(x.message); desenhar(); }
  };
}

let filtroConv = 'sem';
async function telaAtendimento() {
  document.title = 'Atendimento · CRM Donna';
  tela.innerHTML = `<div class="topo"><div><h1>Atendimento</h1><p class="sub">Conversas do WhatsApp, as mais recentes primeiro.</p></div></div>
    <div class="abas-etapa visivel" role="group" aria-label="Filtrar conversas">
      <button type="button" data-f="sem" aria-pressed="${filtroConv === 'sem'}">Esperando resposta</button><button type="button" data-f="minhas" aria-pressed="${filtroConv === 'minhas'}">Minhas</button><button type="button" data-f="todas" aria-pressed="${filtroConv === 'todas'}">Todas</button></div>
    <div id="a-lista">${'<div class="esqueleto"></div>'.repeat(3)}</div>`;
  tela.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { filtroConv = b.dataset.f; telaAtendimento(); });
  const carregar = async () => {
    let conversas;
    try { ({ conversas } = await api('/conversas')); } catch (x) { if (x.status !== 401 && $('#a-lista')) $('#a-lista').innerHTML = `<p class="erro">${esc(x.message)}</p>`; return; }
    contador(conversas);
    const caixa = $('#a-lista');
    if (!caixa) return;
    const sem = conversas.filter((c) => c.sem_resposta);
    tela.querySelector('[data-f="sem"]').textContent = `Esperando resposta · ${sem.length}`;
    const lista = filtroConv === 'sem' ? sem : filtroConv === 'minhas' ? conversas.filter((c) => c.responsavel_id === eu.id) : conversas;
    if (!lista.length) {
      caixa.innerHTML = `<div class="vazio"><strong>${filtroConv === 'sem' ? 'Ninguém esperando resposta' : filtroConv === 'minhas' ? 'Nenhuma conversa com você' : 'Nenhuma conversa ainda'}</strong><p class="dica">${filtroConv === 'minhas' ? 'Aparecem aqui os contatos em que você é a responsável. Escolha o responsável na ficha.' : filtroConv === 'sem' ? 'Quando alguém mandar mensagem e o robô passar para a equipe, aparece aqui.' : 'Quando alguém mandar mensagem para o WhatsApp do Donna, a conversa aparece aqui e o contato entra no funil.'}</p></div>`;
      return;
    }
    caixa.innerHTML = `<ul class="conversas">${lista.map((c) => `<li><a href="#/contato/${c.lead_id}">
      <span class="c-topo"><b>${esc(c.nome)}</b><time datetime="${esc(c.ultima_em)}">${esc(quando(c.ultima_em))}</time></span>
      <span class="c-texto">${c.ultima_autor !== 'cliente' ? esc(AUTOR[c.ultima_autor] || '') + ': ' : ''}${esc(c.ultima)}</span>
      <span class="c-tags">${c.sem_resposta ? '<span class="selo">Esperando resposta</span>' : ''}${c.robo_pausado ? '<span class="selo neutro">Robô pausado</span>' : ''}${etapaTag(c.etapa)}</span></a></li>`).join('')}</ul>`;
  };
  await carregar();
  pulso = setInterval(carregar, 20000);
}

function contador(conversas) {
  const n = conversas.filter((c) => c.sem_resposta).length;
  const el = $('#cont-atend');
  el.textContent = n; el.hidden = !n;
  el.setAttribute('aria-label', `${n} esperando resposta`);
}
const atualizarContador = () => api('/conversas').then((r) => contador(r.conversas)).catch(() => {});

// ---------- Início ----------
async function iniciar() {
  try {
    ({ user: eu, equipe } = await api('/me'));
  } catch (x) {
    if (x.status !== 401) { $('#carregando').textContent = x.message; }
    return;
  }
  $('#quem-nome').textContent = eu.nome;
  $('#carregando').hidden = true; $('#login').hidden = true; $('#app').hidden = false;
  rota();
  atualizarContador();
  setInterval(atualizarContador, 60000);
}
iniciar();
})();
