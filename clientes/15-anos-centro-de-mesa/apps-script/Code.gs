/**
 * Envio de fotos – Lara 15 anos
 * O convidado abre a página (sem login) e as fotos caem numa pasta do Drive
 * (a conta que publica este script precisa poder editar essa pasta).
 */

// Pasta do Drive que recebe as fotos (a mesma do link enviado pela agência).
const PASTA_ID = '1rDcAe9gd_HbNvbt1fRSNoHhq8DfsNIAX';
// Depois desta data a página para de aceitar envios.
const ACEITA_ATE = new Date('2026-12-20T23:59:59-03:00');

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Pagina')
    .setTitle('Lara 15 anos · Envie suas fotos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function pasta_() {
  return DriveApp.getFolderById(PASTA_ID);
}

/** Rode esta função uma vez no editor para autorizar o acesso à pasta. */
function configurar() {
  const p = pasta_();
  Logger.log('Tudo certo! As fotos vão cair em: ' + p.getName() + ' → ' + p.getUrl());
}

/** Chamado pela página para cada arquivo. */
function enviarArquivo(arquivo) {
  if (new Date() > ACEITA_ATE) throw new Error('O envio de fotos já foi encerrado.');
  if (!arquivo || !arquivo.dados) throw new Error('Arquivo vazio.');
  if (!/^(image|video)\//.test(arquivo.tipo || '')) throw new Error('Só fotos e vídeos.');

  const quem = String(arquivo.nome || 'Convidado')
    .replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 40) || 'Convidado';
  const ext = (String(arquivo.nomeOriginal || '').match(/\.[A-Za-z0-9]{2,5}$/) || ['.jpg'])[0];
  const hora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'HH-mm-ss');
  const nomeFinal = quem + ' - ' + hora + ' - ' + Math.random().toString(36).slice(2, 6) + ext;

  const bytes = Utilities.base64Decode(arquivo.dados);
  const blob = Utilities.newBlob(bytes, arquivo.tipo, nomeFinal);
  pasta_().createFile(blob);
  return true;
}
