// Testa o mvp/servidor-local.mjs: só serve os ficheiros públicos e não cai com URL mal formados,
// corpos inválidos em /api/ia nem pedidos abortados.
// Arranca o servidor com --ia-teste numa porta livre (não precisa do Ollama nem de npm install).
// Uso (na pasta mvp): node testes/teste_servidor.mjs
import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

const SERVIDOR = fileURLToPath(new URL('../servidor-local.mjs', import.meta.url));
let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };

const portaLivre = () => new Promise((resolver) => {
  const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => resolver(p)); });
});

let processo, porta;
async function arrancar() {
  porta = await portaLivre();
  processo = spawn(process.execPath, [SERVIDOR, '--ia-teste', '--porta', String(porta)], { stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((resolver, rejeitar) => {
    processo.stdout.once('data', resolver);
    processo.once('exit', () => rejeitar(new Error('o servidor não arrancou')));
  });
}

// O http.get envia o caminho tal como está (o fetch normalizava-o antes de o enviar)
const pedir = (caminho) => new Promise((resolver) => {
  http.get({ host: 'localhost', port: porta, path: caminho, agent: false, timeout: 3000 }, (res) => {
    let corpo = '';
    res.setEncoding('utf8');
    res.on('data', (d) => { corpo += d; });
    res.on('end', () => resolver({ estado: res.statusCode, corpo }));
  }).on('error', () => resolver({ estado: 0, corpo: '' }))
    .on('timeout', function () { this.destroy(new Error('sem resposta')); });
});

// POST em /api/ia; estado 0 se o servidor fechar a ligação sem responder
const enviar = (corpo) => fetch('http://localhost:' + porta + '/api/ia', { method: 'POST', body: corpo, signal: AbortSignal.timeout(3000) })
  .then(async (res) => ({ estado: res.status, corpo: await res.text() }), () => ({ estado: 0, corpo: '' }));

// Envia o início de um POST em /api/ia e corta a ligação antes de o corpo chegar ao fim
const abortar = (cortar) => new Promise((resolver) => {
  const s = net.connect(porta, 'localhost', () => {
    s.write('POST /api/ia HTTP/1.1\r\nHost: localhost\r\nContent-Length: 1000\r\n\r\n{"operacao":');
    setTimeout(() => { cortar(s); setTimeout(resolver, 200); }, 150);
  });
  s.on('error', () => {});
});

async function continuaVivo(depoisDe) {
  const depois = await pedir('/index.html');
  ok(depois.estado === 200, 'o servidor continua a responder depois de ' + depoisDe);
  if (depois.estado !== 200) { processo.kill(); await arrancar(); }
}

await arrancar();
try {
  console.log('Ficheiros legítimos');
  for (const caminho of ['/', '/index.html', '/?rapido=1', '/js/app.js', '/js%2Fapp.js', '/css/estilo.css', '/testes/e2e_browser.js']) {
    const r = await pedir(caminho);
    ok(r.estado === 200 && r.corpo.length > 0, caminho + ' é servido (' + r.estado + ')');
  }

  console.log('Ficheiros fora da lista pública');
  for (const caminho of [
    '/servidor-local.mjs', '/package.json',
    '/js/..%2Fservidor-local.mjs', '/js/..%2fpackage.json', '/js/..%2Fsupabase/schema.sql',
    '/css/%2E%2E%2Fservidor-local.mjs', '/testes/..%2Fservidor-local.mjs', '/index.html%2F..%2Fservidor-local.mjs',
    '/js/..%5Cservidor-local.mjs', '/js/..%2F..%2FCLAUDE.md', '/js/..%2F..%2Fmvp%2Fpackage.json',
    '/%2Fetc%2Fhosts', '/..%2Fmvp-outra%2Fjs%2Fapp.js', '/js'
  ]) {
    const r = await pedir(caminho);
    // /js/..%2F..%2Fmvp%2F... volta a entrar na raiz: o que conta é o ficheiro resolvido não ser público
    ok(r.estado === 404 && r.corpo === 'Não encontrado', caminho + ' responde 404 sem conteúdo (' + r.estado + ')');
  }

  console.log('URL mal formados');
  for (const caminho of ['/%', '/%E0%A4%A', '/js/%zz', '//[', '/js/%00']) {
    const r = await pedir(caminho);
    ok(r.estado === 400, caminho + ' responde 400 (' + r.estado + ')');
    const depois = await pedir('/index.html');
    ok(depois.estado === 200, 'o servidor continua a responder depois de ' + caminho);
    if (depois.estado !== 200) { processo.kill(); await arrancar(); }
  }
  console.log('Pedidos inválidos a /api/ia');
  for (const corpo of ['null', '1', '[]', '{}', '', '{']) {
    const r = await enviar(corpo);
    const nome = 'o corpo ' + JSON.stringify(corpo);
    ok(r.estado === 400 && r.corpo.includes('pedido-invalido'), nome + ' responde 400 pedido-invalido (' + r.estado + ')');
    await continuaVivo(nome);
  }
  for (const [nome, cortar] of [['um pedido abortado', (s) => s.destroy()], ['um pedido abortado com RST', (s) => s.resetAndDestroy()]]) {
    await abortar(cortar);
    await continuaVivo(nome);
  }
} finally {
  processo.kill();
}

console.log(falhas ? falhas + ' falha(s)' : 'Todos os testes passaram');
process.exit(falhas ? 1 : 0);
