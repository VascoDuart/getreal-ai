// GetReal AI - servidor local para desenvolvimento e testes de usabilidade sem Supabase.
// Serve a aplicação e responde em /api/ia com o mesmo núcleo da Edge Function.
// Uso (PowerShell):  $env:ANTHROPIC_API_KEY = "..."; node servidor-local.mjs
// Sem ANTHROPIC_API_KEY, /api/ia responde 503 e a aplicação mostra os estados de IA indisponível.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { tratarPedido } from './supabase/functions/_shared/ia_nucleo.js';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
// --ia-teste: responde com o núcleo verdadeiro e um cliente Anthropic falso (testes automáticos, sem chave nem custos)
const IA_TESTE = process.argv.includes('--ia-teste');
const iPorta = process.argv.indexOf('--porta');
const PORTA = Number(iPorta > 0 ? process.argv[iPorta + 1] : (process.env.PORT || 8080));
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};
const PUBLICO = IA_TESTE ? ['index.html', 'css', 'js', 'testes'] : ['index.html', 'css', 'js'];

const cliente = IA_TESTE
  ? (await import('./testes/cliente_falso.mjs')).clienteFalso()
  : (process.env.ANTHROPIC_API_KEY ? new Anthropic({ maxRetries: 0, timeout: 60_000 }) : null);
let falhaTeste = false;   // no modo de teste, POST /api/teste/falha liga e desliga a falha da IA

function responder(res, estado, corpo, tipo) {
  res.writeHead(estado, { 'Content-Type': tipo || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(typeof corpo === 'string' || Buffer.isBuffer(corpo) ? corpo : JSON.stringify(corpo));
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (IA_TESTE && url.pathname === '/api/teste/falha') {
    falhaTeste = url.searchParams.get('ligar') === '1';
    return responder(res, 200, { ok: true, falha: falhaTeste });
  }
  if (url.pathname === '/api/ia') {
    if (req.method !== 'POST') return responder(res, 405, { ok: false, erro: 'metodo' });
    if (!cliente) return responder(res, 503, { ok: false, erro: 'ia-nao-configurada' });
    if (falhaTeste) return responder(res, 502, { ok: false, erro: 'ia-indisponivel', detalhe: 'falha de teste' });
    let txt = '';
    for await (const parte of req) {
      txt += parte;
      if (txt.length > 200_000) return responder(res, 413, { ok: false, erro: 'pedido-grande' });
    }
    let pedido;
    try { pedido = JSON.parse(txt); } catch { return responder(res, 400, { ok: false, erro: 'pedido-invalido' }); }
    const r = await tratarPedido(cliente, pedido, { modelo: process.env.GETREAL_MODELO });
    console.log(new Date().toLocaleTimeString('pt-PT'), pedido.operacao, r.estado, r.corpo.latenciaMs ? r.corpo.latenciaMs + ' ms' : (r.corpo.detalhe || ''));
    return responder(res, r.estado, r.corpo);
  }

  // Ficheiros estáticos (só os da aplicação)
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  const ficheiro = path.normalize(path.join(RAIZ, rel));
  if (!ficheiro.startsWith(RAIZ) || !PUBLICO.some((p) => rel === p || rel.startsWith(p + '/'))) return responder(res, 404, 'Não encontrado', 'text/plain; charset=utf-8');
  fs.readFile(ficheiro, (erro, conteudo) => {
    if (erro) return responder(res, 404, 'Não encontrado', 'text/plain; charset=utf-8');
    responder(res, 200, conteudo, TIPOS[path.extname(ficheiro)] || 'application/octet-stream');
  });
}).listen(PORTA, () => {
  console.log('GetReal AI em http://localhost:' + PORTA + (IA_TESTE ? ' (IA de teste: cliente falso)' : (cliente ? ' (IA ligada)' : ' (sem ANTHROPIC_API_KEY: IA indisponível)')));
});
