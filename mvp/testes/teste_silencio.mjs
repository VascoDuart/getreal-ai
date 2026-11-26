// Testa a fala do entrevistador perante o silêncio (mvp/js/conteudo.js, falaSilencio).
// Uso (na pasta mvp): node testes/teste_silencio.mjs
import fs from 'node:fs';
import vm from 'node:vm';

const contexto = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../js/conteudo.js', import.meta.url), 'utf8'), contexto);
const C = contexto.window.CONTEUDO;
let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };
const falas = ['Pode reformular a pergunta ou dar-me mais detalhes?', 'Vamos à pergunta seguinte.'];
const reform = 'Claro. Como se prepara quando tem um prazo muito curto?';
const fala = (o) => C.falaSilencio({ nivel: 'Média', numero: 1, reformulacao: reform, jaReformulada: false, idioma: 'pt', falas, ...o });

ok(fala({}) === 'Sem problema. Como se prepara quando tem um prazo muito curto?', 'Média, 1.º silêncio: simplifica a pergunta atual');
ok(fala({ reformulacao: 'Com certeza. O que o atraiu nesta vaga?' }) === 'Sem problema. O que o atraiu nesta vaga?', 'Média: retira "Com certeza." da reformulação');
ok(fala({ idioma: 'en', reformulacao: 'Of course. What attracted you to this role?' }) === 'No problem. What attracted you to this role?', 'Média em inglês');
for (const [nome, o] of [['reformulação já pedida', { jaReformulada: true }], ['pergunta sem reformulação', { reformulacao: undefined }]]) {
  ok(fala(o) === 'Sem problema. Pode começar por um exemplo simples, da faculdade ou de um projeto.', 'Média, ' + nome + ': ajuda geral, sem repetir a pergunta');
}
ok(fala({ idioma: 'en', jaReformulada: true }) === 'No problem. You can start with a simple example, from university or from a project.', 'Média em inglês, reformulação já pedida');
ok(fala({ numero: 2 }) === falas[1], 'Média, 2.º silêncio: usa a fala do guião');
for (const nivel of ['Baixa', 'Alta']) {
  ok(fala({ nivel }) === falas[0] && fala({ nivel, numero: 2 }) === falas[1], nivel + ': usa as falas do guião');
}

console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTodos os testes passaram');
process.exitCode = falhas ? 1 : 0;
