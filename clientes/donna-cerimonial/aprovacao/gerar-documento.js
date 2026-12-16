// Gera o documento de aprovação (HTML + PDF) a partir dos dados do sistema
const fs=require('fs'),path=require('path');
const ROOT='/home/user/time-marketing/clientes/donna-cerimonial';
const h=fs.readFileSync(ROOT+'/sistema/index.html','utf8');
const src=h.slice(h.indexOf('const WPP'),h.indexOf('/* ---------- Estado'));
const slSrc=h.slice(h.indexOf('const SL={'),h.indexOf('/* ---------- Planejamento de stories'));
eval(src.replace(/const /g,'var ')+slSrc.replace('const SL','var SL'));

const LOGO='data:image/png;base64,'+fs.readFileSync(ROOT+'/logo-donna.png').toString('base64');
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SEG=new Date(2026,11,14),INI=new Date(2026,11,15);
const dt=p=>{const d=new Date(2026,11,14+p.o);return d<INI?INI:d};
const DS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const ddmm=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');
const TIPO={Reel:['Vídeo (Reel)','v'],Carrossel:['Carrossel','c'],Estático:['Post de uma imagem','p'],Cobertura:['Cobertura ao vivo','e']};

const D={
R1:['Vídeo de bastidor: a equipe trabalhando na hora antes da entrada, enquanto a noiva se arruma sem precisar se preocupar com nada.','Mostrar o valor do cerimonial para quem ainda não conhece o Donna.'],
P1:['Carrossel com os 5 primeiros passos de quem acabou de ficar noiva, na ordem certa.','Conteúdo útil que a noiva salva e manda para o noivo. Traz gente nova para o perfil.'],
R2:['Alguém da equipe fala para a câmera as 3 coisas que a cliente não precisa resolver sozinha: fornecedor, imprevisto e o tempo da festa.','Dar um rosto para a marca e explicar o "tudo em um lugar só".'],
C1:['Cobertura de um evento real: stories ao vivo durante a festa e gravação do material do Reel de domingo e do carrossel de terça.','Prova real do trabalho e banco de material para a semana.'],
RC1:['O momento mais emocionante do evento da cobertura 1 (entrada, valsa, reação da família), com uma narração curta no fim.','Emoção que as pessoas compartilham. Alcança quem ainda não segue o perfil.'],
P2:['Post de uma imagem com foto do salão pronto e a pergunta "Sua data está livre?".','Chamar direto para o WhatsApp quem já tem data marcada.'],
CC1:['Carrossel da cobertura 1 contando a festa do salão vazio até o brinde.','Mostrar o processo. É o tipo de post que a pessoa manda para quem vai casar.'],
R3:['Vídeo com 3 erros que deixam o casamento mais caro, e como ter tudo em um lugar só evita esses erros.','Educar quem está orçando e puxar conversa antes de ela fechar com outro.'],
C2:['Cobertura do segundo evento. Antes da festa, caixinha nos stories: "O que você quer ver dos bastidores hoje?".','Prova real, interação nos stories e material para o tour de domingo.'],
RC2:['Tour narrado pelo salão pronto, uma hora antes da festa: entrada, mesa, pista e doces.','Levar a pessoa para dentro da festa e fazer ela se imaginar ali.'],
R4:['Vídeo de humor encenado só pela equipe: a "festinha simples" que vai ganhando entrada, valsa, pista, brinde...','Identificação e comentários. Nenhuma cliente real aparece ou é imitada.'],
CC2:['Carrossel com 5 momentos da festa da cobertura 2: entrada, homenagem, valsa, brinde e pista.','Emoção e marcação de amigas que vão casar.'],
P3:['Carrossel ensinando o que mandar para pedir orçamento: tipo de evento, data, local, convidados e o que já fechou.','Quem chega no WhatsApp já chega com tudo, e o atendimento fica mais rápido.'],
C3:['Cobertura do terceiro evento, com foco na equipe resolvendo e no roteiro na mão. Se a cliente topar, gravamos um depoimento de 15 segundos.','Material para o Reel de depoimento e para o vídeo do kit.'],
RC3:['Depoimento real da cliente da cobertura 3, com cenas da festa. Só existe se ela topar e autorizar; a fala é dela, sem roteiro. Sem autorização, vira um bastidor da equipe.','Prova social: quem fala bem do Donna é quem viveu.'],
R5:['O kit de emergência da cerimonialista, item por item, e por que a equipe vale mais que o kit.','Curiosidade e conteúdo salvo. Mostra preparo.'],
CC3:['Carrossel de antes e depois: espaço vazio e pronto, mesa vazia e posta, pista apagada e cheia.','Mostrar a transformação. Muito salvo e compartilhado.'],
P4:['Carrossel explicando a diferença entre cerimonial do dia e assessoria completa, e quando cada um faz sentido.','Ajudar a cliente a escolher e puxar conversa no direct.'],
P5:['Post com foto do Baile do Donna nos Embalos dos Anos 80: "Quem você levaria no próximo baile?".','Comunidade e marcação de amigos, usando um evento que é só do Donna.'],
C4:['A cobertura mais completa do mês: stories, depoimento se autorizado, parceria com fornecedor se autorizada e material para o mês seguinte.','Fechar o mês com prova forte.'],
RC4:['A reação da família no evento da cobertura 4, com narração curta: "A festa é de quem celebra. O momento é da família inteira."','Emoção que gera compartilhamento.'],
CC4:['Carrossel com os melhores momentos do mês, fechando com "Sua data pode ser a próxima".','Fechar o mês e abrir o próximo com convite para conversar.']};
const CTAX={'Comenta DATA':'Comenta DATA (a equipe chama a pessoa no direct e confere a data dela)','Salva':'Salva o post','WhatsApp da bio':'Chama no WhatsApp pelo link da bio','Comenta sua resposta':'Responde nos comentários','Manda para quem vai casar':'Manda para quem vai casar','Marca quem vai casar':'Marca quem vai casar','Marca quem iria':'Marca quem iria junto','Enquete nos stories':'Enquete nos stories','Caixinha nos stories':'Caixinha de perguntas nos stories','Comenta CHECKLIST (sem checklist aprovado: DATA)':'Comenta CHECKLIST (se o checklist em PDF não estiver pronto, vira Comenta DATA)'};

const quote=s=>{const m=String(s).match(/"([^"]+)"/g);return m?m.map(x=>x.slice(1,-1)).join(' '):''};
function como(p){
  if(p.rt){const f=p.rt.filter(x=>quote(x[4])&&!/^\(/.test(x[4])),dur=p.rt[p.rt.length-1][0].replace(/^.* a /,'');
    const ab=f[0],fe=f[f.length-1];
    return `<p class="lbl">Como vai ser · cerca de ${esc(dur)}</p><ul>${p.rt.map(x=>`<li><b>${esc(x[0])}</b> · ${esc(x[1])}: ${esc(x[2])}</li>`).join('')}</ul>${ab?`<p class="fala"><span>Abre com</span>“${esc(quote(ab[4]))}”</p>`:''}${fe&&fe!==ab?`<p class="fala"><span>Fecha com</span>“${esc(quote(fe[4]))}”</p>`:''}`}
  if(SL[p.c]){return `<p class="lbl">${SL[p.c].length>1?'Slides':'Arte'}</p><ol>${SL[p.c].map(s=>`<li>${esc([s[2],s[3]].filter(Boolean).join(': '))}</li>`).join('')}</ol>`}
  if(p.f==='Cobertura')return `<p class="lbl">No dia</p><ul><li>Autorização de imagem assinada antes de começar.</li><li>10 a 16 stories ao longo da festa: montagem, salão pronto, detalhes, equipe, entrada, valsa, pista, encerramento.</li><li>Nada de imprevisto, atraso ou criança sem autorização na tela.</li><li>Gravamos o material do Reel de domingo e do carrossel de terça.</li></ul>`;
  return '';
}
const CONFT={1:'Quem aparece nos vídeos',2:'Datas e locais dos 4 eventos',3:'Autorização de imagem',4:'Meses de agenda que podemos citar',5:'Formatos que você vende',6:'Quem atende no WhatsApp',7:'Itens do kit',8:'Checklist em PDF',10:'Cor e fonte da marca',12:'Espaço do tour',13:'Próximo Baile do Donna',15:'Hashtag #bailedodonna',18:'O que entra no "tudo em um lugar só"'};

const L=[...P].sort((a,b)=>dt(a)-dt(b));
const weeks=[0,1,2,3,4].map(w=>L.filter(p=>Math.min(3,Math.floor((dt(p)-SEG)/864e5/7))===w)).filter(x=>x.length);
const WT=['Emoção e bastidor','Oferta clara e prova','Humor, tendência e depoimento','Conversão e comunidade','Fechamento do mês'];
const nota={R1:'Previsto para 15/12. Como ainda depende da sua aprovação, sai no dia seguinte a ela.',P1:'Previsto para 16/12. Sai junto ou logo depois do R1, assim que você aprovar.'};

function card(p){const[tn,tk]=TIPO[p.f],d=dt(p);
  return `<article class="card t-${tk}"><header><span class="code">${p.c}</span><div><p class="when">${DS[d.getDay()]}, ${ddmm(d)} · ${esc(p.h)}</p><h4>${esc(p.t.replace(/ \(C\d\)$/,''))}</h4><p class="type">${tn}</p></div></header>
  ${nota[p.c]?`<p class="warn">${nota[p.c]}</p>`:''}
  <p><b>O que é:</b> ${esc(D[p.c][0])}</p><p><b>Para que serve:</b> ${esc(D[p.c][1])}</p>
  ${como(p)}
  <p class="cta"><b>Chamada:</b> ${esc(CTAX[p.cta]||p.cta)}${p.f!=='Cobertura'?' · fecha com "Vem pro Donna"':''}</p>
  ${p.dep.filter(n=>CONFT[n]).length?`<p class="dep"><b>Preciso de você:</b> ${p.dep.filter(n=>CONFT[n]).map(n=>`nº ${n} ${CONFT[n]}`).join(' · ')}</p>`:''}</article>`}

// calendário visual
let cal='';for(let w=0;w<5;w++){let row='';for(let d=0;d<7;d++){const x=new Date(2026,11,14+w*7+d),it=L.filter(p=>+dt(p)===+x);
  row+=`<div class="cd ${x<INI?'off':''}"><small>${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][d]} ${ddmm(x)}</small>${it.map(p=>`<span class="ch t-${TIPO[p.f][1]}">${p.c}</span>`).join('')}</div>`}
  if(w<4||L.some(p=>dt(p)>=new Date(2026,11,14+w*7)))cal+=`<div class="cw"><b>Semana ${w+1}</b><div class="cr">${row}</div></div>`}

const CONFLIST=[1,2,3,4,5,6,7,8,9,12,13,18].map(n=>CONF[n-1]);
const usa=n=>P.filter(p=>p.dep.includes(n)).map(p=>p.c);
const ORN=`<svg class="orn" viewBox="0 0 150 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M4 7h46M100 7h46"/><path d="M50 7c5-6 12-6 16 0M100 7c-5-6-12-6-16 0M50 7c5 6 12 6 16 0M100 7c-5 6-12 6-16 0"/><path d="M66 7c3-3 6-3 9 0c3-3 6-3 9 0"/><circle cx="75" cy="7" r="1.6" fill="currentColor"/></svg>`;
const html=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Donna · Planejamento de Instagram para aprovação</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Great+Vibes&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:16mm 15mm}@page:first{margin:0}
*{box-sizing:border-box}body{margin:0;font:10.5pt/1.5 Figtree,sans-serif;color:#1d1a14;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3,h4{font-family:"Playfair Display",serif;margin:0;line-height:1.15}
h2{font-size:22pt;margin:0 0 4mm}h3{font-size:14pt;margin:6mm 0 2mm}
.gold{background:linear-gradient(180deg,#f6dc8e,#d4af5a 45%,#9c7428);-webkit-background-clip:text;background-clip:text;color:transparent}
.cover{height:297mm;background:#000;color:#f4ead6;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;page-break-after:always;margin:0;padding:20mm}
.cover .wm{font:400 70pt/1 "Great Vibes",cursive}.cover .sub{font:600 17pt "Playfair Display",serif;margin-top:-4mm}
.orn{width:60mm;height:6mm;color:#d4af5a;margin:5mm auto}
.cover h1{font-size:24pt;margin-top:14mm;color:#f4ead6}.cover p{color:#b8a888;font-size:12pt;margin:3mm 0}
.cover .bord{font:400 30pt "Great Vibes",cursive;margin-top:14mm}
section{page-break-before:always}section.nb{page-break-before:auto}
.kick{font:700 8pt Figtree;letter-spacing:.25em;text-transform:uppercase;color:#9c7428;margin:0 0 2mm}
.box{border:1px solid #e6dcc6;background:#fbf7ef;border-radius:3mm;padding:4mm 5mm;margin:3mm 0;break-inside:avoid}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.num{font:700 24pt "Playfair Display";color:#9c7428;display:block;line-height:1}
.leg{display:flex;gap:3mm;flex-wrap:wrap;margin:2mm 0}.leg span{display:flex;align-items:center;gap:1.5mm;font-size:9.5pt}
.ch{display:inline-block;font:700 7.5pt Figtree;border-radius:1.5mm;padding:.3mm 1.4mm;margin:.4mm .4mm 0 0;color:#fff}
.t-v .code,.ch.t-v{background:#1d1a14;color:#f6dc8e}.t-c .code,.ch.t-c{background:#9c7428}.t-p .code,.ch.t-p{background:#d4af5a;color:#1d1a14}.t-e .code,.ch.t-e{background:#7a5a8c}
.cw{margin:2mm 0;break-inside:avoid}.cw b{font-size:9pt;color:#9c7428}.cr{display:grid;grid-template-columns:repeat(7,1fr);gap:1mm;margin-top:1mm}
.cd{border:1px solid #e6dcc6;border-radius:1.5mm;min-height:13mm;padding:1mm}.cd small{display:block;font-size:7pt;color:#7d7461}.cd.off{opacity:.35}
.week{margin-top:4mm}.week h2{border-bottom:2px solid #d4af5a;padding-bottom:2mm}
.card{border:1px solid #e6dcc6;border-left:3mm solid #d4af5a;border-radius:2mm;padding:3.5mm 4.5mm;margin:3mm 0;break-inside:avoid}
.card.t-v{border-left-color:#1d1a14}.card.t-c{border-left-color:#9c7428}.card.t-e{border-left-color:#7a5a8c}
.card header{display:flex;gap:3mm;align-items:flex-start;margin-bottom:2mm}
.code{font:700 10pt Figtree;border-radius:1.5mm;padding:1mm 2mm;color:#fff;white-space:nowrap}
.when{margin:0;font-weight:700;color:#9c7428;font-size:9.5pt}.card h4{font-size:13pt}.type{margin:0;font-size:9pt;color:#7d7461}
.card p{margin:1.2mm 0}.lbl{font-weight:700;margin-top:2mm!important}.card ul,.card ol{margin:1mm 0;padding-left:5mm}.card li{margin:.5mm 0}
.fala{background:#fbf7ef;border-radius:1.5mm;padding:1.5mm 3mm;font-style:italic}.fala span{display:block;font:700 7.5pt Figtree;font-style:normal;letter-spacing:.15em;text-transform:uppercase;color:#9c7428}
.cta{border-top:1px dashed #e6dcc6;padding-top:1.5mm}.dep{color:#8a3b2e;font-size:9.5pt}.warn{background:#fff3d6;border-radius:1.5mm;padding:1.5mm 3mm;font-size:9.5pt}
table{width:100%;border-collapse:collapse;font-size:9.5pt}td,th{border-bottom:1px solid #e6dcc6;padding:1.8mm 1.5mm;text-align:left;vertical-align:top}th{color:#7d7461;font-size:8.5pt}
.chk{display:inline-block;width:3.5mm;height:3.5mm;border:1px solid #9c7428;border-radius:.7mm;margin-right:1.5mm;vertical-align:-.5mm}
</style></head><body>
<div class="cover"><img src="${LOGO}" alt="Donna Cerimonial &amp; Eventos" style="width:105mm;height:auto">
<h1>Planejamento de Instagram</h1><p>De 15 de dezembro de 2026 a 12 de janeiro de 2027</p><p>Documento para a sua aprovação</p><svg viewBox="0 0 300 60" style="width:80mm;height:auto;margin-top:12mm"><defs><linearGradient id="gdb" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="112"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".45" stop-color="#d4af5a"/><stop offset="1" stop-color="#9c7428"/></linearGradient></defs><text x="150" y="44" text-anchor="middle" font-family="Great Vibes, cursive" font-size="44" fill="url(#gdb)">Vem pro Donna</text></svg></div>

<section class="nb"><p class="kick">Resumo em 1 minuto</p><h2>O que vamos fazer neste mês</h2>
<p>O objetivo do mês é um só: <b>transformar quem vê o Instagram em conversa no WhatsApp</b>, para você conferir a data e mandar orçamento. Seguidor é consequência.</p>
<div class="grid">
<div class="box"><span class="num">9</span><b>Vídeos (Reels)</b><br>5 gravados com a equipe e 4 feitos a partir das coberturas.</div>
<div class="box"><span class="num">9</span><b>Posts e carrosséis</b><br>5 posts principais e 4 carrosséis contando as coberturas.</div>
<div class="box"><span class="num">4</span><b>Coberturas ao vivo</b><br>Aos sábados, em eventos reais, com stories durante a festa.</div>
<div class="box"><span class="num">30</span><b>Dias de stories</b><br>Stories todos os dias, com uma sequência para cada dia da semana.</div></div>
<h3>A mensagem do mês</h3>
<div class="box"><p style="margin:0"><b>No Donna é tudo em um lugar só:</b> você vive o dia e a equipe resolve o resto. Todo vídeo e todo post termina com o bordão <b>"Vem pro Donna"</b>, depois da chamada da peça (comentar DATA, chamar no WhatsApp, salvar).</p></div>
<h3>Como funciona a sua aprovação</h3>
<ol><li><b>Agora:</b> você aprova este planejamento (ou pede ajustes peça por peça).</li><li><b>Antes de cada vídeo ir ao ar:</b> você recebe o vídeo editado com a legenda e aprova.</li><li><b>Antes de cada post:</b> você recebe a arte e a legenda e aprova.</li><li><b>Nada é publicado sem a sua aprovação,</b> e nada vai ao ar com preço, data livre, pacote ou depoimento que você não confirmou.</li></ol>
<h3>Como ler este documento</h3>
<p>Cada peça tem um código. É por ele que você pode responder: "Aprovo o R1", "No P4, muda tal coisa".</p>
<div class="leg"><span><i class="ch t-v">R</i> Vídeo (Reel) gravado com a equipe</span><span><i class="ch t-v">RC</i> Vídeo da cobertura</span><span><i class="ch t-p">P</i> Post ou carrossel principal</span><span><i class="ch t-c">CC</i> Carrossel da cobertura</span><span><i class="ch t-e">C</i> Cobertura ao vivo</span></div>
</section>

<section><p class="kick">Visão geral</p><h2>O mês num olhar</h2><p>Os horários: Reels e carrosséis às 19h, Reels de cobertura aos domingos às 18h, o post "Sua data está livre?" ao meio-dia.</p>${cal}
<div class="box"><b>Datas especiais para você olhar:</b> o R3 cai em 24/12 (véspera de Natal) e o P3 em 31/12 (véspera de Ano Novo). As coberturas 2 e 3 estão nos sábados 26/12 e 02/01. Se não houver evento nessas datas, ou se você preferir não postar nas vésperas, a gente move a peça para o dia mais próximo.</div></section>

${weeks.map((w,i)=>`<section class="week"><p class="kick">Semana ${i+1}</p><h2>${WT[i]}</h2>${w.map(card).join('')}</section>`).join('')}

<section><p class="kick">Stories</p><h2>Stories todos os dias</h2>
<p>De 5 a 9 stories por dia comum e de 10 a 16 em dia de cobertura. Todo dia tem rosto, bastidor ou emoção, e cada sequência tem um convite só no final.</p>
<table><tr><th>Dia</th><th>O que entra nos stories</th></tr>
<tr><td><b>Segunda</b></td><td>Bastidor e planejamento da semana, com enquete "Casamento ou 15 anos?".</td></tr>
<tr><td><b>Terça</b></td><td>Dica rápida com quiz de certo ou errado.</td></tr>
<tr><td><b>Quarta</b></td><td>Caixinha de dúvidas e respostas; divulga o post do feed.</td></tr>
<tr><td><b>Quinta</b></td><td>Prova social autorizada e bastidor da equipe.</td></tr>
<tr><td><b>Sexta</b></td><td>Sequência de venda: problema, bastidor, prova e convite para DATA ou WhatsApp.</td></tr>
<tr><td><b>Sábado</b></td><td>Cobertura ao vivo. Sem evento, bastidor de preparação ou melhores momentos autorizados.</td></tr>
<tr><td><b>Domingo</b></td><td>Recap emocional da cobertura, pergunta para a semana e convite leve.</td></tr></table>
<div class="box"><b>Em dia de post no feed,</b> ele é divulgado nos stories em até 1 hora, com uma pergunta ou enquete. <b>Quem responde enquete ou caixinha recebe mensagem no mesmo dia.</b> O roteiro de cada um dos 30 dias está pronto no sistema e eu te mando os da semana antes de começar.</div>
<h3>Destaques que vamos montar</h3><p>Comece aqui · Casamentos · 15 anos · Bastidores · Depoimentos (só reais e autorizados) · Dúvidas · Agenda.</p>
<h3>Como vamos medir</h3><p>Não prometemos número de seguidores nem viralizar. Toda semana eu te mando: <b>quantas conversas começaram no direct</b>, quantas foram para o WhatsApp, quantos orçamentos saíram (você confirma) e quais posts geraram essas conversas.</p></section>

<section><p class="kick">O que preciso de você</p><h2>Confirmações antes de postar</h2>
<p>Algumas peças dependem de informação que só você tem. Sem a resposta, a peça espera ou sai sem aquela parte. Você pode me responder por número.</p>
<table><tr><th></th><th>nº</th><th>O que preciso saber</th><th>Peças</th></tr>
${CONFLIST.map(([n,t])=>`<tr><td><span class="chk"></span></td><td><b>${n}</b></td><td>${esc(t)}</td><td>${usa(n).join(', ')||'Perfil e atendimento'}</td></tr>`).join('')}</table></section>

<section class="nb"><p class="kick">Aprovação</p><h2>Como me responder</h2>
<div class="box"><p style="margin:0">Pode ser por WhatsApp mesmo, do jeito mais fácil para você:</p><ul><li><b>"Aprovo tudo"</b>: começamos na hora.</li><li><b>"Aprovo, menos o R4"</b>: a gente troca ou ajusta só essa peça.</li><li><b>"No P3, muda tal coisa"</b>: ajusto e te mando de novo.</li></ul><p style="margin:0">E junto, as respostas das confirmações (pode ser aos poucos, começando pelas nº 1, 2 e 3, que liberam a primeira semana).</p></div>
<div style="text-align:center;margin-top:12mm">${ORN.replace('class="orn"','class="orn" style="color:#9c7428"')}<div style="font:400 30pt 'Great Vibes',cursive;color:#9c7428">Vem pro Donna</div></div></section>
</body></html>`;
const out=ROOT+'/aprovacao';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/planejamento-para-aprovacao.html',html);
(async()=>{const{chromium}=require('playwright');const b=await chromium.launch();const pg=await b.newPage();
  await pg.goto('file://'+out+'/planejamento-para-aprovacao.html',{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
  await pg.pdf({path:out+'/Donna-planejamento-instagram-para-aprovacao.pdf',printBackground:true,preferCSSPageSize:true});
  await pg.setViewportSize({width:794,height:1123});
  await b.close();console.log('ok')})();
