// Verifica mvp/netlify.toml: no site publicado só ficam visíveis index.html, css/ e js/.
// Cada outro ficheiro da pasta mvp tem de estar coberto por uma regra de 404 com "force = true"
// (sem "force", o Netlify serve o ficheiro quando ele existe). Uso (na pasta mvp): node testes/teste_netlify.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PUBLICO = ['index.html', 'css/', 'js/'];
let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };

// Regras [[redirects]] do netlify.toml (só os campos simples usados aqui)
const toml = fs.readFileSync(path.join(RAIZ, 'netlify.toml'), 'utf8');
const regras = toml.split('[[redirects]]').slice(1).map((bloco) => {
  const campo = (k) => { const m = bloco.match(new RegExp('^\\s*' + k + '\\s*=\\s*"?([^"\\n]*)"?', 'm')); return m ? m[1].trim() : null; };
  return { from: campo('from'), status: Number(campo('status')), force: campo('force') === 'true' };
});
const escondido = (rel) => regras.some((r) => r.status === 404 && r.force &&
  (r.from.endsWith('/*') ? ('/' + rel).startsWith(r.from.slice(0, -1)) : '/' + rel === r.from));

ok(regras.every((r) => r.status !== 404 || r.force), 'todas as regras de 404 têm force = true');

function ficheiros(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' || e.name === '.git' ? [path.relative(RAIZ, p) + '/x'] : ficheiros(p);
    return [path.relative(RAIZ, p)];
  });
}
for (const rel of ficheiros(RAIZ).map((f) => f.split(path.sep).join('/')).sort()) {
  const publico = PUBLICO.some((p) => rel === p || (p.endsWith('/') && rel.startsWith(p)));
  ok(publico ? !escondido(rel) : escondido(rel), rel + (publico ? ' fica publicado' : ' responde 404'));
}

console.log(falhas ? falhas + ' falha(s)' : 'Todos os testes passaram');
process.exit(falhas ? 1 : 0);
