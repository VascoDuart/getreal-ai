// Teste de ponta a ponta do MVP (modo local), com Playwright e Chrome.
// Os pedidos a /api/ia são respondidos pelo núcleo verdadeiro da função de IA com um cliente Anthropic falso.
// Uso: node mvp/testes/e2e.mjs   (gera capturas em mvp/testes/capturas)
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { tratarPedido } from '../supabase/functions/_shared/ia_nucleo.js';
import { clienteFalso } from './cliente_falso.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MVP = path.join(AQUI, '..');
const require = createRequire(path.join(MVP, '../testes/package.json'));
const { chromium } = require('@playwright/test');
const PORTA = 8093;
const URL0 = 'http://localhost:' + PORTA + '/';
const CAPT = path.join(AQUI, 'capturas');
fs.mkdirSync(CAPT, { recursive: true });

let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const servidor = spawn(process.execPath, [path.join(MVP, 'servidor-local.mjs')], { env: { ...process.env, PORT: String(PORTA), ANTHROPIC_API_KEY: '' }, stdio: 'pipe' });
await new Promise((r) => servidor.stdout.on('data', (d) => { if (String(d).includes('localhost')) r(); }));

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['microphone', 'camera', 'clipboard-read', 'clipboard-write'] });
// Pedidos externos (letras, MediaPipe) bloqueados: o teste não depende da internet e a medição do olhar falha de forma controlada
await ctx.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|storage\.googleapis\.com/, (r) => r.abort());
const page = await ctx.newPage();
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_INTERNET|net::/.test(m.text())) erros.push(m.text()); });

let modoIA = 'normal';
const operacoes = [];
await page.route('**/api/ia', async (route) => {
  const pedido = JSON.parse(route.request().postData());
  operacoes.push(pedido.operacao);
  if (modoIA === 'falha') return route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ ok: false, erro: 'ia-indisponivel' }) });
  const r = await tratarPedido(clienteFalso(), pedido);
  await route.fulfill({ status: r.estado, contentType: 'application/json', body: JSON.stringify(r.corpo) });
});

const S = () => page.evaluate(() => { const s = window.GETREAL.estado(); return { ecra: s.ecra, perfilEstado: s.perfilEstado, fase: s.ent && s.ent.fase, chave: s.ent && s.ent.chave }; });
const ecra = async () => (await S()).ecra;
async function esperarEcra(e, max = 15000) {
  const t = Date.now();
  while (Date.now() - t < max) { if ((await ecra()) === e) return true; await espera(100); }
  return false;
}
async function captura(nome) { await page.locator('#telefone').screenshot({ path: path.join(CAPT, nome + '.png') }); }

// ---------- 1. Conta (UC-004) ----------
await page.goto(URL0 + '?rapido=1&semvoz=1', { waitUntil: 'domcontentloaded' });
ok(await esperarEcra('E09'), 'T34: sem sessão abre E09');
await captura('E09_entrar');
await page.click('text=Criar conta');
ok(await esperarEcra('E10'), 'T36: E09 > Criar conta > E10');
await page.click('form[data-form="criar"] button[type=submit]');
ok(await page.locator('.msg-erro').count() === 3, 'B11: três erros por baixo dos campos (e-mail, palavra-passe, idade)');
await captura('E10_erros');
await page.fill('#campoEmail', 'diogo@exemplo.pt');
await page.fill('#campoPw', 'palavra123');
await page.check('input[data-a="marcarIdade"]');
await page.click('form[data-form="criar"] button[type=submit]');
ok(await esperarEcra('E01'), 'T38: conta criada > E01 Consentimento');
ok((await page.textContent('.lista-info')).includes('Não gravamos áudio nem vídeo'), 'D2: texto novo do consentimento');
await captura('E01_consentimento');
await page.check('input[data-a="marcarConsent"]');
await page.click('button[data-a="aceitarConsent"]');
ok(await esperarEcra('E02'), 'E01 > E02 Permissões');
await page.click('button[data-a="pedirPermissoes"]');
ok(await esperarEcra('E03'), 'permissões reais concedidas (dispositivo falso) > E03');
await captura('E03_inicio_vazio');

// ---------- 2. Configurar com IA (UC-002) ----------
await page.click('button[data-a="novaEntrevista"]');
await page.click('button[data-a="continuarConfig"]');
ok(await page.locator('[data-estado="cargo-em-falta"]').count() === 1, 'RI01: cargo em falta');
await page.fill('#campoCargo', 'Programador júnior');
await page.click('button[data-a="nivel"][data-arg="Alta"]');
await page.fill('#campoContexto', 'Foco em perguntas comportamentais');
await page.click('button[data-a="continuarConfig"]');
ok(await esperarEcra('E05'), 'E04 > E05');
await page.waitForFunction(() => window.GETREAL.estado().perfilEstado === 'ok', null, { timeout: 10000 });
ok((await page.textContent('.perfil-top')).includes('Marta Ribeiro'), 'perfil gerado pela IA aparece no resumo');
ok((await page.textContent('[data-estado="origem-perfil"]')).includes('Gerado por IA'), 'origem do perfil indicada');
await captura('E05_resumo_ia');
const cfgGuardada = await page.evaluate(() => window.GETREAL.estado().configs.length);
ok(cfgGuardada === 1, 'configuração guardada com o perfil (persistência)');

// ---------- 3. Entrevista com respostas escritas (UC-001) ----------
await page.click('button[data-a="iniciarEntrevista"]');
ok(await esperarEcra('E06'), 'E05 > E06');
const respostas = {
  P1: 'Acabei a licenciatura em engenharia informática e fiz um projeto final em equipa com uma aplicação web.',
  P2: 'Gosto de trabalhar em equipas pequenas e quero aprender com programadores mais experientes.',
  P3: 'Num projeto de grupo dois colegas discordavam sobre a framework e eu propus dividir o módulo por funcionalidades.',
  'P3.1': 'Entregámos no prazo e a integração entre módulos foi elogiada pelo professor.'
};
let vistas = [];
let seguimentoGerado = false;
for (let i = 0; i < 60; i++) {
  const s = await S();
  if (s.ecra !== 'E06') break;
  if (s.fase === 'ouvir') {
    const naEscrita = await page.locator('#campoResposta').count();
    if (!naEscrita) { await espera(100); continue; }
    if (s.chave === 'P3.1') {
      const txt = await page.textContent('#legenda');
      seguimentoGerado = txt.includes('o que faria de diferente');
      await captura('E06_seguimento_ia');
    }
    if (s.chave === 'P4' && !vistas.includes('silencio')) {
      vistas.push('silencio');
      await page.evaluate(() => { window.GETREAL.estado().ent.escrever = false; window.GETREAL.estado().ent.silencioT = 8000; });
      await espera(400);
      continue;
    }
    if (s.chave === 'P5' && !vistas.includes('reform')) {
      vistas.push('reform');
      await page.click('button[data-a="reformularPedido"]');
      await espera(300);
      continue;
    }
    if (s.chave === 'P6') {
      await captura('E06_resposta_escrita');
      await page.click('button[data-a="pedirTerminar"]');
      ok(await page.locator('[data-estado="confirmar-terminar"]').count() === 1, 'diálogo de terminar');
      await page.click('button[data-a="confirmarTerminar"]');
      break;
    }
    await page.fill('#campoResposta', respostas[s.chave] || 'Resposta de teste para a pergunta ' + s.chave + ' com algum detalhe.');
    await page.click('button[data-a="enviarEscrita"]');
    vistas.push(s.chave);
  }
  await espera(150);
}
ok(seguimentoGerado, 'seguimento gerado pela IA a partir da resposta à P3');
ok(await esperarEcra('E07'), 'terminar > E07');
await page.waitForFunction(() => { const s = window.GETREAL.estado().sessoes[0]; return s && s.relatorio && s.relatorio.estado === 'gerado'; }, null, { timeout: 20000 });
await espera(300);
const sessao = await page.evaluate(() => window.GETREAL.estado().sessoes[0]);
ok(sessao.estado === 'terminada antes do fim' && sessao.motivoFim === 'terminada pelo utilizador', 'RI05: estado e motivo do fim');
ok(sessao.perguntas.some((p) => p.tipo === 'seguimento' && p.origem === 'gerado por IA' && p.latenciaMs != null), 'pergunta de seguimento registada com origem e latência');
ok(sessao.perguntas.some((p) => p.reacoes.length === 1), 'RI10: reação ao silêncio registada');
ok(sessao.perguntas.some((p) => p.textoReformulado), 'RI09: texto reformulado registado');
ok(sessao.relatorio.parametros.length === 3, 'sem medição do olhar: 3 parâmetros');
ok(sessao.relatorio.notaGlobal === 6, 'RI14: nota global calculada pela aplicação ((7 + 5 + 6) / 3 = 6,0)');
ok(sessao.relatorio.observacoes.every((o) => !o.excerto || sessao.perguntas.some((p) => p.resposta && p.resposta.texto.toLowerCase().includes(o.excerto.toLowerCase()))), 'RNF-Q02: só ficam excertos da transcrição');
ok((await page.textContent('[data-estado="aviso-treino"]')).includes('Não é uma avaliação de recrutamento'), 'RNF-Q03: aviso de relatório de treino');
ok((await page.textContent('[data-param="contacto"]')).includes('Não avaliado'), 'contacto visual não avaliado sem medição');
ok(!(await page.locator('[data-a="contestar"]').count()), 'contestar já não existe');
await captura('E07_relatorio');
ok(operacoes.join(',') === 'perfil,seguimento,relatorio', 'chamadas à IA: perfil, seguimento e relatório (' + operacoes.join(',') + ')');

// ---------- 4. Persistência: recarregar a página (RF-C03) ----------
await page.reload({ waitUntil: 'domcontentloaded' });
ok(await esperarEcra('E03'), 'RF-C03: ao reabrir, a sessão continua iniciada (E03)');
ok(await page.locator('[data-estado="ultimo-treino"]').count() === 1, 'último treino carregado do armazenamento');
await captura('E03_inicio_com_relatorio');
await page.click('button[data-a="abrirHistorico"]');
ok(await esperarEcra('E08'), 'E08 histórico');
ok(await page.locator('.item-sessao').count() === 1, 'histórico com 1 sessão');
await captura('E08_historico');

// ---------- 5. Apagar transcrição (RF-G02, RI16) ----------
await page.click('.item-sessao button[data-a="pedirApagar"]');
await page.click('button[data-a="confirmarApagar"]');
await page.waitForSelector('text=Transcrição apagada', { timeout: 5000 });
await page.reload({ waitUntil: 'domcontentloaded' });
await esperarEcra('E03');
const apagada = await page.evaluate(() => window.GETREAL.estado().sessoes[0]);
ok(apagada.transcricaoApagadaEm && apagada.perguntas.every((p) => !p.resposta || p.resposta.texto === null) && apagada.relatorio.parametros.length === 3,
  'RI16: depois de recarregar, sem texto das respostas e com as notas');

// ---------- 6. Cenário de erro: IA indisponível (RNF-F02) e falha ao guardar (RNF-F01) ----------
modoIA = 'falha';
await page.goto(URL0 + '?rapido=1&semvoz=1&painel=1', { waitUntil: 'domcontentloaded' });
await esperarEcra('E03');
await page.click('button[data-a="novaEntrevista"]');
await page.fill('#campoCargo', 'Estágio em marketing');
await page.click('button[data-a="continuarConfig"]');
await page.waitForSelector('[data-estado="perfil-indisponivel"]', { timeout: 15000 });
ok(true, 'IA indisponível depois de 2 novas tentativas: E05 oferece perguntas base');
await captura('E05_ia_indisponivel');
await page.click('button[data-a="usarPerguntasBase"]');
await page.check('#painel input[data-p="falhaGuardar"]');
await page.click('button[data-a="iniciarEntrevista"]');
await esperarEcra('E06');
await page.check('#painel input[data-p="respostasAuto"]');
await esperarEcra('E07', 60000);
await page.waitForFunction(() => { const s = window.GETREAL.estado().sessoes[0]; return s && !s.uiGerar; }, null, { timeout: 20000 });
await espera(300);
ok(await page.locator('[data-estado="relatorio-indisponivel"]').count() === 1, 'relatório pendente quando a IA falha (RI15)');
ok(await page.evaluate(() => window.GETREAL.dados.pendentes()) >= 1, 'RNF-F01: sessão na fila do telemóvel quando a base de dados falha');
await captura('E07_pendente_por_enviar');
await page.uncheck('#painel input[data-p="falhaGuardar"]');
modoIA = 'normal';
await page.evaluate(() => window.GETREAL.dados.sincronizar());
ok(await page.evaluate(() => window.GETREAL.dados.pendentes()) === 0, 'fila enviada quando a ligação volta');
await page.click('button[data-a="tentarRelatorio"]');
await page.waitForFunction(() => window.GETREAL.estado().sessoes[0].relatorio.estado === 'gerado', null, { timeout: 20000 });
ok(true, 'RNF-F05: "Tentar novamente" gera o relatório pendente');

// ---------- 7. Ecrã de telemóvel (RNF-C01) ----------
const movel = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true, permissions: ['microphone', 'camera'] });
await movel.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|storage\.googleapis\.com/, (r) => r.abort());
const pm = await movel.newPage();
await pm.route('**/api/ia', async (route) => { const r = await tratarPedido(clienteFalso(), JSON.parse(route.request().postData())); route.fulfill({ status: r.estado, contentType: 'application/json', body: JSON.stringify(r.corpo) }); });
await pm.goto(URL0 + '?rapido=1&semvoz=1', { waitUntil: 'domcontentloaded' });
await pm.waitForFunction(() => window.GETREAL.estado().ecra === 'E09');
const larg = await pm.evaluate(() => document.getElementById('telefone').getBoundingClientRect().width);
ok(larg === 375, 'no telemóvel a aplicação ocupa a largura toda (375 px)');
await pm.screenshot({ path: path.join(CAPT, 'movel_E09.png') });
await movel.close();

// ---------- 8. Conta: terminar sessão, bloqueio e apagar (RF-C05, RNF-S03, RF-C06) ----------
await page.goto(URL0 + '?rapido=1&semvoz=1', { waitUntil: 'domcontentloaded' });
await esperarEcra('E03');
await page.click('button[data-a="abrirConta"]');
ok(await esperarEcra('E12'), 'T43: E03 > E12 Conta');
ok((await page.textContent('.conteudo')).includes('diogo@exemplo.pt'), 'E12 mostra o e-mail da conta');
await captura('E12_conta');
await page.click('button[data-a="terminarSessao"]');
ok(await esperarEcra('E09'), 'T45: terminar sessão > E09');
for (let i = 0; i < 5; i++) {
  await page.fill('#campoEmail', 'diogo@exemplo.pt');
  await page.fill('#campoPw', 'errada' + i);
  await page.click('form[data-form="entrar"] button[type=submit]');
  await page.waitForSelector('[data-estado="credenciais-erradas"], [data-estado="demasiadas-tentativas"]');
}
ok(await page.locator('[data-estado="demasiadas-tentativas"]').count() === 1, 'RNF-S03: bloqueio depois de 5 tentativas falhadas');
await captura('E09_bloqueio');
await page.evaluate(() => localStorage.removeItem('getreal.tentativas'));
await page.fill('#campoEmail', 'diogo@exemplo.pt');
await page.fill('#campoPw', 'palavra123');
await page.click('form[data-form="entrar"] button[type=submit]');
ok(await esperarEcra('E03'), 'T40: entrar com consentimento e permissões > E03');
await page.click('button[data-a="abrirConta"]');
await page.click('button[data-a="pedirApagarConta"]');
await page.fill('#campoPwApagar', 'errada');
await page.click('form[data-form="apagarConta"] button[type=submit]');
await page.waitForSelector('text=Palavra-passe incorreta.');
await captura('E12_apagar_conta');
await page.fill('#campoPwApagar', 'palavra123');
await page.click('form[data-form="apagarConta"] button[type=submit]');
ok(await esperarEcra('E09'), 'T46: conta apagada > E09');
const resto = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('getreal.dados') || k.startsWith('getreal.fila')).length);
ok(resto === 0, 'RNF-P02: nenhum dado do utilizador fica guardado');

ok(erros.length === 0, 'sem erros na consola' + (erros.length ? ': ' + erros.join(' | ') : ''));
await browser.close();
servidor.kill();
console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTodos os testes passaram');
process.exit(falhas ? 1 : 0);
