// GetReal AI - servidor local: serve a aplicação e responde em /api/ia com o mesmo núcleo da Edge Function.
// O modelo é gratuito: Ollama a correr neste computador (https://ollama.com).
//
// Uso (Windows e Mac):
//   ollama pull qwen3:8b
//   node servidor-local.mjs                      (abre http://localhost:8080)
// Como definir uma variável, por exemplo para mudar de modelo:
//   Windows (PowerShell):  $env:OLLAMA_MODELO = "qwen2.5:3b"; node servidor-local.mjs
//   Mac (Terminal):        OLLAMA_MODELO="qwen2.5:3b" node servidor-local.mjs
// Variáveis opcionais:
//   OLLAMA_URL (por omissão http://localhost:11434), OLLAMA_MODELO (por omissão qwen3:8b)
//   GETREAL_IA_TOKEN: se definida, /api/ia só aceita pedidos com o cabeçalho x-getreal-token igual
//     (usado quando a Edge Function do Supabase reencaminha os pedidos para este computador por um túnel)
//   GETREAL_IA=anthropic com ANTHROPIC_API_KEY e GETREAL_MODELO: alternativa paga, com o SDK da Anthropic
// Se o Ollama não estiver a correr, /api/ia responde 502 e a aplicação mostra os estados de IA indisponível.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tratarPedido, clienteOllama, clienteAnthropic, CORS, OLLAMA_URL_PADRAO, OLLAMA_MODELO_PADRAO } from './supabase/functions/_shared/ia_nucleo.js';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
// --ia-teste: responde com o núcleo verdadeiro e um cliente falso (testes automáticos, sem modelo)
const IA_TESTE = process.argv.includes('--ia-teste');
const iPorta = process.argv.indexOf('--porta');
const PORTA = Number(iPorta > 0 ? process.argv[iPorta + 1] : (process.env.PORT || 8080));
const TOKEN = process.env.GETREAL_IA_TOKEN || '';
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};
const PUBLICO = IA_TESTE ? ['index.html', 'css', 'js', 'testes'] : ['index.html', 'css', 'js'];

let cliente;
let descricao;
if (IA_TESTE) {
  cliente = (await import('./testes/cliente_falso.mjs')).clienteFalso();
  descricao = 'IA de teste: cliente falso';
} else if (process.env.GETREAL_IA === 'anthropic') {
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  cliente = clienteAnthropic(new Anthropic({ maxRetries: 0, timeout: 60_000 }), process.env.GETREAL_MODELO);
  descricao = 'IA: Anthropic (pago)';
} else {
  cliente = clienteOllama(process.env.OLLAMA_URL, process.env.OLLAMA_MODELO);
  descricao = 'IA: Ollama ' + (process.env.OLLAMA_MODELO || OLLAMA_MODELO_PADRAO) + ' em ' + (process.env.OLLAMA_URL || OLLAMA_URL_PADRAO);
}
let falhaTeste = false;   // no modo de teste, POST /api/teste/falha liga e desliga a falha da IA

function responder(res, estado, corpo, tipo) {
  res.writeHead(estado, { ...CORS, 'Content-Type': tipo || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(typeof corpo === 'string' || Buffer.isBuffer(corpo) ? corpo : JSON.stringify(corpo));
}

// URL pedido e caminho já descodificado; null se vier mal formado (o servidor está exposto por um túnel)
function lerURL(pedido) {
  try {
    const url = new URL(pedido, 'http://localhost');
    const caminho = decodeURIComponent(url.pathname);
    return caminho.includes('\0') ? null : { url, caminho };
  } catch {
    return null;
  }
}

// Ficheiro a servir, ou null se não for público. A lista PUBLICO é verificada sobre o caminho já resolvido,
// para um ".." codificado (por exemplo /js/..%2F) não a contornar.
function ficheiroPublico(caminho) {
  const ficheiro = path.resolve(RAIZ, caminho.replace(/^\/+/, '') || 'index.html');
  if (!ficheiro.startsWith(RAIZ + path.sep)) return null;
  const rel = ficheiro.slice(RAIZ.length + 1).split(path.sep).join('/');
  return PUBLICO.some((p) => rel === p || rel.startsWith(p + '/')) ? ficheiro : null;
}

http.createServer(async (req, res) => {
  const lido = lerURL(req.url);
  if (!lido) return responder(res, 400, 'Pedido inválido', 'text/plain; charset=utf-8');
  const { url, caminho } = lido;
  if (IA_TESTE && url.pathname === '/api/teste/falha') {
    falhaTeste = url.searchParams.get('ligar') === '1';
    return responder(res, 200, { ok: true, falha: falhaTeste });
  }
  if (url.pathname === '/api/ia') {
    if (req.method === 'OPTIONS') return responder(res, 204, '');
    if (req.method !== 'POST') return responder(res, 405, { ok: false, erro: 'metodo' });
    if (TOKEN && req.headers['x-getreal-token'] !== TOKEN) return responder(res, 401, { ok: false, erro: 'sem-autorizacao' });
    if (falhaTeste) return responder(res, 502, { ok: false, erro: 'ia-indisponivel', detalhe: 'falha de teste' });
    let txt = '';
    try {
      for await (const parte of req) {
        txt += parte;
        if (txt.length > 200_000) return responder(res, 413, { ok: false, erro: 'pedido-grande' });
      }
    } catch {
      return;   // o cliente cortou a ligação a meio do corpo: não há a quem responder
    }
    let pedido;
    try { pedido = JSON.parse(txt); } catch { return responder(res, 400, { ok: false, erro: 'pedido-invalido' }); }
    const r = await tratarPedido(cliente, pedido);
    console.log(new Date().toLocaleTimeString('pt-PT'), pedido?.operacao, r.estado, r.corpo.latenciaMs ? r.corpo.latenciaMs + ' ms' : (r.corpo.detalhe || ''));
    return responder(res, r.estado, r.corpo);
  }

  // Ficheiros estáticos (só os da aplicação)
  const ficheiro = ficheiroPublico(caminho);
  if (!ficheiro) return responder(res, 404, 'Não encontrado', 'text/plain; charset=utf-8');
  fs.readFile(ficheiro, (erro, conteudo) => {
    if (erro) return responder(res, 404, 'Não encontrado', 'text/plain; charset=utf-8');
    responder(res, 200, conteudo, TIPOS[path.extname(ficheiro)] || 'application/octet-stream');
  });
}).listen(PORTA, () => {
  console.log('GetReal AI em http://localhost:' + PORTA + ' (' + descricao + ')');
  // Decisão T3 (mvp/LEIAME.md): sem palavra secreta, quem tiver o endereço do túnel usa a IA deste computador
  if (!TOKEN && !IA_TESTE) console.warn('Aviso: sem GETREAL_IA_TOKEN, /api/ia aceita qualquer pedido. Não abrir um túnel para este servidor, exceto no plano de recurso dos testes de usabilidade (mvp/LEIAME.md).');
});
