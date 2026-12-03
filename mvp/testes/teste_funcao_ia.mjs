// Testa a Edge Function supabase/functions/ia/index.ts sem o Deno: imita Deno.env, Deno.serve e os pedidos ao
// Supabase e ao servidor de IA do grupo. Verifica a devolução da entrevista quando o perfil não é gerado (RNF-S08).
// Uso (na pasta mvp, Node 23.6 ou superior, que corre TypeScript): node testes/teste_funcao_ia.mjs
let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };

const CONTA = '11111111-1111-1111-1111-111111111111';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = 'Bearer ' + b64({ alg: 'HS256' }) + '.' + b64({ sub: CONTA, role: 'authenticated' }) + '.assinatura';

const env = {
  SUPABASE_URL: 'https://projeto.supabase.co', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'chave-de-servico',
  IA_URL: 'https://tunel.exemplo', IA_TOKEN: 'segredo'
};
let tratar;
globalThis.Deno = { env: { get: (k) => env[k] }, serve: (h) => { tratar = h; } };

// Cenário de cada pedido: resposta do registar_uso_ia e do servidor de IA
let cenario;
let chamadas;
globalThis.fetch = async (url, op) => {
  chamadas.push({ url: String(url), op });
  if (String(url).endsWith('/rpc/registar_uso_ia')) return new Response(JSON.stringify(cenario.registar), { status: cenario.registarEstado || 200 });
  if (String(url).endsWith('/rpc/devolver_uso_ia')) return new Response(null, { status: 204 });
  if (String(url).startsWith(env.IA_URL)) {
    if (cenario.ia === 'desligado') throw new TypeError('fetch failed');
    return new Response(JSON.stringify(cenario.ia === 200 ? { ok: true, resultado: {} } : { ok: false, erro: 'ia-indisponivel' }), { status: cenario.ia });
  }
  throw new Error('pedido inesperado: ' + url);
};

await import('../supabase/functions/ia/index.ts');

async function pedir(c, operacao, autorizacao = TOKEN) {
  cenario = c;
  chamadas = [];
  const r = await tratar(new Request('https://projeto.supabase.co/functions/v1/ia', {
    method: 'POST', headers: { Authorization: autorizacao, 'Content-Type': 'application/json' },
    body: JSON.stringify({ operacao, dados: {} })
  }));
  return { estado: r.status, devolucoes: chamadas.filter((x) => x.url.endsWith('/rpc/devolver_uso_ia')), ia: chamadas.some((x) => x.url.startsWith(env.IA_URL)) };
}

let r = await pedir({ registar: true, ia: 200 }, 'perfil');
ok(r.estado === 200 && r.devolucoes.length === 0, 'perfil gerado: a entrevista fica contada');

r = await pedir({ registar: true, ia: 502 }, 'perfil');
ok(r.estado === 502 && r.devolucoes.length === 1, 'perfil com a IA em erro: a entrevista é devolvida');
const d = r.devolucoes[0];
ok(d && JSON.parse(d.op.body).p_conta === CONTA, 'devolve à conta do token da sessão');
ok(d && d.op.headers.Authorization === 'Bearer chave-de-servico' && d.op.headers.apikey === 'chave-de-servico', 'a devolução usa a chave de serviço, não o token do utilizador');

r = await pedir({ registar: true, ia: 'desligado' }, 'perfil');
ok(r.estado === 502 && r.devolucoes.length === 1, 'perfil com o computador do grupo desligado: a entrevista é devolvida');

r = await pedir({ registar: true, ia: 502 }, 'relatorio');
ok(r.estado === 502 && r.devolucoes.length === 0, 'relatório em erro: nada a devolver (não conta como entrevista)');

r = await pedir({ registar: false }, 'perfil');
ok(r.estado === 429 && !r.ia && r.devolucoes.length === 0, 'limite atingido: 429, sem chamar a IA nem devolver');

r = await pedir({ registar: { message: 'JWT inválido' }, registarEstado: 401 }, 'perfil');
ok(r.estado === 401 && !r.ia && r.devolucoes.length === 0, 'sem sessão: 401, sem chamar a IA nem devolver');

r = await pedir({ registar: true, ia: 502 }, 'perfil', 'Bearer nao-e-um-token');
ok(r.estado === 502 && r.devolucoes.length === 0, 'token sem conta legível: não devolve e não falha');

delete env.SUPABASE_SERVICE_ROLE_KEY;
r = await pedir({ registar: true, ia: 502 }, 'perfil');
ok(r.estado === 502 && r.devolucoes.length === 0, 'sem chave de serviço: não devolve e responde na mesma');

console.log(falhas ? falhas + ' falha(s)' : 'Todos os testes passaram');
process.exit(falhas ? 1 : 0);
