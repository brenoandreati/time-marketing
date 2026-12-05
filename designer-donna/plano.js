/* Aba Planejamento do Designer Donna.
   Conteúdo: plano de dezembro de 2026 da Donna Cerimonial & Eventos (fonte: clientes/donna-cerimonial/contexto.md).
   Regra: o que não foi confirmado aparece como [CONFIRMAR COM A DONNA]. */
(function(){
const ROTEIROS = {"carrossel-1-orcamento": "CAPA: Quanto custa uma festa? A resposta honesta.\nMODELO: capa-texto\nVARIANTE: 2\nDESTAQUE: honesta\n\nCARD 1: Depende. E dá pra saber exatamente do quê.\nMODELO: texto\nVARIANTE: 3\nDESTAQUE: Depende.\n\nCARD 2:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 1\nTITULO: Número de convidados\nDESTAQUE: convidados\nTEXTO: É o que mais mexe no valor: muda cardápio, mesas e equipe.\n\nCARD 3:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 2\nTITULO: A data\nDESTAQUE: data\nTEXTO: Dia da semana e época do ano mudam a procura, e isso pode mudar o valor.\n\nCARD 4:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 3\nTITULO: Cardápio e bebidas\nDESTAQUE: Cardápio\nTEXTO: Tipo de serviço e o que vai ser servido pesam muito.\n\nCARD 5:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 4\nTITULO: Decoração\nDESTAQUE: Decoração\nTEXTO: Quanto mais personalizada, mais detalhe entra na conta.\n\nCARD 6:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 5\nTITULO: O que já vem incluso\nDESTAQUE: incluso\nTEXTO: Comparar só o preço final engana. Pergunta sempre o que está dentro de cada proposta.\n\nCARD 7:\nMODELO: cta\nTITULO: Quer saber quanto fica a sua?\nDESTAQUE: a sua?\nTEXTO: Manda no WhatsApp: tipo de evento, data e número de convidados.\nFECHO: Link na bio", "carrossel-2-mae-da-debutante": "CAPA: Mãe de debutante: antes de fechar o espaço, pergunte isso.\nMODELO: capa-texto\nVARIANTE: 2\nDESTAQUE: isso\n\nCARD 1:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 1\nTITULO: O que está incluso e o que é cobrado à parte?\nDESTAQUE: incluso\n\nCARD 2:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 2\nTITULO: Quem cuida do cronograma no dia e resolve os imprevistos?\nDESTAQUE: cronograma\n\nCARD 3:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 3\nTITULO: Quantos convidados cabem com conforto?\nDESTAQUE: com conforto?\n\nCARD 4:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 4\nTITULO: Posso visitar e ver o salão montado?\nDESTAQUE: salão montado?\n\nCARD 5:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 5\nTITULO: Como funcionam o contrato e o pagamento?\nDESTAQUE: contrato\n\nCARD 6:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 6\nTITULO: A que horas a equipe chega pra montar?\nDESTAQUE: chega pra montar?\n\nCARD 7:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 7\nTITULO: Onde minha filha se arruma e tira as fotos antes da entrada?\nDESTAQUE: se arruma\n\nCARD 8:\nMODELO: cta\nTITULO: Pode fazer todas essas perguntas pra gente.\nDESTAQUE: todas essas perguntas\nTEXTO: Chama no WhatsApp.\nFECHO: Link na bio", "carrossel-3-checklist-debutante": "CAPA: Checklist dos 15 anos: o que decidir em cada fase.\nMODELO: capa-texto\nVARIANTE: 2\nDESTAQUE: cada fase.\n\nCARD 1:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 1\nTITULO: 12 meses antes ou mais\nDESTAQUE: 12 meses\nTEXTO: Data, espaço e cerimonial.\n\nCARD 2:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 2\nTITULO: 8 a 10 meses antes\nDESTAQUE: 8 a 10 meses\nTEXTO: Tema, vestido, foto e vídeo.\n\nCARD 3:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 3\nTITULO: 6 meses antes\nDESTAQUE: 6 meses\nTEXTO: Lista de convidados e escolha da valsa.\n\nCARD 4:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 4\nTITULO: 3 meses antes\nDESTAQUE: 3 meses\nTEXTO: Convites e ensaios da valsa.\n\nCARD 5:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 5\nTITULO: 1 mês antes\nDESTAQUE: 1 mês\nTEXTO: Confirmação de presença e prova final do vestido.\n\nCARD 6:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 6\nTITULO: 1 semana antes\nDESTAQUE: 1 semana\nTEXTO: Cronograma do dia fechado com o cerimonial.\n\nCARD 7:\nMODELO: cta\nTITULO: Começando pela fase 1?\nDESTAQUE: fase 1?\nTEXTO: Chama no WhatsApp. Salva e envia pra sua mãe.\nFECHO: Link na bio", "carrossel-4-mesmo-salao": "CAPA: O mesmo salão. 3 festas que nem parecem o mesmo lugar.\nMODELO: capa\nDESTAQUE: 3 festas\n\nCARD 1:\nMODELO: foto\nVARIANTE: 3\nTITULO: Festa 1: casamento\nDESTAQUE: casamento\n\nCARD 2:\nMODELO: foto\nVARIANTE: 3\nTITULO: Casamento: o detalhe\nDESTAQUE: o detalhe\n\nCARD 3:\nMODELO: foto\nVARIANTE: 3\nTITULO: Festa 2: 15 anos\nDESTAQUE: 15 anos\n\nCARD 4:\nMODELO: foto\nVARIANTE: 3\nTITULO: 15 anos: o detalhe\nDESTAQUE: o detalhe\n\nCARD 5:\nMODELO: foto\nVARIANTE: 3\nTITULO: Festa 3: temática\nDESTAQUE: temática\n\nCARD 6:\nMODELO: cta\nTITULO: Qual seria a sua?\nDESTAQUE: a sua?\nTEXTO: Comenta 1, 2 ou 3. E chama no WhatsApp pra criar a quarta.\nFECHO: Link na bio", "carrossel-5-noivou": "CAPA: Noivou nesse fim de ano? Faz isso nessa ordem.\nMODELO: capa-texto\nVARIANTE: 2\nDESTAQUE: nessa ordem.\n\nCARD 1:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 1\nTITULO: Estilo e teto de investimento\nDESTAQUE: teto\nTEXTO: Definam juntos o estilo da festa e um teto de investimento.\n\nCARD 2:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 2\nTITULO: Lista inicial de convidados\nDESTAQUE: convidados\nTEXTO: Ela define o espaço e o orçamento.\n\nCARD 3:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 3\nTITULO: 2 ou 3 meses possíveis\nDESTAQUE: 2 ou 3 meses\nTEXTO: Escolham opções de mês, não uma data só.\n\nCARD 4:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 4\nTITULO: Visitem os espaços\nDESTAQUE: Visitem\nTEXTO: Espaço e data travam todo o resto.\n\nCARD 5:\nMODELO: texto\nVARIANTE: 3\nNUMERO: 5\nTITULO: Espaço e cerimonial primeiro\nDESTAQUE: primeiro\nTEXTO: Depois foto, vídeo e vestido.\n\nCARD 6: Fechar fornecedor antes da data pode obrigar a remarcar tudo.\nMODELO: texto\nVARIANTE: 3\nDESTAQUE: remarcar tudo.\n\nCARD 7:\nMODELO: cta\nTITULO: O passo 4 começa aqui\nDESTAQUE: passo 4\nTEXTO: Agenda sua visita no WhatsApp. Envia pro seu noivo.\nFECHO: Link na bio"};
const LSP = 'designer-donna-plano:v1';
const WA = 'https://wa.me/5527997880077';

const P = {
  mes: 'Dezembro de 2026',
  objetivo: 'O perfil tem vitrine; falta levar a pessoa da admiração até o WhatsApp. Cada post tem papel no funil e o conjunto responde 3 perguntas: "como é lá?", "quanto vai custar?", "dá pra confiar?".',
  estrategia: [
    ['Falar com duas pessoas', 'Quem sonha (noiva ou debutante) e quem decide e paga junto (mãe e família). 3 dos 10 posts são feitos para a mãe, com convite para enviar o post.'],
    ['Reels para ser descoberto, carrossel para ser salvo', 'Reels buscam alcance: gancho nos 2 primeiros segundos e texto na tela desde o primeiro frame. Carrosséis são conteúdo de consulta: checklist, perguntas, cronograma.'],
    ['Responder a objeção antes do WhatsApp', '"Quanto custa?" vira carrossel sobre o que pesa no orçamento. O lead chega qualificado.'],
    ['Palavra-chave nos comentários', 'CHECKLIST, VISITA, NOIVEI, VALSA, AGENDA: engajamento e lista de interessados para chamar no Direct.'],
    ['Aproveitar o fim de ano', 'Muitos pedidos de casamento acontecem entre Natal e Ano-Novo, e o início do ano é quando a noiva começa a pesquisar espaço. Dezembro foca em confiança e processo.']
  ],
  pilares: [
    ['Sonhos reais (portfólio)', 35, 'Mostrar resultado e emocionar'],
    ['Bastidor e transformação', 25, 'Mostrar o trabalho e gerar confiança'],
    ['Guia da noiva e da debutante', 20, 'Virar referência, atrair quem está pesquisando'],
    ['Prova social e agenda', 20, 'Converter, levar ao WhatsApp']
  ],
  base: [
    ['Média de curtidas por post', '58,5'], ['Média de comentários por post', '2,0'],
    ['Reels: curtidas / comentários', '71,4 / 3,3'], ['Foto única: curtidas / comentários', '45,4 / 0,9'],
    ['Seguidores (04/12)', '16.905'], ['Último post próprio', '27/11/2026']
  ],
  regras: [
    'Nada de travessão nos textos: usar dois-pontos, vírgula ou ponto.',
    'Legenda: gancho (1 linha) + o que a Donna resolveu (2 linhas) + CTA para o WhatsApp com "link na bio".',
    '"Sonho" no máximo 1 vez por legenda.',
    'Máximo de 5 hashtags por post.',
    'Crédito do parceiro no fim da legenda, depois do CTA.',
    'Nome de cliente, debutante ou família só com autorização. Menor de idade: autorização do responsável.',
    'Nenhuma data, preço, vaga ou link sem confirmação por escrito da Donna.',
    'Nada é publicado ou agendado sem aprovação.',
    'Escopo: 10 posts de feed por mês (5 vídeos + 5 estáticos). Coberturas viram Stories e banco de imagens, não posts extras.'
  ],
  producao: [
    ['2026-12-04', '2026-12-07', 'Alinhamento com a Donna', 'Aprovação, autorizações, evento de 12 e 13/12, fotos do acervo'],
    ['2026-12-08', null, 'Dia A de gravação (sem evento)', 'Vídeos 1 e 2 + fotos dos carrosséis 1, 2, 3 e 5'],
    ['2026-12-09', '2026-12-10', 'Edição', 'Vídeos 1 e 2, arte dos carrosséis 1 e 2, legendas aprovadas'],
    ['2026-12-12', '2026-12-13', 'Cobertura 1 / Dia B (evento real)', 'Vídeos 3, 4 e 5 [CONFIRMAR evento]'],
    ['2026-12-14', '2026-12-16', 'Edição', 'Vídeos 3, 4 e 5 e arte dos carrosséis 3, 4 e 5']
  ],
  pausa: ['2026-12-24', '2026-12-26', 'Sem feed. Só Stories de boas festas, se a Donna quiser.'],
  planoB: 'Sem evento em 12 e 13/12: os vídeos 3 e 5 dependem de evento real e vão para logo após o próximo evento confirmado. O vídeo 4 pode usar acervo de parceiro. Os carrosséis mantêm as datas.',
  posts: [
    { n:1, data:'2026-12-11', hora:'19h', tipo:'reels', dur:'60s', titulo:'O caminho que você faz no seu dia', pilar:'Bastidor e transformação', origem:'Dia A', funil:'Alcance + "como é lá?"', kw:'VISITA',
      stories:'Repost + enquete "Já conhece o Donna por dentro?"',
      formato:'POV em primeira pessoa, gimbal na altura dos olhos, fazendo o caminho da noiva ou debutante. Narração em off da Donna (opcional) ou só texto + música.',
      cols:['Tempo','Cena','Narração (off, opcional)','Texto na tela'],
      roteiro:[
        ['0 a 2s','Mão abrindo a porta de entrada','"Imagina o seu dia aqui."','POV: hoje é o seu dia no Donna'],
        ['2 a 10s','Entrada, câmera avançando devagar','"Você chega e a equipe já está te esperando."','Você chega...'],
        ['10 a 20s','[CONFIRMAR: espaço de preparação, se existir; se não, corredor ou recepção]','"Aqui você respira antes da entrada."','Aqui você respira'],
        ['20 a 32s','Porta do salão abrindo, salão pronto e iluminado','"E aí a porta abre."','E a porta abre...'],
        ['32 a 42s','Caminho até a pista, giro de 360° no centro','"Esse é o caminho da sua entrada. E aqui, a sua valsa."','O caminho da sua entrada'],
        ['42 a 50s','Mesa do bolo, aproximação lenta','"Aqui fica a foto que vai pra parede da sua casa."','A foto que vai pra parede'],
        ['50 a 60s','Câmera recua até mostrar o salão inteiro','"Quer fazer esse caminho? Agenda sua visita."','Agende sua visita • link na bio']
      ],
      legenda:'Imagina o seu dia aqui. 🤍\nDa porta de entrada até a mesa do bolo: esse é o caminho que você faz no Donna, com a equipe cuidando de tudo pra você só viver.\nQuer fazer esse caminho ao vivo? Comenta VISITA ou chama no WhatsApp (link na bio).',
      tags:'#casamentoes #15anos #espacodeeventos #cerimonial #vilavelha',
      notas:'Candidato a post fixado (com aprovação da Donna).' },
    { n:2, data:'2026-12-13', hora:'10h', tipo:'carrossel', slides:8, titulo:'O que realmente pesa no orçamento', pilar:'Guia', origem:'Dia A + acervo', funil:'Responder "quanto custa?" sem expor preço e qualificar o lead', kw:null, rot:'carrossel-1-orcamento',
      stories:'Caixinha "Qual sua maior dúvida sobre orçamento?"',
      slidesTxt:['Capa (salão pronto): "Quanto custa uma festa? A resposta honesta."','"Depende. E dá pra saber exatamente do quê."','Número de convidados. É o que mais mexe no valor: muda cardápio, mesas e equipe.','Data. Dia da semana e época do ano mudam a procura, e isso pode mudar o valor. [CONFIRMAR COM A DONNA: condição diferente por dia ou mês]','Cardápio e bebidas. Tipo de serviço e o que vai ser servido pesam muito.','Decoração. Quanto mais personalizada, mais detalhe entra na conta.','O que já vem incluso. Comparar só o preço final engana. Pergunta sempre o que está dentro de cada proposta.','CTA: "Quer saber quanto fica a sua? Manda no WhatsApp: tipo de evento, data e número de convidados. Link na bio."'],
      legenda:'"Quanto custa?" é a pergunta que mais chega pra gente, e a resposta honesta é: depende. 👇\nArrasta pro lado e vê os 5 pontos que realmente mexem no valor de uma festa. No Donna, o orçamento é montado em cima do seu evento, não de uma tabela genérica.\nQuer o seu? Chama no WhatsApp (link na bio) com o tipo de evento, a data e o número de convidados.',
      tags:'#orcamentocasamento #casamentoes #15anos #cerimonial #vilavelha',
      notas:'Capa definitiva com foto do salão pronto, tirada no Dia A.' },
    { n:3, data:'2026-12-14', hora:'19h', tipo:'reels', dur:'60s', titulo:'As 5 perguntas que mais chegam no WhatsApp', pilar:'Prova social e agenda', origem:'Dia A (talking head da Donna)', funil:'Confiança + tirar objeções', kw:null,
      stories:'Responder 2 perguntas da caixinha',
      formato:'Talking head da Donna: tripé, lapela e luz. Fala corrida, cortes na edição. Pode virar a série fixa "Donna responde". [CONFIRMAR: se são as 5 perguntas mais frequentes e as respostas marcadas]',
      cols:['Tempo','Fala','Texto na tela'],
      roteiro:[
        ['0 a 4s','"Essas são as 5 perguntas que mais chegam no nosso WhatsApp. Vou responder todas agora."','As 5 perguntas que mais recebo'],
        ['4 a 14s','"Um: vocês fazem só casamento? Não. Casamento e 15 anos são o nosso forte, [CONFIRMAR outros tipos de evento]."','1. Só casamento?'],
        ['14 a 23s','"Dois: posso visitar antes de fechar? Pode e deve. A visita é agendada pelo WhatsApp."','2. Posso visitar?'],
        ['23 a 35s','"Três: quanto custa? Depende de convidados, data, cardápio e decoração. Por isso o orçamento é feito pra sua festa."','3. Quanto custa?'],
        ['35 a 45s','"Quatro: o que está incluso? [CONFIRMAR COM A DONNA: resposta curta]"','4. O que está incluso?'],
        ['45 a 54s','"Cinco: minha data está livre? Só consigo responder olhando a agenda na hora. Então manda a data no WhatsApp."','5. Minha data está livre?'],
        ['54 a 60s','"Ficou alguma dúvida? Deixa aqui nos comentários que eu respondo no próximo vídeo."','Deixa sua pergunta 👇']
      ],
      legenda:'As 5 perguntas que mais chegam no nosso WhatsApp, respondidas. 💬\nCasamento ou 15 anos, visita, orçamento, o que está incluso e data livre. Se ainda ficou dúvida, deixa aqui embaixo que a Donna responde no próximo vídeo.\nPra conferir sua data, chama no WhatsApp (link na bio).',
      tags:'#cerimonial #casamentoes #15anos #duvidasdenoiva #vilavelha',
      notas:'O perfil já mostra valor num post fixado. Confirmar com a Donna se a resposta 3 pode citar um valor de referência.' },
    { n:4, data:'2026-12-16', hora:'19h', tipo:'carrossel', slides:9, titulo:'Mãe da debutante: 7 perguntas antes de fechar o espaço', pilar:'Guia', origem:'Dia A + acervo', funil:'Falar com quem decide e paga, gerar compartilhamento', kw:null, rot:'carrossel-2-mae-da-debutante',
      stories:'Enquete "Quem decide a festa na sua casa?"',
      slidesTxt:['Capa (mãe e filha numa festa, com autorização): "Mãe de debutante: antes de fechar o espaço, pergunte isso."','"O que está incluso e o que é cobrado à parte?"','"Quem cuida do cronograma no dia e resolve os imprevistos?"','"Quantos convidados cabem com conforto?"','"Posso visitar e ver o salão montado?"','"Como funcionam o contrato e o pagamento?"','"A que horas a equipe chega pra montar?"','"Onde minha filha se arruma e tira as fotos antes da entrada?"','CTA: "Pode fazer todas essas perguntas pra gente: chama no WhatsApp, link na bio."'],
      legenda:'Mãe de debutante, salva esse post antes de visitar qualquer espaço. 📌\nSão 7 perguntas que evitam surpresa no meio do caminho. No Donna, a gente responde todas antes de qualquer contrato, com calma e na visita.\nConhece uma mãe que está planejando os 15 anos da filha? Envia pra ela. E se for você, chama no WhatsApp (link na bio).',
      tags:'#maededebutante #15anos #debutante #festade15anos #vilavelha',
      notas:'Capa com foto de mãe e filha exige autorização da família.' },
    { n:5, data:'2026-12-18', hora:'19h', tipo:'reels', dur:'45s', titulo:'O que acontece antes do primeiro convidado chegar', pilar:'Bastidor e transformação', origem:'Cobertura 1 (evento real)', funil:'Mostrar o trabalho que ninguém vê', kw:null, depende:true,
      stories:'Bastidores extras da cobertura',
      formato:'Lista numerada sobre timelapse, sem fala, música em alta.',
      cols:['Tempo','Cena','Texto na tela'],
      roteiro:[
        ['0 a 3s','Salão vazio, ângulo aberto','Você nunca viu essa parte da sua festa'],
        ['3 a 10s','Timelapse: mesas sendo posicionadas','1. Cada mesa no lugar planejado'],
        ['10 a 17s','Mãos arrumando toalhas e louça','2. Detalhe por detalhe'],
        ['17 a 24s','Flores e arranjos chegando','3. As flores'],
        ['24 a 31s','Luz testada, som ligado','4. Luz e som testados'],
        ['31 a 38s','Equipe revisando o salão (cronograma na mão)','5. Revisão final'],
        ['38 a 45s','Salão pronto, luzes acendendo, primeiro convidado entrando','E aí a festa começa • link na bio']
      ],
      legenda:'Você nunca viu essa parte da sua festa. 👀\nAntes do primeiro convidado chegar, a equipe do Donna já posicionou cada mesa, montou cada detalhe e testou luz e som. Você só chega e vive.\nQuer essa equipe cuidando do seu dia? Chama no WhatsApp (link na bio).\n📸 @[fotógrafo ou videomaker do evento]',
      tags:'#bastidores #montagemdeevento #cerimonial #casamentoes #vilavelha',
      notas:'Se o videomaker do evento for @eualexbruno: collab e troca de takes.' },
    { n:6, data:'2026-12-20', hora:'10h', tipo:'carrossel', slides:8, titulo:'Checklist da debutante, fase por fase', pilar:'Guia', origem:'Dia A + acervo', funil:'Conteúdo para salvar, atrai quem está no começo', kw:'CHECKLIST', rot:'carrossel-3-checklist-debutante',
      stories:'Repost com "salva pra não perder"',
      slidesTxt:['Capa: "Checklist dos 15 anos: o que decidir em cada fase."','12 meses antes ou mais: data, espaço e cerimonial.','8 a 10 meses: tema, vestido, foto e vídeo.','6 meses: lista de convidados e escolha da valsa.','3 meses: convites e ensaios da valsa.','1 mês: confirmação de presença e prova final do vestido.','1 semana: cronograma do dia fechado com o cerimonial.','CTA: "Começando pela fase 1? Chama no WhatsApp, link na bio. Salva e envia pra sua mãe 💌"'],
      legenda:'Salva esse checklist: é o caminho dos 15 anos, fase por fase. ✅\nA primeira fase é a que trava todo o resto: data, espaço e cerimonial. É aí que o Donna entra, cuidando do planejamento até o último convidado ir embora.\nComenta CHECKLIST que a gente te chama no direct, ou chama direto no WhatsApp (link na bio).',
      tags:'#checklist15anos #debutante #15anos #festade15anos #cerimonial',
      notas:'Prazos são referência de mercado: [VALIDAR COM A DONNA]. Convidar @babidanca para collab nos slides da valsa, se ela topar.' },
    { n:7, data:'2026-12-21', hora:'19h', tipo:'reels', dur:'30s', titulo:'A reação de quem ama', pilar:'Sonhos reais', origem:'Acervo de parceiro (prioridade) ou Cobertura 1', funil:'Emoção e compartilhamento', kw:null, depende:true,
      stories:'Enquete "Você chorou junto?"',
      formato:'Mostra o rosto de quem assiste (mãe ou pai), não a debutante. Câmera lenta a 60fps.',
      cols:['Tempo','Cena','Texto na tela'],
      roteiro:[
        ['0 a 2s','Close no rosto da mãe, emocionada','Olha a cara da mãe quando a filha entra 🥹'],
        ['2 a 12s','Corte: a filha entrando no salão','(sem texto)'],
        ['12 a 22s','Volta para a mãe, depois as duas juntas (abraço ou valsa)','(sem texto)'],
        ['22 a 30s','Abraço final, câmera lenta','Esse momento pode ser de vocês • link na bio']
      ],
      legenda:'Olha a cara da mãe quando a filha entra. 🥹\nTem momento que nenhuma foto posada consegue repetir. No Donna, o cronograma é pensado pra que a família esteja no lugar certo na hora certa.\nMarca a sua mãe aqui. E se o momento de vocês está chegando, chama no WhatsApp (link na bio).\n🎥 @[parceiro]',
      tags:'#15anos #debutante #maeefilha #festade15anos #vilavelha',
      notas:'Acervo: procurar em @bmunizphotoo (15 anos da Lara, 422 curtidas) e @eualexbruno. Collab com autorização do parceiro e da família.' },
    { n:8, data:'2026-12-23', hora:'19h', tipo:'carrossel', slides:7, titulo:'O mesmo salão, 3 festas diferentes', pilar:'Bastidor e transformação', origem:'Acervo de fotógrafos parceiros', funil:'Provar versatilidade e gerar comentário com quiz', kw:'1, 2 ou 3', rot:'carrossel-4-mesmo-salao',
      stories:'Quiz "Qual dessas é a sua cara?"',
      slidesTxt:['Capa: "O mesmo salão. 3 festas que nem parecem o mesmo lugar."','Festa 1, casamento: vista aberta.','Festa 1: detalhe.','Festa 2, 15 anos: vista aberta.','Festa 2: detalhe.','Festa 3, temático (ex.: Baile dos Anos 80 que já aconteceu no espaço): vista aberta.','CTA: "Qual seria a sua? Comenta 1, 2 ou 3. E chama no WhatsApp pra criar a quarta 😉"'],
      legenda:'Mesmo salão, 3 festas que nem parecem o mesmo lugar. 🤯\nCasamento, 15 anos e festa temática: no Donna, a decoração é montada pra cada evento ter a cara de quem está celebrando.\nQual seria a sua? Comenta 1, 2 ou 3. E se quiser criar a sua, chama no WhatsApp (link na bio).\n📸 [créditos dos fotógrafos de cada evento]',
      tags:'#decoracaodefesta #espacodeeventos #casamentoes #15anos #vilavelha',
      notas:'Só acervo, fotos de 3 eventos em ângulo parecido. [CONFIRMAR COM A DONNA: quais eventos e autorização]. Fotos de @bmunizphotoo e @leandrosilvaphotograph, com crédito. No estúdio, suba as fotos na aba Fotos.' },
    { n:9, data:'2026-12-27', hora:'10h', tipo:'reels', dur:'30s', titulo:'Mãe e filha contam como foi', pilar:'Prova social e agenda', origem:'Cobertura 1 (fim da festa) ou visita depois', funil:'Prova social', kw:null, depende:true,
      stories:'Repost + caixinha "O que quer saber antes de visitar?"',
      formato:'Talking head (depoimento). Respostas reais, nada decorado. [CONFIRMAR: qual família topa gravar]. Perguntas: 1) "Qual foi o momento que mais marcou a noite?" 2) "Teve alguma coisa que vocês nem precisaram se preocupar?" 3) "O que vocês diriam pra uma mãe e uma filha que estão começando a planejar?"',
      cols:['Tempo','Cena','Texto na tela'],
      roteiro:[
        ['0 a 4s','Frase mais forte das respostas, cortada pra abrir','A frase, em destaque'],
        ['4 a 14s','Resposta 1','Legenda da fala'],
        ['14 a 22s','Resposta 2','Legenda da fala'],
        ['22 a 30s','Resposta 3 + logo do Donna','Quer viver isso? Link na bio']
      ],
      legenda:'"[A frase mais forte da resposta real]" 🤍\n[Nome da mãe e da filha, se autorizado] contaram como foi a noite delas no Donna, e o que elas nem precisaram se preocupar.\nPlanejando a festa de vocês? Chama no WhatsApp (link na bio) e agenda uma visita em família.',
      tags:'#depoimento #15anos #maeefilha #cerimonial #vilavelha',
      notas:'Só com autorização por escrito. Debutante menor: autorização do responsável.' },
    { n:10, data:'2026-12-28', hora:'19h', tipo:'carrossel', slides:8, titulo:'Noivou agora? Os 5 primeiros passos', pilar:'Guia', origem:'Dia A + acervo', funil:'Pegar quem noivou no fim de ano, no momento em que começa a pesquisar', kw:'NOIVEI', rot:'carrossel-5-noivou',
      stories:'Repost + "Noivou nesse fim de ano? Responde aqui"',
      slidesTxt:['Capa: "Noivou nesse fim de ano? Faz isso nessa ordem."','Passo 1: definam juntos o estilo da festa e um teto de investimento.','Passo 2: façam uma lista inicial de convidados. Ela define o espaço e o orçamento.','Passo 3: escolham 2 ou 3 meses possíveis, não uma data só.','Passo 4: visitem os espaços. Espaço e data travam todo o resto.','Passo 5: fechem espaço e cerimonial primeiro; depois foto, vídeo e vestido.','"Fechar fornecedor antes da data pode obrigar a remarcar tudo."','CTA: "O passo 4 começa aqui: agenda sua visita no WhatsApp, link na bio. Envia pro seu noivo 💍"'],
      legenda:'Noivou nesse fim de ano? 💍 Parabéns! Antes de sair pesquisando tudo ao mesmo tempo, salva essa ordem.\nEspaço e data vêm primeiro porque o resto depende deles. No Donna, a visita é o começo: vocês conhecem o salão e saem com as dúvidas respondidas.\nComenta NOIVEI que a gente te chama, ou agenda sua visita direto no WhatsApp (link na bio).',
      tags:'#noivei #noivas #casamentoes #cerimonial #vilavelha',
      notas:'' }
  ],
  diaA: { titulo:'Dia A: ter 08/12, cerca de 2h30 [CONFIRMAR]', itens:[
    ['Vídeo 1, POV (60 min)','Fazer o caminho 2x sem gravar, depois 3 a 4 takes no gimbal; gravar cada ambiente isolado (10s) como reserva.'],
    ['Vídeo 2, talking head (45 min)','Tripé, lapela, luz; Donna lê 1x, grava em fala corrida, 3 takes; se travar, pergunta por pergunta.'],
    ['Fotos dos carrosséis 1, 2, 3 e 5 (30 min)','Salão pronto aberto (capas), mesa do bolo, porta, detalhes; espaço livre no topo para texto.'],
    ['Reserva para Stories (15 min)','Portas abrindo, luzes acendendo, Donna no espaço.']
  ]},
  cob1: { titulo:'Cobertura 1 (Dia B): sáb 12/12 ou dom 13/12 [CONFIRMAR evento e autorização]', itens:[
    ['Início da montagem','Timelapse do vídeo 3 (celular dedicado, tripé, carregador, modo avião, 2 a 4h).'],
    ['Bastidor na mão (30 min em blocos)','Mesas, toalhas, flores, luz e som, equipe revisando cronograma.'],
    ['Entrada','Reação do vídeo 4. Combinar antes com a família, câmera de frente para a mãe ou o pai, não para a porta.'],
    ['Valsa e brinde','Stories e banco de imagens.'],
    ['Depoimento do vídeo 5 (15 min)','Fim da festa, mãe e filha lado a lado, canto decorado, lapela, 3 perguntas.'],
    ['Stories ao vivo','Bastidor e clima, sem convidados não autorizados.']
  ]},
  coberturas:'Coberturas 2 a 4: [CONFIRMAR agenda de eventos de dezembro]. Rendem Stories no dia + banco de imagens para o mês seguinte. Não viram posts de feed extras.',
  equipamento:[
    ['Vídeo 1','Celular, gimbal','Espaço arrumado, vazio, luzes acesas'],
    ['Vídeo 2','Celular, tripé, lapela, luz LED','Salão arrumado ao fundo'],
    ['Vídeo 3','2 celulares (1 fixo), tripé, power bank, gimbal','Salão do vazio ao pronto'],
    ['Vídeo 4','Celular, gimbal, 60fps','Entrada e pista durante a festa'],
    ['Vídeo 5','Celular, tripé, lapela, luz LED','Canto decorado, sem gente atrás']
  ],
  checklistCap:['Baterias e power bank carregados, memória livre','Lentes limpas','Lapela testada com fone','4K vertical 30fps (60fps para câmera lenta)','Autorizações assinadas antes de gravar','Roteiro do vídeo 2 com a Donna antes do Dia A','Timelapse em celular separado, modo avião','Backup no mesmo dia','Lista de takes conferida antes de ir embora'],
  precisaDonna:['Donna cerca de 1h no Dia A para o vídeo 2.','Indicação de uma família (mãe e filha) para o depoimento.','Autorização de imagem por escrito de todos que aparecem (menor: responsável).','Autorização dos parceiros para acervo e aceite de collab.'],
  rotina:[
    ['5 min','DMs: responder todas, priorizar data, orçamento e visita; encaminhar ao WhatsApp'],
    ['5 min','Comentários do post do dia e dos 3 anteriores; DM para quem comentou palavra-chave'],
    ['3 min','Marcações de parceiros e convidados: repostar nos Stories'],
    ['2 min','Conferir se o post saiu (collab + CTA na legenda)'],
    ['3 a 5 min','Planilha: DMs com intenção de compra, encaminhadas ao WhatsApp, dúvidas repetidas (viram pauta)']
  ],
  semanal:'Semanal (30 min): métricas da semana + alinhar com a Donna eventos e datas da semana seguinte.',
  dms:[
    ['Orçamento','Oi, [nome]! Que bom ter você aqui 😊 O orçamento depende do tipo de evento, da data e do número de convidados, então a Donna monta ele direitinho pelo WhatsApp. Me chama aqui: wa.me/5527997880077. Já me conta: é casamento ou 15 anos, e qual data você imagina?'],
    ['Data disponível','Oi, [nome]! A agenda é conferida em tempo real pela Donna, então o caminho mais rápido é pelo WhatsApp: wa.me/5527997880077. Manda lá a data que você quer e o tipo de evento que ela te responde se está livre.'],
    ['O que está incluso','Oi, [nome]! O Donna trabalha com cerimonial completo, pra você ter tudo em um só lugar. O que entra no seu pacote depende do evento e do que você quer, e a Donna te explica tudo certinho pelo WhatsApp: wa.me/5527997880077. [CONFIRMAR lista do que está incluído]'],
    ['Visita ao espaço','Oi, [nome]! Vai ser um prazer te receber 🥰 O Donna fica em Glória, Vila Velha. As visitas são agendadas pelo WhatsApp: wa.me/5527997880077. Manda lá o melhor dia e horário pra você. [CONFIRMAR dias e horários de visita]'],
    ['Elogio','Que alegria ler isso, [nome]! Obrigada por acompanhar o Donna 🤍 Se um dia quiser fazer seu evento com a gente, é só chamar no WhatsApp: wa.me/5527997880077.'],
    ['Parceria','Oi, [nome]! Obrigada pelo contato. Pode mandar sua proposta com portfólio por aqui que eu repasso pra Donna e retornamos assim que ela avaliar.']
  ],
  comentarios:[
    ['"Lindo!"','Obrigada, [nome]! 🤍 Esse foi feito com muito carinho. Imagina o seu aqui?'],
    ['"Quanto custa?"','Oi, [nome]! Depende da data e do tipo de evento, por isso a Donna faz o orçamento personalizado. Te chamei no direct 😉 (+ DM de orçamento)'],
    ['"Tem data em [mês]?"','Oi, [nome]! Te chamei no direct pra conferir com a Donna 📅 (+ DM de data. Nunca confirmar data no comentário.)'],
    ['Marcação de amiga ou noiva','Ela vai amar! 💍 Se for planejar a festa, chama a gente no WhatsApp, link na bio.'],
    ['Pergunta sobre 15 anos','Oi, [nome]! Fazemos sim, 15 anos é uma das nossas especialidades 🤍 Te chamei no direct com mais detalhes. (+ DM do que está incluso)']
  ],
  bio:[
    ['Opção 1 (120 caracteres)','Cerimonial completo em Glória, Vila Velha 💍 Casamento e 15 anos com tudo em um só lugar. Agende sua visita no WhatsApp 👇'],
    ['Opção 2 (113 caracteres, mantém a frase atual)','Não realizamos apenas eventos, realizamos sonhos ✨ Casamento e 15 anos em Glória, Vila Velha. Chama no WhatsApp 👇']
  ],
  pendencias:[
    ['Datas e agenda',['Início do contrato do Plano 2 e se dezembro é o primeiro mês','Dia A de gravação (sugestão: ter 08/12)','Evento de 12 ou 13/12 (Cobertura 1) e agenda de eventos de dezembro (coberturas 2 a 4)','Agenda aberta: ano, meses ou datas divulgáveis']],
    ['Conteúdo e negócio',['Tipos de evento além de casamento e 15 anos (vídeo 2)','O que está incluso no serviço (vídeo 2 e DM de incluso)','Se as 5 perguntas do vídeo 2 são as mais frequentes','Se existe espaço de preparação (vídeo 1)','Condição de valor por dia da semana ou época (carrossel 1)','Prazos do checklist da debutante (carrossel 3)','Dias e horários de visita (DM de visita)','Preço: o perfil já mostra valor num post fixado. Definir se o vídeo 2 e as DMs podem citar valor de referência','Cores oficiais da marca e arquivo do logo em PNG']],
    ['Autorizações de imagem',['Família da Cobertura 1 (montagem, entrada, reação, depoimento)','Debutante menor: autorização do responsável','Clientes dos 3 eventos do carrossel 4 e mãe e filha da capa do carrossel 2','Parceiros (@bmunizphotoo, @eualexbruno, @leandrosilvaphotograph, @babidanca) para acervo e collab']],
    ['Aprovações',['Roteiros, legendas e artes dos 10 posts','Bio (opção 1 ou 2)','Fixar vídeo 1 e post de agenda','Tom das respostas prontas']]
  ],
  metricasPost:['Views','Alcance','Curtidas','Coment.','Salvam.','Compart.','Palavra-chave'],
  metricasSemana:['Visitas ao perfil','Toques no link','DMs com intenção','Conversas WhatsApp (Instagram)','Seguidores'],
  semanas:['07 a 13/12','14 a 20/12','21 a 27/12','28/12 a 03/01'],
  ideias:[
    ['Tour do Donna em 60s (apresentador andando)','Reels 60s','Bastidor','"Você ainda não conhece o Donna por dentro? Vem comigo."'],
    ['Antes e depois: salão vazio e pronto (mesmos ângulos)','Carrossel 6','Bastidor','"O mesmo salão. Algumas horas depois."'],
    ['Valsa (acervo @babidanca ou valsa da debutante com a mãe)','Reels 30s','Sonhos reais','"A valsa que arrepiou todo mundo." (comenta VALSA)'],
    ['Detalhe da decoração','Foto única','Sonhos reais','"É no detalhe que a festa fica com a sua cara."'],
    ['3 erros ao escolher a data (talking head da Donna)','Reels 60s','Guia','"Antes de fechar a data da sua festa, presta atenção nesses 3 erros."'],
    ['Como funciona fechar com o Donna (visita, data, contrato, montagem, festa)','Carrossel 7','Guia','"Do primeiro oi ao grande dia: 5 passos." [CONFIRMAR processo real]'],
    ['Do vazio ao brinde (timelapse + festa + brinde)','Reels 60s','Bastidor','"Esse salão estava vazio hoje de manhã."'],
    ['Casamento real Simone e Marco','Foto única','Sonhos reais','"Simone e Marco viveram esse dia aqui." [CONFIRMAR foto, fotógrafo, momento favorito]'],
    ['Depoimento de noiva, debutante ou mãe','Reels 30s','Prova social','"Perguntamos para a [noiva/mãe] como foi o dia dela."'],
    ['Agenda aberta (só com data confirmada)','Carrossel 3','Prova social','"Abriu a agenda: as datas mais pedidas vão primeiro." (comenta AGENDA)'],
    ['Quem faz o Donna (equipe, 1 pessoa por slide)','Carrossel 5','Prova social','"Por trás de cada festa, tem gente cuidando de tudo."'],
    ['Cronograma de uma festa de 15 anos, hora a hora','Carrossel','Guia','[CONFIRMAR horários reais]']
  ],
  series:['Tour em 60s (1x por mês)','Do vazio ao brinde (1x por evento grande)','A valsa (1x por semana de evento)','Ela conta / depoimento (1x por evento)','Bastidor da montagem (Stories em todo evento)','O detalhe (2x por mês)']
};

const STATUS = ['Planejado','Roteiro pronto','Gravado','Editado','Aprovado pela Donna','Agendado','Postado'];
const DIAS = ['dom','seg','ter','qua','qui','sex','sáb'];

/* ---------- estado salvo neste navegador ---------- */
let ST = {}; try { ST = JSON.parse(localStorage.getItem(LSP) || '{}') || {}; } catch (e) { ST = {}; }
ST.status = ST.status || {}; ST.pend = ST.pend || {}; ST.met = ST.met || {}; ST.cap = ST.cap || {}; ST.notas = ST.notas || '';
const save = () => { try { localStorage.setItem(LSP, JSON.stringify(ST)); } catch (e) {} };

/* ---------- utilidades ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const mark = s => esc(s).replace(/\[(CONFIRMAR|VALIDAR)[^\]]*\]/g, m => '<mark class="pc">' + m + '</mark>').replace(/\n/g, '<br>');
const d0 = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtD = s => { const d = d0(s); return DIAS[d.getDay()] + ' ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
const st = n => ST.status[n] || 'Planejado';
function toastP(msg){ const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
async function copiar(txt){ try { await navigator.clipboard.writeText(txt); toastP('Copiado'); } catch (e) { toastP('Não deu para copiar: selecione o texto e copie à mão'); } }

/* ---------- estilos ---------- */
const css = `
#plano{display:none;max-width:1500px;margin:0 auto;padding:16px max(2vw,14px) 64px;gap:18px}
body[data-mode="plano"] #plano{display:grid}
body[data-mode="plano"] main.app,body[data-mode="plano"] .carousel-pick,body[data-mode="plano"] #saveState,body[data-mode="plano"] #saveNow,body[data-mode="plano"] #dlAll,body[data-mode="plano"] #dlLoose,body[data-mode="plano"] #pip,body[data-mode="plano"] #vstudio{display:none!important}
@media(min-width:1000px){#plano{grid-template-columns:230px minmax(0,1fr);align-items:start}}
.pn-nav{display:flex;flex-wrap:wrap;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:10px;box-shadow:var(--shadow)}
@media(min-width:1000px){.pn-nav{flex-direction:column;position:sticky;top:12px}}
.pn-nav button{border:0;background:transparent;text-align:left;font:600 14px var(--ui);color:var(--muted);padding:10px 12px;border-radius:10px;cursor:pointer;min-height:40px}
.pn-nav button[aria-selected="true"]{background:var(--soft);color:var(--ink)}
.pn-nav .pn-k{display:block;font:500 12px var(--ui);color:var(--muted);margin-top:2px}
.pn-body{min-width:0}
.pn-card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:clamp(16px,2.4vw,28px);box-shadow:var(--shadow);margin-bottom:16px}
.pn-card h2{font:700 clamp(22px,2.6vw,30px)/1.15 var(--serif);margin:0 0 6px;color:var(--ink)}
.pn-card h3{font:700 18px/1.25 var(--serif);margin:18px 0 8px;color:var(--ink)}
.pn-card p,.pn-card li{font:400 15px/1.6 var(--ui);color:var(--ink)}
.pn-sub{font:500 14px/1.5 var(--ui);color:var(--muted);margin:0 0 14px}
.pn-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}
.pn-box{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:14px}
.pn-box b{display:block;font:700 14px var(--ui);margin-bottom:4px;color:var(--ink)}
.pn-box span{font:400 14px/1.5 var(--ui);color:var(--muted)}
.pn-big{font:700 28px var(--serif)!important;color:var(--ink)!important}
.pn-bar{height:10px;border-radius:6px;background:var(--soft2);overflow:hidden;margin-top:8px}.pn-bar i{display:block;height:100%;background:var(--acc)}
table.pn-t{width:100%;border-collapse:collapse;font:400 14px/1.5 var(--ui);color:var(--ink)}
.pn-t th{text-align:left;font:700 12px var(--ui);color:var(--muted);padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.pn-t td{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.pn-t td.nw{white-space:nowrap}
.pn-scroll{overflow-x:auto}
mark.pc{background:var(--acc-soft);color:var(--ink);border-radius:4px;padding:0 4px;font-weight:600}
.pn-chip{display:inline-block;font:700 11px var(--ui);padding:4px 9px;border-radius:999px;background:var(--soft2);color:var(--ink);white-space:nowrap}
.pn-chip.reels{background:var(--ink);color:var(--panel)}.pn-chip.carrossel{background:var(--acc);color:#fff}.pn-chip.dep{background:var(--acc-soft);color:var(--ink)}
.pn-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.pn-cal .pn-h{font:700 12px var(--ui);color:var(--muted);text-align:center;padding:4px 0}
.pn-day{min-height:96px;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:4px}
.pn-day.off{opacity:.35}.pn-day.pausa{background:repeating-linear-gradient(45deg,var(--soft),var(--soft) 6px,var(--soft2) 6px,var(--soft2) 12px)}
.pn-day .pn-dn{font:700 13px var(--ui);color:var(--muted)}
.pn-ev{font:600 11px/1.3 var(--ui);border-radius:8px;padding:4px 6px;cursor:pointer;border:0;text-align:left;width:100%}
.pn-ev.reels{background:var(--ink);color:var(--panel)}.pn-ev.carrossel{background:var(--acc);color:#fff}.pn-ev.prod{background:var(--panel);color:var(--ink);border:1px dashed var(--muted);cursor:default}
.pn-dn em{display:none;font-style:normal}
@media(max-width:700px){.pn-cal{grid-template-columns:minmax(0,1fr)}.pn-cal .pn-h,.pn-day.off,.pn-day.vazio{display:none}.pn-day{min-height:0;display:grid;grid-template-columns:64px minmax(0,1fr);align-items:start}.pn-day>*:not(.pn-dn){grid-column:2}.pn-dn em{display:inline}.pn-ev{font-size:13px;padding:7px 9px}}
.pn-post{border:1px solid var(--line);border-radius:16px;margin-bottom:12px;background:var(--panel);overflow:hidden}
.pn-post>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px 16px}
.pn-post>summary::-webkit-details-marker{display:none}
.pn-num{width:42px;height:42px;border-radius:12px;background:var(--ink);color:var(--panel);display:grid;place-items:center;font:700 18px var(--serif)}
.pn-post[data-t="carrossel"] .pn-num{background:var(--acc);color:#fff}
.pn-post .pn-tt{font:700 17px/1.3 var(--serif);color:var(--ink)}
.pn-post .pn-mt{font:500 13px var(--ui);color:var(--muted);margin-top:3px;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
.pn-in{padding:4px 16px 18px;border-top:1px solid var(--line)}
.pn-leg{white-space:pre-wrap;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:400 15px/1.6 var(--ui);color:var(--ink)}
.pn-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
.pn-btn{border:1px solid var(--line);background:var(--panel);color:var(--ink);font:700 13px var(--ui);padding:9px 14px;border-radius:10px;cursor:pointer;min-height:40px}
.pn-btn.pri{background:var(--pri);color:var(--pri-ink);border-color:var(--pri)}
.pn-sel{font:600 13px var(--ui);padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--soft);color:var(--ink);min-height:38px}
.pn-st{font:700 11px var(--ui);padding:4px 9px;border-radius:999px;background:var(--soft2);color:var(--ink);white-space:nowrap}
.pn-st[data-s="Postado"]{background:#1F7A4D;color:#fff}.pn-st[data-s="Aprovado pela Donna"],.pn-st[data-s="Agendado"]{background:var(--acc-soft)}
.pn-ol{margin:0;padding-left:20px}.pn-ol li{margin:4px 0}
.pn-chk{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);font:400 15px/1.5 var(--ui);color:var(--ink);cursor:pointer}
.pn-chk input{width:20px;height:20px;margin-top:1px;accent-color:var(--acc);flex:none}
.pn-chk.done span{color:var(--muted);text-decoration:line-through}
.pn-prog{font:700 13px var(--ui);color:var(--muted)}
.pn-met input{width:100%;min-width:64px;font:500 14px var(--ui);padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--soft);color:var(--ink);text-align:right}
.pn-qa{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:start;padding:12px 0;border-bottom:1px solid var(--line)}
.pn-qa b{font:700 14px var(--ui);color:var(--ink)}.pn-qa p{margin:4px 0 0}
.pn-note{font:500 13px/1.5 var(--ui);color:var(--muted);margin-top:8px}
textarea.pn-notas{width:100%;min-height:140px;font:400 15px/1.5 var(--ui);padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--soft);color:var(--ink)}
`;
const styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

/* ---------- seções ---------- */
const SECOES = [
  ['visao','Visão geral','Estratégia e pilares'],
  ['calendario','Cronograma','Dezembro, dia a dia'],
  ['posts','Posts e vídeos','Os 10 conteúdos'],
  ['gravacao','Gravação','Dia A e coberturas'],
  ['gestao','Gestão','Rotina e respostas'],
  ['pendencias','Pendências','Confirmar com a Donna'],
  ['metricas','Métricas','Tracker semanal'],
  ['ideias','Banco de ideias','Para janeiro em diante']
];
let atual = ST.secao || 'visao';

function vVisao(){
  const feitos = P.posts.filter(p => st(p.n) === 'Postado').length;
  const aprov = P.posts.filter(p => ['Aprovado pela Donna','Agendado','Postado'].includes(st(p.n))).length;
  const pendT = P.pendencias.reduce((a, g) => a + g[1].length, 0), pendOk = Object.values(ST.pend).filter(Boolean).length;
  return `<div class="pn-card"><h2>Plano de conteúdo: ${esc(P.mes)}</h2><p class="pn-sub">Donna Cerimonial &amp; Eventos · Plano 2: 10 posts de feed (5 Reels + 5 carrosséis) e até 4 coberturas</p>
  <p>${esc(P.objetivo)}</p>
  <div class="pn-grid" style="margin-top:14px">
    <div class="pn-box"><b>Posts aprovados</b><span class="pn-big">${aprov} de 10</span></div>
    <div class="pn-box"><b>Posts publicados</b><span class="pn-big">${feitos} de 10</span></div>
    <div class="pn-box"><b>Pendências resolvidas</b><span class="pn-big">${pendOk} de ${pendT}</span></div>
    <div class="pn-box"><b>Publicação</b><span>seg, qua, sex e dom · 19h dia de semana, 10h domingo · pausa de 24 a 26/12</span></div>
  </div></div>
  <div class="pn-card"><h2>Estratégia</h2><div class="pn-grid">${P.estrategia.map(e => `<div class="pn-box"><b>${esc(e[0])}</b><span>${esc(e[1])}</span></div>`).join('')}</div></div>
  <div class="pn-card"><h2>Pilares do mês</h2><div class="pn-grid">${P.pilares.map(p => `<div class="pn-box"><b>${esc(p[0])} · ${p[1]}%</b><span>${esc(p[2])}</span><div class="pn-bar"><i style="width:${p[1]}%"></i></div></div>`).join('')}</div></div>
  <div class="pn-card"><h2>Linha de base</h2><p class="pn-sub">Auditoria de 04/12/2026, 40 posts próprios. Views, alcance, salvamentos e cliques não foram medidos: a primeira leitura no Insights vira a base.</p><div class="pn-grid">${P.base.map(b => `<div class="pn-box"><b>${esc(b[0])}</b><span class="pn-big">${esc(b[1])}</span></div>`).join('')}</div></div>
  <div class="pn-card"><h2>Regras de todo conteúdo</h2><ol class="pn-ol">${P.regras.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>`;
}

function vCalendario(){
  const ini = new Date(2026, 11, 1), off = ini.getDay(); let cel = '';
  ['dom','seg','ter','qua','qui','sex','sáb'].forEach(d => cel += `<div class="pn-h">${d}</div>`);
  for (let i = 0; i < off; i++) cel += '<div class="pn-day off"></div>';
  const inR = (s, a, b) => s >= a && s <= (b || a);
  for (let d = 1; d <= 31; d++) {
    const s = '2026-12-' + String(d).padStart(2, '0');
    const pa = inR(s, P.pausa[0], P.pausa[1]);
    let evs = P.producao.filter(p => inR(s, p[0], p[1])).map(p => `<div class="pn-ev prod" title="${esc(p[3])}">${esc(p[2])}</div>`).join('');
    evs += P.posts.filter(p => p.data === s).map(p => `<button class="pn-ev ${p.tipo}" data-go="${p.n}" type="button">#${p.n} ${p.hora} · ${esc(p.titulo)}</button>`).join('');
    if (pa) evs += '<div class="pn-ev prod">Pausa: só Stories</div>';
    cel += `<div class="pn-day${pa ? ' pausa' : ''}${evs ? '' : ' vazio'}"><span class="pn-dn">${d}<em> ${DIAS[new Date(2026, 11, d).getDay()]}</em></span>${evs}</div>`;
  }
  return `<div class="pn-card"><h2>Cronograma de dezembro</h2><p class="pn-sub">Preto: Reels · Dourado: carrossel · Tracejado: produção. Clique num post para abrir.</p><div class="pn-cal">${cel}</div>
  <p class="pn-note">Datas de gravação e eventos: <mark class="pc">[CONFIRMAR COM A DONNA]</mark>. Depois de 2 semanas, ajustar o horário pelo gráfico de seguidores mais ativos no Insights.</p></div>
  <div class="pn-card"><h2>Publicação</h2><div class="pn-scroll"><table class="pn-t"><thead><tr><th>#</th><th>Data</th><th>Hora</th><th>Post</th><th>Formato</th><th>Stories de apoio</th><th>Status</th></tr></thead><tbody>
  ${P.posts.map(p => `<tr><td>${p.n}</td><td class="nw">${fmtD(p.data)}</td><td class="nw">${p.hora}</td><td><a href="#" data-go="${p.n}">${esc(p.titulo)}</a></td><td class="nw"><span class="pn-chip ${p.tipo}">${p.tipo === 'reels' ? 'Reels ' + p.dur : 'Carrossel ' + p.slides}</span></td><td>${esc(p.stories)}</td><td><span class="pn-st" data-s="${esc(st(p.n))}">${esc(st(p.n))}</span></td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="pn-card"><h2>Produção</h2><div class="pn-scroll"><table class="pn-t"><thead><tr><th>Quando</th><th>O que acontece</th><th>Entregas</th></tr></thead><tbody>
  ${P.producao.map(p => `<tr><td class="nw">${fmtD(p[0])}${p[1] ? ' a ' + fmtD(p[1]) : ''}</td><td>${esc(p[2])}</td><td>${mark(p[3])}</td></tr>`).join('')}
  </tbody></table></div><h3>Plano B</h3><p>${esc(P.planoB)}</p></div>`;
}

function tabelaRoteiro(p){
  return `<div class="pn-scroll"><table class="pn-t"><thead><tr>${p.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${p.roteiro.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="nw"' : ''}>${mark(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function vPost(p){
  const legFull = p.legenda + '\n\n' + p.tags;
  const corpo = p.tipo === 'reels'
    ? `<h3>Como gravar</h3><p>${mark(p.formato)}</p><h3>Roteiro</h3>${tabelaRoteiro(p)}`
    : `<h3>Texto dos slides</h3><ol class="pn-ol">${p.slidesTxt.map(s => `<li>${mark(s)}</li>`).join('')}</ol>
       <div class="pn-row"><button class="pn-btn pri" type="button" data-abrir="${p.rot}">Abrir no estúdio de carrosséis</button><span class="pn-note" style="margin:0">Monta o carrossel com o visual da Donna, pronto para trocar fotos e baixar.</span></div>`;
  return `<details class="pn-post" id="post-${p.n}" data-t="${p.tipo}"${ST.aberto === p.n ? ' open' : ''}><summary><span class="pn-num">${p.n}</span><div><div class="pn-tt">${esc(p.titulo)}</div><div class="pn-mt"><span>${fmtD(p.data)} · ${p.hora}</span><span class="pn-chip ${p.tipo}">${p.tipo === 'reels' ? 'Reels ' + p.dur : 'Carrossel ' + p.slides + ' slides'}</span><span>${esc(p.pilar)}</span>${p.depende ? '<span class="pn-chip dep">depende de evento</span>' : ''}</div></div><span class="pn-st" data-s="${esc(st(p.n))}">${esc(st(p.n))}</span></summary>
  <div class="pn-in">
    <div class="pn-grid" style="margin-top:12px">
      <div class="pn-box"><b>Funil</b><span>${esc(p.funil)}</span></div>
      <div class="pn-box"><b>Origem do material</b><span>${esc(p.origem)}</span></div>
      <div class="pn-box"><b>Stories de apoio</b><span>${esc(p.stories)}</span></div>
      <div class="pn-box"><b>Palavra-chave</b><span>${p.kw ? esc(p.kw) : 'sem palavra-chave'}</span></div>
    </div>
    ${corpo}
    <h3>Legenda</h3><div class="pn-leg">${mark(legFull)}</div>
    <div class="pn-row"><button class="pn-btn" type="button" data-copy="${p.n}">Copiar legenda + hashtags</button>
      <label class="pn-note" style="margin:0">Status <select class="pn-sel" data-status="${p.n}">${STATUS.map(s => `<option${s === st(p.n) ? ' selected' : ''}>${s}</option>`).join('')}</select></label></div>
    ${p.notas ? `<p class="pn-note">Observação: ${mark(p.notas)}</p>` : ''}
  </div></details>`;
}
function vPosts(){
  return `<div class="pn-card"><h2>Os 10 conteúdos de dezembro</h2><p class="pn-sub">5 Reels + 5 carrosséis. Cada post traz roteiro ou texto dos slides, legenda pronta, hashtags, Stories de apoio e status.</p>${P.posts.map(vPost).join('')}</div>`;
}

function vGravacao(){
  const lista = o => `<h3>${mark(o.titulo)}</h3><ol class="pn-ol">${o.itens.map(i => `<li><b>${esc(i[0])}:</b> ${esc(i[1])}</li>`).join('')}</ol>`;
  const ok = P.checklistCap.filter((_, i) => ST.cap[i]).length;
  return `<div class="pn-card"><h2>Gravação e coberturas</h2><p class="pn-sub">O que grava sem evento: vídeos 1 e 2 e as fotos dos carrosséis 1, 2, 3 e 5. Vídeos 3 e 5 dependem de evento real. Vídeo 4 pode sair do acervo. Carrossel 4 é só acervo dos fotógrafos parceiros.</p>
  ${lista(P.diaA)}${lista(P.cob1)}<p class="pn-note">${mark(P.coberturas)}</p></div>
  <div class="pn-card"><h2>Equipamento por vídeo</h2><div class="pn-scroll"><table class="pn-t"><thead><tr><th>Vídeo</th><th>Equipamento</th><th>Cenário</th></tr></thead><tbody>${P.equipamento.map(e => `<tr><td class="nw">${esc(e[0])}</td><td>${esc(e[1])}</td><td>${esc(e[2])}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="pn-card"><h2>Checklist de captação</h2><p class="pn-prog">${ok} de ${P.checklistCap.length} conferidos</p>${P.checklistCap.map((c, i) => `<label class="pn-chk${ST.cap[i] ? ' done' : ''}"><input type="checkbox" data-cap="${i}"${ST.cap[i] ? ' checked' : ''}><span>${esc(c)}</span></label>`).join('')}
  <div class="pn-row"><button class="pn-btn" type="button" data-capreset="1">Limpar checklist para a próxima gravação</button></div></div>
  <div class="pn-card"><h2>O que precisa da Donna e da equipe</h2><ol class="pn-ol">${P.precisaDonna.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>`;
}

function vGestao(){
  const qa = (arr, pre) => arr.map((r, i) => `<div class="pn-qa"><div><b>${esc(r[0])}</b><p>${mark(r[1])}</p></div><button class="pn-btn" type="button" data-copytxt="${pre}${i}">Copiar</button></div>`).join('');
  return `<div class="pn-card"><h2>Rotina diária (15 a 20 min)</h2><p class="pn-sub">Meta: nenhuma DM ou comentário com intenção de compra fica horas sem resposta; todo interessado sai com o WhatsApp na mão.</p>
  <div class="pn-scroll"><table class="pn-t"><tbody>${P.rotina.map(r => `<tr><td class="nw"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div><p class="pn-note">${esc(P.semanal)}</p></div>
  <div class="pn-card"><h2>Respostas prontas de DM</h2>${qa(P.dms, 'd')}</div>
  <div class="pn-card"><h2>Respostas prontas de comentários</h2>${qa(P.comentarios, 'c')}</div>
  <div class="pn-card"><h2>Bio revisada (aprovar com a Donna)</h2>${qa(P.bio, 'b')}<p class="pn-note">Com agenda confirmada, trocar o fim por "Agenda [ano confirmado] aberta 👇". O link continua o WhatsApp: <a href="${WA}" target="_blank" rel="noopener">${WA.replace('https://', '')}</a></p></div>`;
}

function vPendencias(){
  let tot = 0, ok = 0;
  const grupos = P.pendencias.map((g, gi) => `<h3>${esc(g[0])}</h3>${g[1].map((t, i) => { const k = gi + '-' + i; tot++; if (ST.pend[k]) ok++; return `<label class="pn-chk${ST.pend[k] ? ' done' : ''}"><input type="checkbox" data-pend="${k}"${ST.pend[k] ? ' checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}`).join('');
  return `<div class="pn-card"><h2>Pendências: confirmar com a Donna antes de postar</h2><p class="pn-prog">${ok} de ${tot} resolvidas</p>${grupos}
  <div class="pn-row"><button class="pn-btn" type="button" data-copypend="1">Copiar pendências abertas para mandar no WhatsApp</button></div></div>
  <div class="pn-card"><h2>Anotações</h2><p class="pn-sub">Respostas da Donna, combinados e ajustes. Fica salvo neste navegador.</p><textarea class="pn-notas" id="pnNotas" placeholder="Ex.: Donna confirmou o evento de 13/12, família autorizou a gravação.">${esc(ST.notas)}</textarea></div>`;
}

function vMetricas(){
  const cell = (k) => `<td><input inputmode="numeric" data-met="${k}" value="${esc(ST.met[k] || '')}" aria-label="${esc(k)}"></td>`;
  return `<div class="pn-card"><h2>Métricas por post</h2><p class="pn-sub">Só registrar número lido no Insights ou informado pela Donna. Sem número, célula vazia. Linha de base: 58,5 curtidas e 2,0 comentários por post.</p>
  <div class="pn-scroll pn-met"><table class="pn-t"><thead><tr><th>#</th><th>Post</th>${P.metricasPost.map(m => `<th>${esc(m)}</th>`).join('')}</tr></thead><tbody>
  ${P.posts.map(p => `<tr><td>${p.n}</td><td style="min-width:200px">${esc(p.titulo)}</td>${P.metricasPost.map(m => cell('p' + p.n + ':' + m)).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="pn-card"><h2>Métricas da conta por semana</h2><div class="pn-scroll pn-met"><table class="pn-t"><thead><tr><th>Semana</th>${P.metricasSemana.map(m => `<th>${esc(m)}</th>`).join('')}</tr></thead><tbody>
  ${P.semanas.map(s => `<tr><td class="nw">${esc(s)}</td>${P.metricasSemana.map(m => cell('s' + s + ':' + m)).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="pn-note">Mensal: visitas agendadas e contratos vindos do Instagram (a Donna informa; ela pergunta "como nos conheceu?").</p>
  <div class="pn-row"><button class="pn-btn" type="button" data-csv="1">Copiar tabela em CSV</button></div></div>`;
}

function vIdeias(){
  return `<div class="pn-card"><h2>Banco de ideias para os próximos meses</h2><p class="pn-sub">Versão 1 do plano, a partir da linha editorial da auditoria.</p>
  <div class="pn-scroll"><table class="pn-t"><thead><tr><th>Ideia</th><th>Formato</th><th>Pilar</th><th>Gancho</th></tr></thead><tbody>${P.ideias.map(i => `<tr><td>${esc(i[0])}</td><td class="nw">${esc(i[1])}</td><td class="nw">${esc(i[2])}</td><td>${mark(i[3])}</td></tr>`).join('')}</tbody></table></div>
  <h3>Roteiro de referência: 3 erros ao escolher a data</h3><ol class="pn-ol">
  <li>0 a 4s: "Antes de fechar a data da sua festa, presta atenção nesses três erros."</li>
  <li>Erro 1: "Escolher o espaço só por foto. Foto mostra o melhor ângulo. Visitando, você sente o tamanho, a luz e já consegue imaginar sua festa ali dentro."</li>
  <li>Erro 2: "Deixar pra última hora. As datas mais procuradas costumam sair primeiro, e quem decide em cima da hora acaba aceitando a data que sobrou, não a que queria."</li>
  <li>Erro 3: "Fechar a data sem pensar no cronograma. Horário da cerimônia, da valsa, do jantar... isso muda tudo no dia. Com cerimonial, alguém pensa nisso por você."</li>
  <li>CTA: "Ficou com dúvida sobre a sua data? Chama a gente no WhatsApp, o link tá na bio."</li></ol>
  <h3>Séries fixas</h3><div class="pn-grid">${P.series.map(s => `<div class="pn-box"><span>${esc(s)}</span></div>`).join('')}</div></div>`;
}

const VIEWS = { visao:vVisao, calendario:vCalendario, posts:vPosts, gravacao:vGravacao, gestao:vGestao, pendencias:vPendencias, metricas:vMetricas, ideias:vIdeias };

/* ---------- montagem ---------- */
const sec = document.createElement('section'); sec.id = 'plano'; sec.setAttribute('aria-label', 'Planejamento de conteúdo');
sec.innerHTML = `<nav class="pn-nav" role="tablist" aria-label="Seções do planejamento">${SECOES.map(s => `<button role="tab" type="button" data-sec="${s[0]}">${esc(s[1])}<span class="pn-k">${esc(s[2])}</span></button>`).join('')}</nav><div class="pn-body" id="pnBody"></div>`;
const vs = document.getElementById('vstudio'); (vs ? vs.parentNode : document.body).insertBefore(sec, vs ? vs.nextSibling : null);
const body = sec.querySelector('#pnBody');

function render(){
  sec.querySelectorAll('.pn-nav button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sec === atual)));
  body.innerHTML = (VIEWS[atual] || vVisao)();
}
function ir(s, postN){
  atual = s; ST.secao = s; if (postN) ST.aberto = postN; save(); render();
  if (postN) { const el = document.getElementById('post-' + postN); if (el) { el.open = true; el.scrollIntoView({ behavior:'smooth', block:'start' }); } }
  else window.scrollTo({ top:0 });
}

function abrirNoEstudio(rot){
  const e = window.__estudio; const txt = ROTEIROS[rot];
  if (!e || !e.newCarousel || !txt) { toastP('O estúdio ainda está abrindo. Tente de novo em alguns segundos.'); return; }
  const btn = document.querySelector('#modeSw button[data-mode="carrossel"]'); if (btn) btn.click();
  const nome = rot.replace(/^carrossel-(\d+)-/, 'Carrossel $1: ').replace(/-/g, ' ');
  e.newCarousel(nome, txt);
  toastP('Carrossel aberto no estúdio');
}

sec.addEventListener('click', ev => {
  const t = ev.target.closest('button, a'); if (!t) return;
  if (t.dataset.sec) { ir(t.dataset.sec); return; }
  if (t.dataset.go) { ev.preventDefault(); ir('posts', +t.dataset.go); return; }
  if (t.dataset.abrir) { abrirNoEstudio(t.dataset.abrir); return; }
  if (t.dataset.copy) { const p = P.posts.find(x => x.n === +t.dataset.copy); copiar(p.legenda + '\n\n' + p.tags); return; }
  if (t.dataset.copytxt) { const k = t.dataset.copytxt, arr = k[0] === 'd' ? P.dms : k[0] === 'c' ? P.comentarios : P.bio; copiar(arr[+k.slice(1)][1]); return; }
  if (t.dataset.capreset) { ST.cap = {}; save(); render(); return; }
  if (t.dataset.copypend) {
    const abertas = []; P.pendencias.forEach((g, gi) => g[1].forEach((x, i) => { if (!ST.pend[gi + '-' + i]) abertas.push('• ' + x); }));
    copiar('Oi, Donna! Pra fechar o conteúdo de dezembro, preciso confirmar com você:\n\n' + abertas.join('\n')); return;
  }
  if (t.dataset.csv) {
    const head = ['#', 'Post'].concat(P.metricasPost).join(';');
    const rows = P.posts.map(p => [p.n, p.titulo].concat(P.metricasPost.map(m => ST.met['p' + p.n + ':' + m] || '')).join(';'));
    copiar([head].concat(rows).join('\n')); return;
  }
});
sec.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.status) { ST.status[t.dataset.status] = t.value; save(); const n = +t.dataset.status; ST.aberto = n; render(); const el = document.getElementById('post-' + n); if (el) el.open = true; return; }
  if (t.dataset.pend !== undefined) { ST.pend[t.dataset.pend] = t.checked; save(); render(); return; }
  if (t.dataset.cap !== undefined) { ST.cap[t.dataset.cap] = t.checked; save(); render(); return; }
});
sec.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.met) { ST.met[t.dataset.met] = t.value.trim(); save(); }
  if (t.id === 'pnNotas') { ST.notas = t.value; save(); }
});
sec.addEventListener('toggle', ev => { const d = ev.target; if (d.classList && d.classList.contains('pn-post') && d.open) { ST.aberto = +d.id.slice(5); save(); } }, true);

render();
})();
