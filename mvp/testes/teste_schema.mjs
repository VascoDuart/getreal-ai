// Testa mvp/supabase/schema.sql numa base PostgreSQL em memória (PGlite), com um esquema auth de imitação.
// Uso: npm install (na pasta mvp) e depois node testes/teste_schema.mjs
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';

const schema = fs.readFileSync(process.argv[2] || new URL('../supabase/schema.sql', import.meta.url), 'utf8');
const db = new PGlite();
let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to authenticated, anon;
`);
await db.exec(schema);
await db.exec(`
  grant usage on schema public to authenticated, anon;
  grant select, insert, update, delete on all tables in schema public to authenticated;
`);

const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
await db.exec(`insert into auth.users values ('${A}', 'a@exemplo.pt'), ('${B}', 'b@exemplo.pt')`);
ok((await db.query('select count(*)::int n from utilizador')).rows[0].n === 2, 'trigger cria o utilizador ao criar a conta');

async function como(uid, sql, params) {
  await db.exec(`reset role; set request.jwt.claim.sub = '${uid}'; set role authenticated;`);
  try { return await db.query(sql, params); } finally { await db.exec('reset role'); }
}
async function falha(uid, sql, params) {
  try { await como(uid, sql, params); return null; } catch (e) { return e.message; }
}

// Consentimento e configuração
await como(A, `insert into consentimento (versao_texto) values ('v2')`);
const cfgId = (await como(A, `select guardar_configuracao($1) id`, [JSON.stringify({
  cargo: 'Programador júnior', nivel: 'Alta', contexto: 'Foco em perguntas comportamentais', guardada: true,
  perfil: { nome: 'Ricardo Sousa', funcao: 'Responsável de Engenharia', empresa: 'Nortech Software', estilo: 'Direto', foco: 'Conflitos', reacaoSilencio: 'Pressiona', origem: 'gerado por IA', guiao: { ordem: ['P1'] } }
})])).rows[0].id;
ok(!!cfgId, 'guardar_configuracao devolve o id');
// editar a configuração substitui o perfil
await como(A, `select guardar_configuracao($1)`, [JSON.stringify({ id: cfgId, cargo: 'Programador júnior', nivel: 'Média', contexto: '', guardada: true,
  perfil: { nome: 'Ana Lopes', funcao: 'Engenheira', empresa: 'Nortech', estilo: 'Cordial', foco: 'x', reacaoSilencio: 'y', origem: 'gerado por IA' } })]);
ok((await como(A, `select count(*)::int n, max(nome) nome from perfil_entrevistador where configuracao_id = $1`, [cfgId])).rows[0].nome === 'Ana Lopes', 'editar a configuração substitui o perfil (1 perfil)');
ok(/check/.test(await falha(A, `select guardar_configuracao($1)`, [JSON.stringify({ cargo: 'x', nivel: 'Alta' })]) || ''), 'RI01: cargo com 1 carácter é recusado');
ok(/check/.test(await falha(A, `select guardar_configuracao($1)`, [JSON.stringify({ cargo: 'Analista', nivel: 'Extrema' })]) || ''), 'RI02: nível inválido é recusado');
ok((await como(A, `select duracao from configuracao where id = $1`, [cfgId])).rows[0].duracao === 5, 'RF-08: duração de 5 minutos por omissão');
await como(A, `select guardar_configuracao($1)`, [JSON.stringify({ id: cfgId, cargo: 'Programador júnior', nivel: 'Média', duracao: 10, contexto: '', guardada: true })]);
ok((await como(A, `select duracao from configuracao where id = $1`, [cfgId])).rows[0].duracao === 10, 'RF-08: a duração escolhida fica guardada');
ok(/check/.test(await falha(A, `select guardar_configuracao($1)`, [JSON.stringify({ cargo: 'Analista', nivel: 'Alta', duracao: 7 })]) || ''), 'RF-08: duração fora de 3, 5 e 10 é recusada');

// Sessão completa
const sessaoId = '33333333-3333-3333-3333-333333333333';
const sessao = {
  id: sessaoId, configuracaoId: '44444444-4444-4444-4444-444444444444',
  configuracao: { cargo: 'Estágio em marketing', nivel: 'Baixa', contexto: '', guardada: false },
  dataInicio: '2026-11-24T10:00:00Z', dataFim: '2026-11-24T10:05:10Z', tempoEntrevista: 300, estado: 'terminada', modo: 'normal',
  motivoFim: 'tempo esgotado', camaraAtiva: true,
  perfil: { nome: 'Pedro Almeida', funcao: 'Gestor de RH', empresa: 'Atlântico Media', estilo: 'Paciente', foco: 'Motivação', reacaoSilencio: 'Dica', origem: 'gerado por IA' },
  perguntas: [
    { ordem: 1, codigo: 'abertura', tipo: 'abertura', texto: 'Bom dia.', origem: 'gerado por IA' },
    { ordem: 2, codigo: 'P1', tipo: 'principal', texto: 'Fale-me de si.', origem: 'gerado por IA', latenciaMs: 900,
      resposta: { texto: 'Acabei a licenciatura e fiz um estágio de verão.', duracaoSegundos: 20, percentagemOlhar: 70 } },
    { ordem: 3, codigo: 'P3', tipo: 'principal', texto: 'Um conflito?', textoReformulado: 'Outra forma', origem: 'gerado por IA',
      reacoes: [{ numero: 1, nivel: 'Baixa', texto: 'Dica' }], resposta: { texto: 'Falei com os dois em separado.', duracaoSegundos: 15, percentagemOlhar: 55 } }
  ],
  eventos: [{ tipo: 'pausa' }, { tipo: 'retoma' }],
  relatorio: { estado: 'pendente', tentativas: 1 }
};
await como(A, `select guardar_sessao($1)`, [JSON.stringify(sessao)]);
await como(A, `select guardar_sessao($1)`, [JSON.stringify(sessao)]);
ok((await como(A, `select count(*)::int n from sessao`)).rows[0].n === 1, 'guardar_sessao é idempotente (reenvio da fila)');
ok((await como(A, `select count(*)::int n from configuracao where not guardada`)).rows[0].n === 1, 'RI18: configuração não guardada criada com a sessão');
ok(/check/.test(await falha(A, `select guardar_sessao($1)`, [JSON.stringify({ ...sessao, id: '55555555-5555-5555-5555-555555555555', estado: 'terminada', dataFim: null })]) || ''), 'RI06: estado final sem data de fim é recusado');

// Relatório
const rel = { estado: 'gerado', tentativas: 2, notaGlobal: 6.3, proximoPasso: 'Repetir', modeloIA: 'claude-opus-5-5', versaoPrompt: 'v1',
  parametros: [{ parametro: 'clareza', nota: 7, explicacao: 'ok' }, { parametro: 'estrutura das respostas', nota: 5, explicacao: 'ok' }],
  observacoes: [{ tipo: 'ponto forte', texto: 'Ações concretas', excerto: 'Falei com os dois em separado' }] };
await como(A, `select guardar_relatorio($1, $2)`, [sessaoId, JSON.stringify(rel)]);
await como(A, `select guardar_relatorio($1, $2)`, [sessaoId, JSON.stringify({ estado: 'pendente' })]);
const r1 = (await como(A, `select estado, nota_global::text, tentativas from relatorio where sessao_id = $1`, [sessaoId])).rows[0];
ok(r1.estado === 'gerado' && r1.nota_global === '6.3', 'RI15: relatório gerado não volta a pendente');
ok((await como(A, `select count(*)::int n from observacao where resposta_id is not null`)).rows[0].n === 1, 'observação ligada à resposta do excerto');

// Carregar
const d = (await como(A, `select carregar_dados() d`)).rows[0].d;
ok(d.conta.email === 'a@exemplo.pt' && d.consentimento.versao === 'v2', 'carregar_dados: conta e consentimento');
ok(d.configuracoes.length === 1 && d.configuracoes[0].perfil.nome === 'Ana Lopes', 'carregar_dados: só configurações guardadas, com perfil');
ok(d.sessoes.length === 1 && d.sessoes[0].perguntas.length === 3 && d.sessoes[0].perguntas[2].reacoes.length === 1, 'carregar_dados: sessão com perguntas e reações');
ok(d.sessoes[0].relatorio.parametros.length === 2 && d.sessoes[0].perfil.nome === 'Pedro Almeida', 'carregar_dados: relatório e perfil copiado (RI07)');

// Isolamento entre utilizadores (RI20, RNF-S05)
const dB = (await como(B, `select carregar_dados() d`)).rows[0].d;
ok(dB.sessoes.length === 0 && dB.configuracoes.length === 0 && dB.consentimento === null, 'utilizador B não vê os dados de A');
ok((await como(B, `select count(*)::int n from resposta`)).rows[0].n === 0, 'utilizador B não lê respostas de A');
ok(/não encontrada/.test(await falha(B, `select guardar_relatorio($1, $2)`, [sessaoId, JSON.stringify(rel)]) || ''), 'utilizador B não altera o relatório de A');
await como(B, `select apagar_transcricao($1)`, [sessaoId]);
ok((await como(A, `select transcricao_apagada_em from sessao`)).rows[0].transcricao_apagada_em === null, 'utilizador B não apaga a transcrição de A');
const idA = (await db.query(`select id from utilizador where email = 'a@exemplo.pt'`)).rows[0].id;
ok(/row-level security/.test(await falha(B, `insert into sessao (utilizador_id, data_inicio, estado) values ($1, now(), 'em curso')`, [idA]) || ''), 'utilizador B não cria sessões em nome de outro');

// Apagar a transcrição (RI16)
await como(A, `select apagar_transcricao($1)`, [sessaoId]);
const t = (await como(A, `select sessao_json($1) s`, [sessaoId])).rows[0].s;
ok(t.transcricaoApagadaEm && t.perguntas[1].resposta.texto === null && t.perguntas[2].textoReformulado === null && t.relatorio.observacoes[0].excerto === null && t.relatorio.parametros.length === 2,
  'RI16: transcrição apagada, notas mantidas');

// Limites de uso (RNF-S08)
let r = true;
for (let i = 0; i < 10; i++) r = (await como(A, `select registar_uso_ia('perfil') ok`)).rows[0].ok;
ok(r === true, '10 entrevistas por dia permitidas');
ok((await como(A, `select registar_uso_ia('perfil') ok`)).rows[0].ok === false, '11.ª entrevista no mesmo dia recusada');
ok((await como(A, `select registar_uso_ia('relatorio') ok`)).rows[0].ok === true, 'outras chamadas continuam permitidas');
// Devolver uma entrevista quando o perfil não é gerado (só a chave de serviço)
ok(/permission denied/.test(await falha(A, `select devolver_uso_ia('${A}')`) || ''), 'o utilizador não pode devolver a própria entrevista');
await db.exec(`grant usage on schema public to service_role; set role service_role;`);
await db.query(`select devolver_uso_ia('${A}')`);
await db.exec('reset role');
ok((await como(A, `select registar_uso_ia('perfil') ok`)).rows[0].ok === true, 'depois de devolvida, há de novo uma entrevista disponível');
ok((await como(A, `select registar_uso_ia('perfil') ok`)).rows[0].ok === false, 'e o limite volta a aplicar-se');
await db.exec(`set role service_role;`);
await db.query(`select devolver_uso_ia('${B}')`);
await db.exec('reset role');
ok((await db.query(`select coalesce(min(entrevistas), 0) n from uso_ia u join utilizador t on t.id = u.utilizador_id where t.id_conta = '${B}'`)).rows[0].n === 0, 'devolver sem entrevistas contadas não fica abaixo de zero');

// Apagar a conta (RI22, RNF-P02)
await como(A, `select apagar_conta()`);
const resto = (await db.query(`select (select count(*) from utilizador where email = 'a@exemplo.pt') + (select count(*) from sessao) + (select count(*) from pergunta)
  + (select count(*) from resposta) + (select count(*) from relatorio) + (select count(*) from configuracao) + (select count(*) from consentimento)
  + (select count(*) from uso_ia where utilizador_id not in (select id from utilizador)) as n`)).rows[0].n;
if (Number(resto) !== 0) console.log(JSON.stringify((await db.query(`select (select count(*) from utilizador where email = 'a@exemplo.pt') u, (select count(*) from sessao) s, (select count(*) from pergunta) p, (select count(*) from resposta) r, (select count(*) from relatorio) rl, (select count(*) from configuracao) c, (select count(*) from consentimento) co, (select count(*) from auth.users) au`)).rows));
ok(Number(resto) === 0, 'RI22: apagar a conta remove todos os dados');
ok((await db.query(`select count(*)::int n from utilizador`)).rows[0].n === 1, 'a conta de B continua');

console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTodos os testes passaram');
process.exitCode = falhas ? 1 : 0;
