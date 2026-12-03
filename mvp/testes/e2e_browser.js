// Teste de ponta a ponta do MVP, corrido dentro do browser (modo local).
// Servidor: node mvp/servidor-local.mjs --ia-teste --porta 8081 (IA com o núcleo verdadeiro e um cliente falso).
// Abrir http://localhost:8081/?rapido=1&semvoz=1 e correr na consola, por ordem, recarregando entre fases:
//   const t = await import('/testes/e2e_browser.js?' + Date.now()); await t.fase1();   (e depois fase2, fase3, fase4; fase6 depois da fase1)
// Cada fase devolve a lista de verificações (OK / FALHA).

const G = () => window.GETREAL;
const S = () => G().estado();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

function novoRegisto() {
  const linhas = [];
  const ok = (c, msg) => { linhas.push((c ? 'OK    ' : 'FALHA ') + msg); };
  return { ok, linhas };
}
async function ate(fn, max = 15000) {
  const t = Date.now();
  while (Date.now() - t < max) { try { if (fn()) return true; } catch (e) { /* ainda não */ } await espera(100); }
  return false;
}
async function clicar(sel) {
  const el = typeof sel === 'string' ? $(sel) : sel;
  if (!el) throw new Error('não encontrado: ' + sel);
  el.click();
  await espera(120);
}
async function preencher(id, v) {
  const el = document.getElementById(id);
  if (!el) throw new Error('campo não encontrado: ' + id);
  el.value = v;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  await espera(30);
}
async function submeter(form) { await clicar('form[data-form="' + form + '"] button[type=submit]'); }
const ecra = (e) => ate(() => S().ecra === e);
// O pedido de câmara e microfone é simulado: no painel do browser não se abre o pedido real
function simularDispositivos() {
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => new MediaStream();
  if (navigator.permissions) navigator.permissions.query = async () => ({ state: 'granted' });
}
// Depois de recarregar, a aplicação lê as permissões reais do browser (recusadas no painel): repõe-nas como concedidas
async function permissoesConcedidas() {
  simularDispositivos();
  S().perm = { mic: 'ok', cam: 'ok' };
  localStorage.setItem('getreal.perm', JSON.stringify(S().perm));
  if (S().ecra === 'E03') G().acoes.irInicio();
  await espera(150);
}

/* ---------- Fase 1: conta, configuração com IA, entrevista e relatório ---------- */
export async function fase1() {
  const { ok, linhas } = novoRegisto();
  localStorage.clear();
  await fetch('/api/teste/falha?ligar=0', { method: 'POST' });
  location.hash = '';
  ok(await ecra('E09'), 'T34: sem sessão abre E09');
  await clicar('button[data-a="irCriarConta"]');
  ok(await ecra('E10'), 'T36: E09 > E10');
  await submeter('criar');
  ok($$('.msg-erro').length === 3, 'B11: três erros por baixo dos campos (e-mail, palavra-passe, idade)');
  await preencher('campoEmail', 'diogo@exemplo.pt');
  await preencher('campoPw', 'palavra123');
  await clicar('input[data-a="marcarIdade"]');
  await submeter('criar');
  ok(await ecra('E01'), 'T38: conta criada > E01');
  ok($('.lista-info').textContent.includes('Não gravamos áudio nem vídeo'), 'D2: texto novo do consentimento');
  await clicar('input[data-a="marcarConsent"]');
  await clicar('button[data-a="aceitarConsent"]');
  ok(await ecra('E02'), 'E01 > E02');
  simularDispositivos();
  await clicar('button[data-a="pedirPermissoes"]');
  ok(await ecra('E03'), 'permissões concedidas > E03');

  // Configurar (UC-002)
  await clicar('button[data-a="novaEntrevista"]');
  await clicar('button[data-a="continuarConfig"]');
  ok(!!$('[data-estado="cargo-em-falta"]'), 'RI01: cargo em falta');
  await preencher('campoCargo', 'Programador júnior');
  await clicar('button[data-a="nivel"][data-arg="Alta"]');
  ok($('button[data-a="duracao"][data-arg="5"]').getAttribute('aria-checked') === 'true', 'RF-08: duração de 5 minutos por omissão');
  await clicar('button[data-a="duracao"][data-arg="10"]');
  await preencher('campoContexto', 'Foco em perguntas comportamentais');
  await clicar('button[data-a="continuarConfig"]');
  ok(await ecra('E05'), 'E04 > E05');
  ok($('[data-estado="duracao"]').textContent.includes('10 minutos'), 'RF-08: E05 mostra a duração escolhida');
  ok(await ate(() => S().perfilEstado === 'ok'), 'perfil gerado');
  ok($('.perfil-top').textContent.includes('Marta Ribeiro'), 'perfil gerado pela IA no resumo');
  ok($('[data-estado="origem-perfil"]').textContent.includes('Gerado por IA'), 'origem do perfil indicada');
  ok(await ate(() => S().configs.length === 1), 'configuração guardada com o perfil');
  ok(S().configs[0].duracao === 10, 'RF-08: a duração fica guardada na configuração');

  // Entrevista com respostas escritas (UC-001)
  G().painel.medirOlhar = false;
  await clicar('button[data-a="iniciarEntrevista"]');
  ok(await ecra('E06'), 'E05 > E06');
  ok(S().ent.total === 600 && S().ent.restante > 590, 'RF-10: temporizador com a duração escolhida (10 min)');
  await ate(() => S().ent.fase === 'falar', 5000);
  const r0 = S().ent.restante; await espera(150);
  ok(S().ent.fase !== 'falar' || S().ent.restante === r0, 'RI04: o tempo não conta enquanto o entrevistador fala');
  const respostas = {
    P1: 'Acabei a licenciatura em engenharia informática e fiz um projeto final em equipa com uma aplicação web.',
    P2: 'Gosto de trabalhar em equipas pequenas e quero aprender com programadores mais experientes.',
    P3: 'Num projeto de grupo dois colegas discordavam sobre a framework e eu propus dividir o módulo por funcionalidades.',
    'P3.1': 'Entregámos no prazo e a integração entre módulos foi elogiada pelo professor.'
  };
  const feitas = [];
  let seguimentoIA = false;
  for (let i = 0; i < 400 && S().ecra === 'E06'; i++) {
    const e = S().ent;
    if (e.fase === 'ouvir' && $('#campoResposta')) {
      if (e.chave === 'P3.1') seguimentoIA = $('#legenda').textContent.includes('o que faria de diferente');
      if (e.chave === 'P4' && !feitas.includes('silencio')) {
        feitas.push('silencio');
        e.escrever = false; e.silencioT = 8000;        // simula 8 s sem falar
        await espera(400);
        continue;
      }
      if (e.chave === 'P5' && !feitas.includes('reform')) {
        feitas.push('reform');
        await clicar('button[data-a="reformularPedido"]');
        await espera(300);
        continue;
      }
      if (e.chave === 'P6') {
        await clicar('button[data-a="pedirTerminar"]');
        ok(!!$('[data-estado="confirmar-terminar"]'), 'diálogo de terminar');
        await clicar('button[data-a="confirmarTerminar"]');
        break;
      }
      await preencher('campoResposta', respostas[e.chave] || 'Resposta de teste para a pergunta ' + e.chave + ' com algum detalhe concreto.');
      await clicar('button[data-a="enviarEscrita"]');
      feitas.push(e.chave);
    }
    await espera(100);
  }
  ok(seguimentoIA, 'seguimento gerado pela IA a partir da resposta à P3');
  ok(await ecra('E07'), 'terminar > E07');
  ok(await ate(() => S().sessoes[0].relatorio && S().sessoes[0].relatorio.estado === 'gerado', 20000), 'relatório gerado');
  await espera(300);
  const s = S().sessoes[0];
  ok(s.estado === 'terminada antes do fim' && s.motivoFim === 'terminada pelo utilizador', 'RI05: estado e motivo do fim');
  ok(s.perguntas.some((p) => p.tipo === 'seguimento' && p.origem === 'gerado por IA' && p.latenciaMs != null), 'seguimento registado com origem e latência');
  ok(s.perguntas.some((p) => p.reacoes.length === 1), 'RI10: reação ao silêncio registada');
  ok(s.perguntas.some((p) => p.textoReformulado), 'RI09: texto reformulado registado');
  ok(s.relatorio.parametros.length === 3, 'sem medição do olhar: 3 parâmetros');
  ok(s.relatorio.notaGlobal === 6, 'RI14: nota global calculada pela aplicação ((7 + 5 + 6) / 3 = 6,0)');
  ok(s.relatorio.observacoes.every((o) => !o.excerto || s.perguntas.some((p) => p.resposta && p.resposta.texto.toLowerCase().includes(o.excerto.toLowerCase()))), 'RNF-Q02: só ficam excertos da transcrição');
  ok($('[data-estado="aviso-treino"]').textContent.includes('Não é uma avaliação de recrutamento'), 'RNF-Q03: aviso de relatório de treino');
  ok($('[data-param="contacto"]').textContent.includes('Não avaliado'), 'contacto visual não avaliado sem medição');
  ok(!$('[data-a="contestar"]'), 'contestar já não existe');
  ok($('[data-estado="relatorio"] p.sec.peq').textContent.includes('Duração'), 'E07: o cabeçalho mostra "Duração"');
  const itensResp = $$('[data-estado="resposta-item"]');
  ok(itensResp.length > 0 && Object.values(respostas).some((t) => itensResp[0].textContent.includes(t)), 'E07: rever as respostas (a primeira mostra a resposta escrita)');
  ok(!!$('button[data-a="treinarFoco"]') && !!$('button[data-a="repetirSessao"]'), 'E07: botões "Treinar o próximo passo" e "Repetir esta entrevista"');
  return linhas;
}

/* ---------- Fase 2 (depois de recarregar): persistência e apagar a transcrição ---------- */
export async function fase2() {
  const { ok, linhas } = novoRegisto();
  ok(await ecra('E03'), 'RF-C03: ao reabrir, a sessão continua iniciada (E03)');
  ok(!!$('[data-estado="ultimo-treino"]'), 'último treino carregado do armazenamento');
  await clicar('button[data-a="abrirHistorico"]');
  ok(await ecra('E08'), 'E08 histórico');
  ok($$('.item-sessao').length === 1, 'histórico com 1 sessão');
  await clicar('.item-sessao button[data-a="pedirApagar"]');
  ok(!!$('[data-estado="confirmar-apagar"]'), 'diálogo de apagar a transcrição');
  await clicar('button[data-a="confirmarApagar"]');
  ok(await ate(() => S().sessoes[0].transcricaoApagadaEm), 'transcrição apagada');
  return linhas;
}

/* ---------- Fase 3 (depois de recarregar): apagar persistiu; erro da IA; falha ao guardar e fila ---------- */
export async function fase3() {
  const { ok, linhas } = novoRegisto();
  await ecra('E03');
  await permissoesConcedidas();
  const a = S().sessoes[0];
  ok(a.transcricaoApagadaEm && a.perguntas.every((p) => !p.resposta || p.resposta.texto === null) && a.relatorio.parametros.length === 3,
    'RI16: depois de recarregar, sem texto das respostas e com as notas');
  await fetch('/api/teste/falha?ligar=1', { method: 'POST' });
  await clicar('button[data-a="novaEntrevista"]');
  await preencher('campoCargo', 'Estágio em marketing');
  await clicar('button[data-a="continuarConfig"]');
  ok(await ate(() => !!$('[data-estado="perfil-indisponivel"]'), 20000), 'RNF-F02: IA indisponível depois de 2 novas tentativas > perguntas base');
  await clicar('button[data-a="usarPerguntasBase"]');
  G().dados.falhar.guardar = true;
  G().painel.respostasAuto = true;
  G().painel.medirOlhar = false;
  await clicar('button[data-a="iniciarEntrevista"]');
  ok(await ecra('E06'), 'entrevista com perguntas base');
  ok(await ate(() => S().ecra === 'E07', 90000), 'entrevista simulada até ao fim');
  ok(await ate(() => S().sessoes[0] && !S().sessoes[0].uiGerar, 30000), 'relatório tentado');
  await espera(300);
  ok(!!$('[data-estado="relatorio-indisponivel"]'), 'RI15: relatório pendente quando a IA falha');
  ok(G().dados.pendentes() >= 1, 'RNF-F01: sessão na fila do telemóvel quando a base de dados falha');
  ok(!!$('[data-estado="por-sincronizar"]'), 'aviso "Guardado só no telemóvel"');
  G().dados.falhar.guardar = false;
  await fetch('/api/teste/falha?ligar=0', { method: 'POST' });
  await G().dados.sincronizar();
  ok(G().dados.pendentes() === 0, 'fila enviada quando a ligação volta');
  await clicar('button[data-a="tentarRelatorio"]');
  ok(await ate(() => S().sessoes[0].relatorio.estado === 'gerado', 20000), 'RNF-F05: "Tentar novamente" gera o relatório pendente');
  G().painel.respostasAuto = false;
  return linhas;
}

/* ---------- Fase 5 (conta nova): entrevista em inglês (RF-03), com IA e com perguntas base ---------- */
export async function fase5() {
  const { ok, linhas } = novoRegisto();
  localStorage.clear();
  await fetch('/api/teste/falha?ligar=0', { method: 'POST' });
  await G().dados.criarConta('mariana@exemplo.pt', 'palavra123');
  await G().dados.aceitarConsentimento();
  location.reload();
  return ['recarregou: correr fase5b'];
}
export async function fase5b() {
  const { ok, linhas } = novoRegisto();
  await fetch('/api/teste/falha?ligar=0', { method: 'POST' });
  await ecra('E03');
  await permissoesConcedidas();
  G().painel.medirOlhar = false;
  await clicar('button[data-a="novaEntrevista"]');
  await preencher('campoCargo', 'Estágio em marketing');
  await clicar('button[data-a="nivel"][data-arg="Baixa"]');
  const chip = $$('button[data-a="chipContexto"]').find((b) => b.textContent.includes('Entrevista em inglês'));
  ok(!!chip, 'E04 tem o atalho "Entrevista em inglês"');
  await clicar(chip);
  await clicar('button[data-a="continuarConfig"]');
  ok(await ate(() => S().perfilEstado === 'ok'), 'perfil gerado');
  ok(!!$('[data-estado="entrevista-em-ingles"]'), 'E05 indica o idioma da entrevista');
  ok(S().perfil.guiao.idioma === 'en', 'guião gerado com idioma en');
  // IA indisponível: as perguntas base também ficam em inglês
  await fetch('/api/teste/falha?ligar=1', { method: 'POST' });
  G().acoes.tentarPerfil();
  ok(await ate(() => !!$('[data-estado="perfil-indisponivel"]'), 20000), 'IA indisponível > oferece perguntas base');
  await clicar('button[data-a="usarPerguntasBase"]');
  ok(S().perfil.guiao.idioma === 'en' && /^Tell me about yourself/.test(S().perfil.guiao.itens.P1.texto), 'perguntas base em inglês');
  await clicar('button[data-a="iniciarEntrevista"]');
  ok(await ate(() => S().ent && S().ent.fase === 'ouvir' && S().ent.chave === 'P1', 20000), 'entrevista a ouvir na P1');
  ok(S().ent.idioma === 'en' && $('#legenda').textContent.startsWith('Tell me about yourself'), 'legendas em inglês e reconhecimento de voz em inglês');
  ok(document.querySelector('.ent-legendas .rotulo').textContent === 'Legendas', 'a interface continua em português');
  await clicar('button[data-a="pedirTerminar"]');
  await clicar('button[data-a="confirmarTerminar"]');
  await fetch('/api/teste/falha?ligar=0', { method: 'POST' });
  return linhas;
}

/* ---------- Fase 6 (depois da fase 1 e de recarregar): entrevista até ao fim e relatório pedido durante a despedida (RNF-D04) ---------- */
export async function fase6() {
  const { ok, linhas } = novoRegisto();
  await fetch('/api/teste/falha?ligar=0', { method: 'POST' });
  await ecra('E03');
  await permissoesConcedidas();
  G().painel.medirOlhar = false;
  const ia = G().ia;
  const original = ia.gerarRelatorio;
  const chamadas = [];
  ia.gerarRelatorio = function () { chamadas.push(S().ecra === 'E06' && S().ent ? S().ent.item.tipo : S().ecra); return original.apply(this, arguments); };
  try {
    await clicar('button[data-a="novaEntrevista"]');
    await preencher('campoCargo', 'Programador júnior');
    await clicar('button[data-a="nivel"][data-arg="Média"]');
    await clicar('button[data-a="continuarConfig"]');
    ok(await ate(() => S().perfilEstado === 'ok'), 'perfil gerado');
    await clicar('button[data-a="iniciarEntrevista"]');
    ok(await ecra('E06'), 'E05 > E06');
    let fecho = false;
    for (let i = 0; i < 1500 && S().ecra === 'E06'; i++) {
      const e = S().ent;
      if (e.fase === 'ouvir' && $('#campoResposta')) {
        if (e.item.tipo === 'fecho') fecho = true;
        await preencher('campoResposta', 'Resposta de teste para ' + e.chave + ' com um exemplo concreto do projeto final.');
        await clicar('button[data-a="enviarEscrita"]');
      }
      await espera(100);
    }
    ok(fecho, 'a entrevista chega à pergunta de fecho');
    ok(await ecra('E07'), 'despedida > E07');
    ok(await ate(() => S().sessoes[0].relatorio && S().sessoes[0].relatorio.estado === 'gerado', 20000), 'relatório gerado');
    ok(chamadas.length === 1 && chamadas[0] === 'fecho', 'RNF-D04: um só pedido do relatório, feito ao acabar a resposta ao fecho (' + chamadas.join(', ') + ')');
    ok(S().relCedo === null, 'o pedido antecipado é usado e limpo');
  } finally {
    ia.gerarRelatorio = original;
  }
  G().acoes.irInicio();
  await espera(300);
  ok(await ecra('E03'), 'E07 > E03 (início)');
  const evo = $('[data-estado="evolucao"]');
  ok(!!evo, 'E03 mostra o cartão "Evolução"');
  ok(!!evo && !!evo.querySelector('svg[role="img"]'), 'com 2 sessões avaliadas, "Evolução" tem o gráfico das notas');
  const ult = $('[data-estado="ultimo-treino"]');
  const tu = ult ? ult.textContent : '';
  ok(tu.includes('desde o anterior') || tu.includes('Igual ao anterior'), '"Último treino" mostra a variação face ao treino anterior');
  ok(tu.includes('Duração'), '"Último treino" mostra a duração');
  return linhas;
}

/* ---------- Fase 4 (depois de recarregar): conta, bloqueio e apagar ---------- */
export async function fase4() {
  const { ok, linhas } = novoRegisto();
  await ecra('E03');
  await permissoesConcedidas();
  ok(S().sessoes.length === 2 && S().sessoes.every((s) => s.relatorio.estado === 'gerado'), 'persistência: 2 sessões com relatório depois de recarregar');
  await clicar('button[data-a="abrirConta"]');
  ok(await ecra('E12'), 'T43: E03 > E12');
  ok($('.conteudo').textContent.includes('diogo@exemplo.pt'), 'E12 mostra o e-mail');
  await clicar('button[data-a="pedirRetirarConsentimento"]');
  await clicar('button[data-a="confirmarRetirarConsentimento"]');
  ok(await ate(() => !S().consentimento), 'T47: consentimento retirado');
  await clicar('button[data-a="voltar"]');
  ok(await ecra('E03') && $('button[data-a="novaEntrevista"]').disabled && !!$('[data-estado="sem-consentimento"]'), 'RF-C07: sem consentimento, "Nova entrevista" fica indisponível');
  await clicar('button[data-a="darConsentimento"]');
  await clicar('input[data-a="marcarConsent"]');
  await clicar('button[data-a="aceitarConsent"]');
  ok(await ecra('E03') && !$('button[data-a="novaEntrevista"]').disabled, 'consentimento dado de novo');
  await clicar('button[data-a="abrirConta"]');
  await clicar('button[data-a="terminarSessao"]');
  ok(await ecra('E09'), 'T45: terminar sessão > E09');
  for (let i = 0; i < 5; i++) {
    await preencher('campoEmail', 'diogo@exemplo.pt');
    await preencher('campoPw', 'errada' + i);
    await submeter('entrar');
    await ate(() => !S().auth.aCarregar);
  }
  ok(!!$('[data-estado="demasiadas-tentativas"]'), 'RNF-S03: bloqueio depois de 5 tentativas falhadas');
  localStorage.removeItem('getreal.tentativas');
  await preencher('campoEmail', 'diogo@exemplo.pt');
  await preencher('campoPw', 'palavra123');
  await submeter('entrar');
  ok(await ecra('E03'), 'T40: entrar com consentimento e permissões > E03');
  await clicar('button[data-a="abrirConta"]');
  await clicar('button[data-a="pedirApagarConta"]');
  await preencher('campoPwApagar', 'errada');
  await submeter('apagarConta');
  ok(await ate(() => document.body.textContent.includes('Palavra-passe incorreta.')), 'apagar conta pede a palavra-passe certa');
  await preencher('campoPwApagar', 'palavra123');
  await submeter('apagarConta');
  ok(await ecra('E09'), 'T46: conta apagada > E09');
  ok(Object.keys(localStorage).filter((k) => k.startsWith('getreal.dados') || k.startsWith('getreal.fila')).length === 0, 'RNF-P02: nenhum dado do utilizador fica guardado');
  return linhas;
}

/* ---------- Medição dos requisitos não funcionais no browser (docs/12_verificacao_mvp.md) ----------
 * Corre com uma conta com sessão iniciada e consentimento (por exemplo depois da fase 5b).
 * RNF-A02 e RNF-A05: axe-core (regras WCAG 2.2 A e AA) em cada ecrã; RNF-U06: áreas de toque de pelo menos 44 x 44 px;
 * RNF-A03: todas as falas do entrevistador aparecem nas legendas. */
async function carregarAxe() {
  if (window.axe) return;
  await new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js';
    s.onload = ok; s.onerror = falha;
    document.head.appendChild(s);
  });
}
async function analisarEcra(nome, resultado) {
  await espera(400);
  const r = await window.axe.run(document.getElementById('telefone'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
  const pequenos = $$('#telefone button, #telefone input, #telefone textarea, #telefone [role="button"]')
    .filter((el) => el.offsetParent !== null && !el.classList.contains('ligacao') && el.type !== 'checkbox')
    .map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight }))   // tamanho sem a escala da moldura do telefone
    .filter((x) => x.w < 44 || x.h < 44)
    .map((x) => (x.el.getAttribute('data-a') || x.el.id || x.el.textContent.trim().slice(0, 20)) + ' ' + x.w + 'x' + x.h);
  resultado[nome] = { violacoes: r.violations.map((v) => v.id + ' (' + v.impact + ', ' + v.nodes.length + ')'), toquePequeno: pequenos };
}
export async function medirRNF() {
  const resultado = {};
  await carregarAxe();
  await permissoesConcedidas();
  G().painel.medirOlhar = false;
  G().acoes.irInicio(); await analisarEcra('E03 Início', resultado);
  await clicar('button[data-a="novaEntrevista"]'); await analisarEcra('E04 Configurar', resultado);
  await preencher('campoCargo', 'Programador júnior');
  await clicar('button[data-a="continuarConfig"]');
  await ate(() => S().perfilEstado === 'ok', 20000); await analisarEcra('E05 Resumo', resultado);
  await clicar('button[data-a="iniciarEntrevista"]');
  await ate(() => S().ent && S().ent.fase === 'ouvir', 20000); await analisarEcra('E06 Entrevista (a ouvir)', resultado);
  const ditas = [];
  for (let i = 0; i < 200 && S().ecra === 'E06'; i++) {
    const e = S().ent;
    if (e.fase === 'ouvir' && $('#campoResposta')) {
      ditas.push({ esperado: e.item.texto, legenda: $('#legenda').textContent });
      if (ditas.length >= 4) { await clicar('button[data-a="pedirTerminar"]'); await clicar('button[data-a="confirmarTerminar"]'); break; }
      await preencher('campoResposta', 'Resposta de teste com algum detalhe concreto sobre o projeto.');
      await clicar('button[data-a="enviarEscrita"]');
    }
    await espera(100);
  }
  resultado['RNF-A03 legendas'] = ditas.every((d) => d.legenda === d.esperado) ? ditas.length + ' de ' + ditas.length + ' falas completas nas legendas' : 'FALHA';
  await ate(() => S().sessoes[0].relatorio && S().sessoes[0].relatorio.estado === 'gerado', 20000); await analisarEcra('E07 Relatório', resultado);
  G().acoes.verHistorico(); await analisarEcra('E08 Histórico', resultado);
  G().acoes.irInicio(); await clicar('button[data-a="abrirConta"]'); await analisarEcra('E12 Conta', resultado);
  await clicar('button[data-a="terminarSessao"]'); await ecra('E09'); await analisarEcra('E09 Entrar', resultado);
  await clicar('button[data-a="irCriarConta"]'); await analisarEcra('E10 Criar conta', resultado);
  return resultado;
}
