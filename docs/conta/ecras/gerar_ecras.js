// Mockups de baixa fidelidade dos ecrãs da conta (E09 a E12) e do consentimento revisto (E01),
// com o estilo do protótipo da Meta 2 (prototipo/css/estilo.css). Gera um PNG por ecrã nesta pasta.
// Uso: node docs/conta/ecras/gerar_ecras.js
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '../../..');
const { chromium } = require(path.join(RAIZ, 'testes/node_modules/@playwright/test'));

// ícones: os do protótipo (Lucide) mais os que faltam
const app = fs.readFileSync(path.join(RAIZ, 'prototipo/js/app.js'), 'utf8').split(String.fromCharCode(13)).join('');
const ICONES = {};
for (const m of app.matchAll(/^    '([a-z0-9-]+)': '(.*)',?$/gm)) ICONES[m[1]] = m[2];
Object.assign(ICONES, {
  'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'shield-off': '<path d="m2 2 20 20"/><path d="M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.47-1.97 5.88-3.55"/><path d="M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264"/>',
  'circle-user': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/>'
});
const ic = (n, t = 20) => '<svg class="ic" width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[n] + '</svg>';
const cab = (t) => '<div class="cab"><button class="btn-voltar" aria-label="Voltar">' + ic('arrow-left') + '</button><h1>' + t + '</h1><span class="espaco"></span></div>';
const campo = (rot, valor, o = {}) => '<div class="campo"><label>' + rot + '</label>' +
  '<div style="position:relative"><input class="entrada' + (o.erro ? ' erro' : '') + '" value="' + valor + '"' + (o.tipo ? ' type="' + o.tipo + '"' : '') + ' style="' + (o.mostrar ? 'padding-right:92px' : '') + '">' +
  (o.mostrar ? '<button class="btn-texto" style="position:absolute;right:14px;top:50%;transform:translateY(-50%);min-height:0">' + ic('eye', 18) + 'Mostrar</button>' : '') + '</div>' +
  (o.ajuda ? '<p class="sec peq">' + o.ajuda + '</p>' : '') +
  (o.erro ? '<p class="msg-erro">' + ic('alert-circle', 16) + o.erro + '</p>' : '') + '</div>';
const estado = (icn, tit, txt, acoes) => '<div class="estado"><div class="ic-grande">' + ic(icn, 30) + '</div><h2>' + tit + '</h2><p class="sec">' + txt + '</p><div class="acoes">' + acoes + '</div></div>';

const EMAIL = 'diogo.fernandes@exemplo.pt';
const ECRAS = {
  E09_entrar: '<div class="conteudo" style="padding-top:64px;gap:18px">' +
    '<div class="marca">GetReal AI</div><h1 class="titulo">Treina entrevistas com um entrevistador de IA</h1>' +
    '<p class="sec">Entra na tua conta para continuar a treinar.</p>' +
    campo('E-mail', EMAIL) + campo('Palavra-passe', 'palavrapasse', { tipo: 'password', mostrar: true }) +
    '<button class="btn prim">Entrar</button><button class="btn-texto centro">Esqueci-me da palavra-passe</button></div>' +
    '<div class="rodape"><p class="sec" style="text-align:center">Ainda não tens conta?</p><button class="btn sec">Criar conta</button></div>',

  E09_erro_credenciais: '<div class="conteudo" style="padding-top:64px;gap:18px">' +
    '<div class="marca">GetReal AI</div><h1 class="titulo">Treina entrevistas com um entrevistador de IA</h1>' +
    '<div class="faixa erro">' + ic('alert-circle') + '<div class="corpo"><div><strong>E-mail ou palavra-passe incorretos.</strong></div></div></div>' +
    campo('E-mail', EMAIL) + campo('Palavra-passe', 'palavra', { tipo: 'password', mostrar: true }) +
    '<button class="btn prim">Entrar</button><button class="btn-texto centro">Esqueci-me da palavra-passe</button></div>' +
    '<div class="rodape"><p class="sec" style="text-align:center">Ainda não tens conta?</p><button class="btn sec">Criar conta</button></div>',

  E10_criar_conta: cab('Criar conta') + '<div class="conteudo" style="gap:18px">' +
    '<p class="sec">Guardamos o teu histórico e os relatórios na tua conta, para os veres em qualquer telemóvel.</p>' +
    campo('E-mail', EMAIL) + campo('Palavra-passe', 'palavrapasse', { tipo: 'password', mostrar: true, ajuda: 'Pelo menos 8 caracteres.' }) +
    '<label class="check"><input type="checkbox" checked><span>Tenho pelo menos 16 anos e aceito os <u>termos</u> e a <u>política de privacidade</u>.</span></label></div>' +
    '<div class="rodape"><button class="btn prim">Criar conta</button><button class="btn-texto centro">Já tens conta? Entrar</button></div>',

  E10_erros: cab('Criar conta') + '<div class="conteudo" style="gap:18px">' +
    '<p class="sec">Guardamos o teu histórico e os relatórios na tua conta, para os veres em qualquer telemóvel.</p>' +
    campo('E-mail', 'diogo.fernandes@', { erro: 'Escreve um e-mail válido.' }) +
    campo('Palavra-passe', 'diogo', { tipo: 'password', mostrar: true, erro: 'A palavra-passe precisa de pelo menos 8 caracteres.' }) +
    '<label class="check"><input type="checkbox"><span>Tenho pelo menos 16 anos e aceito os <u>termos</u> e a <u>política de privacidade</u>.</span></label>' +
    '<p class="msg-erro">' + ic('alert-circle', 16) + 'Aceita os termos para continuar.</p></div>' +
    '<div class="rodape"><button class="btn prim">Criar conta</button><button class="btn-texto centro">Já tens conta? Entrar</button></div>',

  E11_recuperar: cab('Recuperar palavra-passe') +
    estado('mail', 'Verifica o teu e-mail.', 'Se existir uma conta com ' + EMAIL + ', enviámos uma ligação para definires uma palavra-passe nova.',
      '<button class="btn prim">Voltar a entrar</button>'),

  E12_conta: cab('Conta') + '<div class="conteudo" style="gap:16px">' +
    '<div class="cartao"><div class="cartao-top"><div style="display:flex;gap:12px;align-items:center"><span style="color:var(--acento)">' + ic('circle-user', 28) + '</span><div><strong>' + EMAIL + '</strong><p class="sec peq">Conta criada a 2 de novembro de 2026</p></div></div></div></div>' +
    '<div class="cartao"><strong>Os teus dados</strong><dl class="linha-dado"><dt>Sessões</dt><dd>3</dd></dl><dl class="linha-dado"><dt>Relatórios</dt><dd>3</dd></dl><dl class="linha-dado"><dt>Configurações</dt><dd>2 guardadas</dd></dl>' +
    '<p class="sec peq">' + ic('shield-check', 16) + ' As tuas entrevistas não são gravadas. Guardamos só a transcrição e as notas.</p></div>' +
    '<button class="btn sec">' + ic('shield-off', 18) + ' Retirar consentimento</button>' +
    '<button class="btn sec">' + ic('log-out', 18) + ' Terminar sessão</button>' +
    '<button class="btn perigo">' + ic('trash-2', 18) + ' Apagar conta</button></div>',

  E12_apagar_conta: cab('Conta') + '<div class="conteudo" style="gap:16px">' +
    '<div class="cartao"><strong>' + EMAIL + '</strong></div><button class="btn sec">Terminar sessão</button><button class="btn perigo">Apagar conta</button></div>' +
    '<div class="camada"><div class="dialogo destrutivo"><div class="ic-dlg">' + ic('trash-2', 28) + '</div><h2>Apagar a conta?</h2>' +
    '<p class="sec">Apagamos as tuas configurações, sessões, transcrições e relatórios. Esta ação não pode ser desfeita.</p>' +
    campo('Palavra-passe', 'palavrapasse', { tipo: 'password' }) +
    '<div class="acoes"><button class="btn sec">Cancelar</button><button class="btn perigo">Apagar conta</button></div></div></div>',

  E01_consentimento_revisto: '<div class="conteudo" style="padding-top:40px">' +
    '<div class="marca">GetReal AI</div><h1 class="titulo">Antes de começar</h1>' +
    '<p class="sec">Para treinares com o entrevistador, a aplicação usa o microfone e a câmara durante a entrevista.</p>' +
    '<ul class="lista-info">' +
    '<li>' + ic('mic') + '<div><strong>O que fazemos</strong><span>Transcrevemos a tua voz e medimos o contacto visual, no teu telemóvel. Não gravamos áudio nem vídeo.</span></div></li>' +
    '<li>' + ic('file-text') + '<div><strong>O que guardamos</strong><span>A transcrição das tuas respostas e as notas do relatório, na tua conta. O texto é analisado por um serviço de IA.</span></div></li>' +
    '<li>' + ic('trash-2') + '<div><strong>Durante quanto tempo</strong><span>Até apagares a transcrição de uma sessão ou a tua conta.</span></div></li>' +
    '</ul></div>' +
    '<div class="rodape"><label class="check"><input type="checkbox" checked><span>Aceito a transcrição e a análise das minhas entrevistas.</span></label>' +
    '<button class="btn prim">Continuar</button><button class="btn-texto centro">Agora não</button></div>'
};

(async () => {
  const css = fs.readFileSync(path.join(RAIZ, 'prototipo/css/estilo.css'), 'utf8');
  const html = '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><style>' + css +
    ' body{padding:30px} .grelha{display:flex;flex-wrap:wrap;gap:40px} .telefone{box-shadow:none;border-radius:0} .ecra .ic{vertical-align:-3px}</style></head><body><div class="grelha">' +
    Object.entries(ECRAS).map(([id, c]) => '<div class="telefone" id="' + id + '"><div class="ecra">' + c + '</div></div>').join('') +
    '</div></body></html>';
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1800, height: 1200 }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'domcontentloaded' });
  for (const id of Object.keys(ECRAS)) {
    await page.locator('#' + id).screenshot({ path: path.join(__dirname, id + '.png') });
    console.log('gerado', id);
  }
  await browser.close();
})();
