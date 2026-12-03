-- =====================================================================
-- GetReal AI - MVP (Meta 3, Aula 12)
-- Esquema da base de dados no Supabase (PostgreSQL)
-- Segue o modelo lógico de docs/07_modelo_dominio.md, secção 5.1, e as regras RI01 a RI22.
--
-- Como usar: Supabase > SQL Editor > colar este ficheiro > Run.
-- Pode ser executado mais de uma vez: começa por apagar o que já existe.
-- =====================================================================

-- ---------- Limpeza (para reinstalar) ----------
drop trigger if exists ao_criar_conta on auth.users;
drop function if exists public.criar_utilizador() cascade;
drop function if exists public.meu_utilizador() cascade;
drop function if exists public.guardar_configuracao(jsonb) cascade;
drop function if exists public.guardar_sessao(jsonb) cascade;
drop function if exists public.guardar_relatorio(uuid, jsonb) cascade;
drop function if exists public.apagar_transcricao(uuid) cascade;
drop function if exists public.sessao_json(uuid) cascade;
drop function if exists public.carregar_dados() cascade;
drop function if exists public.apagar_conta() cascade;
drop function if exists public.registar_uso_ia(text) cascade;
drop function if exists public.devolver_uso_ia(uuid) cascade;
drop table if exists public.uso_ia, public.observacao, public.avaliacao_parametro, public.relatorio,
  public.evento_sessao, public.resposta, public.reacao_silencio, public.pergunta, public.pergunta_base,
  public.perfil_entrevistador, public.sessao, public.configuracao, public.consentimento, public.utilizador cascade;

-- =====================================================================
-- Tabelas
-- =====================================================================

-- Utilizador: a palavra-passe não tem coluna, fica no Serviço de autenticação (RNF-S01)
create table public.utilizador (
  id               uuid primary key default gen_random_uuid(),
  id_conta         uuid not null unique references auth.users (id) on delete cascade,   -- RI21, RI22
  email            text not null unique,                                                -- RI21
  data_criacao     timestamptz not null default now(),
  ultimo_acesso    timestamptz,
  idioma_preferido text not null default 'pt-PT'
);

-- Devolve o id do utilizador da sessão iniciada (usado nas regras de acesso, RI20)
create function public.meu_utilizador() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.utilizador where id_conta = auth.uid()
$$;

create table public.consentimento (
  id             uuid primary key default gen_random_uuid(),
  utilizador_id  uuid not null default public.meu_utilizador() references public.utilizador (id) on delete cascade,
  versao_texto   text not null,
  ambito         text not null default 'transcrição da voz e medição do olhar no telemóvel',
  data_aceitacao timestamptz not null default now(),
  data_revogacao timestamptz,
  check (data_revogacao is null or data_revogacao >= data_aceitacao)
);

create table public.configuracao (
  id              uuid primary key default gen_random_uuid(),
  utilizador_id   uuid not null default public.meu_utilizador() references public.utilizador (id) on delete cascade,
  cargo           text not null check (char_length(btrim(cargo)) between 2 and 80),            -- RI01
  nivel           text not null check (nivel in ('Baixa', 'Média', 'Alta')),                  -- RI02
  duracao         smallint not null default 5 check (duracao in (3, 5, 10)),                  -- RF-08: minutos
  contexto        text check (contexto is null or char_length(contexto) <= 500),              -- RI01
  guardada        boolean not null default true,                                              -- RI18
  data_criacao    timestamptz not null default now(),
  data_ultimo_uso timestamptz
);

create table public.sessao (
  id                     uuid primary key default gen_random_uuid(),
  utilizador_id          uuid not null default public.meu_utilizador() references public.utilizador (id) on delete cascade,
  configuracao_id        uuid references public.configuracao (id) on delete set null,
  data_inicio            timestamptz not null,
  data_fim               timestamptz,
  duracao_prevista       integer not null default 300,
  tempo_entrevista       integer not null default 0 check (tempo_entrevista between 0 and 600),   -- RI04 (até 10 minutos)
  estado                 text not null check (estado in ('em curso', 'em pausa', 'terminada', 'terminada antes do fim', 'interrompida')),
  modo                   text not null default 'normal' check (modo in ('normal', 'perguntas base', 'modo legendas')),
  motivo_fim             text check (motivo_fim in ('tempo esgotado', 'terminada pelo utilizador', 'falha de serviço')),
  camara_ativa           boolean not null default false,
  transcricao_apagada_em timestamptz,
  -- RI06: data de fim só nos estados finais, e depois do início
  check ((estado in ('terminada', 'terminada antes do fim', 'interrompida')) = (data_fim is not null)),
  check (data_fim is null or data_fim >= data_inicio)
);

-- Perfil do entrevistador: de uma configuração guardada ou cópia ligada à sessão (RI07)
create table public.perfil_entrevistador (
  id                  uuid primary key default gen_random_uuid(),
  configuracao_id     uuid references public.configuracao (id) on delete cascade,
  sessao_id           uuid references public.sessao (id) on delete cascade,
  nome                text not null,
  funcao              text not null,
  empresa             text not null,
  estilo              text not null,
  foco                text not null,
  reacao_silencio     text not null,
  idioma              text not null default 'pt-PT',
  duracao_minutos     integer not null default 5,
  perguntas_previstas integer not null default 6,
  origem              text not null check (origem in ('gerado por IA', 'pré-definido')),
  data_geracao        timestamptz not null default now(),
  guiao               jsonb,          -- guião gerado com o perfil (desvio documentado no LEIAME do MVP)
  check (num_nonnulls(configuracao_id, sessao_id) = 1),
  unique (configuracao_id),
  unique (sessao_id)
);

create table public.pergunta_base (
  id                 uuid primary key default gen_random_uuid(),
  area               text not null check (area in ('técnica', 'não técnica')),
  ordem              integer not null,
  codigo             text not null,
  texto              text not null,
  segunda_formulacao text not null,
  unique (area, ordem)
);

create table public.pergunta (
  id                uuid primary key default gen_random_uuid(),
  sessao_id         uuid not null references public.sessao (id) on delete cascade,
  ordem             integer not null check (ordem >= 1),                                        -- RI08
  codigo            text,
  tipo              text not null check (tipo in ('abertura', 'principal', 'seguimento', 'fecho', 'despedida')),
  texto             text not null,
  texto_reformulado text,                                                                       -- RI09: uma só vez
  origem            text not null check (origem in ('gerado por IA', 'pré-definido')),
  pergunta_base_id  uuid references public.pergunta_base (id) on delete set null,
  latencia_ms       integer,
  instante          timestamptz not null default now(),
  unique (sessao_id, ordem)
);

create table public.reacao_silencio (
  id          uuid primary key default gen_random_uuid(),
  pergunta_id uuid not null references public.pergunta (id) on delete cascade,
  numero      integer not null check (numero in (1, 2)),                                        -- RI10
  nivel       text not null check (nivel in ('Baixa', 'Média', 'Alta')),
  texto       text not null,
  instante    timestamptz not null default now(),
  unique (pergunta_id, numero)
);

create table public.resposta (
  id                  uuid primary key default gen_random_uuid(),
  pergunta_id         uuid not null unique references public.pergunta (id) on delete cascade,
  texto               text,                                                                     -- null depois de apagar a transcrição (RI16)
  inicio              timestamptz not null default now(),
  duracao_segundos    integer not null default 0,
  percentagem_olhar   integer check (percentagem_olhar between 0 and 100),                      -- RI11
  pedido_reformulacao boolean not null default false
);

create table public.evento_sessao (
  id        uuid primary key default gen_random_uuid(),
  sessao_id uuid not null references public.sessao (id) on delete cascade,
  tipo      text not null check (tipo in ('pausa', 'retoma', 'falha do LLM', 'falha do avatar e voz', 'sem ligação', 'ligação reposta', 'permissão revogada')),
  instante  timestamptz not null default now(),
  detalhe   text
);

create table public.relatorio (
  id            uuid primary key default gen_random_uuid(),
  sessao_id     uuid not null unique references public.sessao (id) on delete cascade,          -- RI12
  estado        text not null check (estado in ('pendente', 'gerado', 'sem respostas')),
  nota_global   numeric(3, 1) check (nota_global between 0 and 10),
  proximo_passo text,
  tentativas    integer not null default 0,
  data_geracao  timestamptz,
  modelo_ia     text,
  versao_prompt text,
  check (estado <> 'gerado' or nota_global is not null)
);

create table public.avaliacao_parametro (
  id           uuid primary key default gen_random_uuid(),
  relatorio_id uuid not null references public.relatorio (id) on delete cascade,
  parametro    text not null check (parametro in ('contacto visual', 'clareza', 'estrutura das respostas', 'resposta a seguimentos')),
  nota         integer not null check (nota between 0 and 10),                                  -- RI13
  explicacao   text not null,
  unique (relatorio_id, parametro)
);

create table public.observacao (
  id           uuid primary key default gen_random_uuid(),
  relatorio_id uuid not null references public.relatorio (id) on delete cascade,
  tipo         text not null check (tipo in ('ponto forte', 'a melhorar')),
  texto        text not null,
  excerto      text,                                                                            -- null depois de apagar a transcrição (RI16)
  resposta_id  uuid references public.resposta (id) on delete set null
);

-- Contador de chamadas à IA por utilizador e por dia (RNF-S08, RNF-D06)
create table public.uso_ia (
  utilizador_id uuid not null references public.utilizador (id) on delete cascade,
  dia           date not null default current_date,
  entrevistas   integer not null default 0,
  chamadas      integer not null default 0,
  primary key (utilizador_id, dia)
);

create index on public.consentimento (utilizador_id);
create index on public.configuracao (utilizador_id);
create index on public.sessao (utilizador_id, data_inicio desc);
create index on public.pergunta (sessao_id);
create index on public.reacao_silencio (pergunta_id);
create index on public.evento_sessao (sessao_id);
create index on public.avaliacao_parametro (relatorio_id);
create index on public.observacao (relatorio_id);

-- =====================================================================
-- Conta: cria a linha do utilizador quando o Serviço de autenticação cria a conta
-- =====================================================================
create function public.criar_utilizador() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.utilizador (id_conta, email) values (new.id, new.email);
  return new;
end $$;

create trigger ao_criar_conta after insert on auth.users
  for each row execute function public.criar_utilizador();

-- Apagar a conta (RI22, RF-C06): apaga a conta no Serviço de autenticação; o resto sai em cascata
create function public.apagar_conta() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sem sessão iniciada'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- =====================================================================
-- Regras de acesso por linha (RI20, RF-C08, RNF-S05)
-- =====================================================================
alter table public.utilizador           enable row level security;
alter table public.consentimento        enable row level security;
alter table public.configuracao         enable row level security;
alter table public.sessao               enable row level security;
alter table public.perfil_entrevistador enable row level security;
alter table public.pergunta_base        enable row level security;
alter table public.pergunta             enable row level security;
alter table public.reacao_silencio      enable row level security;
alter table public.resposta             enable row level security;
alter table public.evento_sessao        enable row level security;
alter table public.relatorio            enable row level security;
alter table public.avaliacao_parametro  enable row level security;
alter table public.observacao           enable row level security;
alter table public.uso_ia               enable row level security;

create policy dono on public.utilizador for select using (id_conta = auth.uid());
create policy dono_atualiza on public.utilizador for update using (id_conta = auth.uid()) with check (id_conta = auth.uid());

create policy dono on public.consentimento for all
  using (utilizador_id = public.meu_utilizador()) with check (utilizador_id = public.meu_utilizador());
create policy dono on public.configuracao for all
  using (utilizador_id = public.meu_utilizador()) with check (utilizador_id = public.meu_utilizador());
create policy dono on public.sessao for all
  using (utilizador_id = public.meu_utilizador()) with check (utilizador_id = public.meu_utilizador());

create policy dono on public.perfil_entrevistador for all
  using (configuracao_id in (select id from public.configuracao where utilizador_id = public.meu_utilizador())
      or sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()))
  with check (configuracao_id in (select id from public.configuracao where utilizador_id = public.meu_utilizador())
      or sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()));

create policy dono on public.pergunta for all
  using (sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()))
  with check (sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()));
create policy dono on public.evento_sessao for all
  using (sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()))
  with check (sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()));
create policy dono on public.relatorio for all
  using (sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()))
  with check (sessao_id in (select id from public.sessao where utilizador_id = public.meu_utilizador()));

create policy dono on public.reacao_silencio for all
  using (pergunta_id in (select p.id from public.pergunta p join public.sessao s on s.id = p.sessao_id where s.utilizador_id = public.meu_utilizador()))
  with check (pergunta_id in (select p.id from public.pergunta p join public.sessao s on s.id = p.sessao_id where s.utilizador_id = public.meu_utilizador()));
create policy dono on public.resposta for all
  using (pergunta_id in (select p.id from public.pergunta p join public.sessao s on s.id = p.sessao_id where s.utilizador_id = public.meu_utilizador()))
  with check (pergunta_id in (select p.id from public.pergunta p join public.sessao s on s.id = p.sessao_id where s.utilizador_id = public.meu_utilizador()));

create policy dono on public.avaliacao_parametro for all
  using (relatorio_id in (select r.id from public.relatorio r join public.sessao s on s.id = r.sessao_id where s.utilizador_id = public.meu_utilizador()))
  with check (relatorio_id in (select r.id from public.relatorio r join public.sessao s on s.id = r.sessao_id where s.utilizador_id = public.meu_utilizador()));
create policy dono on public.observacao for all
  using (relatorio_id in (select r.id from public.relatorio r join public.sessao s on s.id = r.sessao_id where s.utilizador_id = public.meu_utilizador()))
  with check (relatorio_id in (select r.id from public.relatorio r join public.sessao s on s.id = r.sessao_id where s.utilizador_id = public.meu_utilizador()));

-- Catálogo de perguntas base: só leitura para quem tem sessão iniciada
create policy leitura on public.pergunta_base for select to authenticated using (true);

-- uso_ia: só se altera pela função registar_uso_ia
create policy dono on public.uso_ia for select using (utilizador_id = public.meu_utilizador());

-- =====================================================================
-- Funções usadas pela aplicação (correm com as permissões de quem chama,
-- por isso as regras de acesso por linha aplicam-se também aqui)
-- =====================================================================

-- Guarda ou atualiza uma configuração e o seu perfil (UC-002)
create function public.guardar_configuracao(dados jsonb) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_id uuid := coalesce(nullif(dados->>'id', '')::uuid, gen_random_uuid());
  v_perfil jsonb := dados->'perfil';
begin
  insert into configuracao (id, cargo, nivel, duracao, contexto, guardada, data_ultimo_uso)
  values (v_id, btrim(dados->>'cargo'), dados->>'nivel', coalesce((dados->>'duracao')::smallint, 5),
          nullif(btrim(coalesce(dados->>'contexto', '')), ''),
          coalesce((dados->>'guardada')::boolean, true), now())
  on conflict (id) do update
    set cargo = excluded.cargo, nivel = excluded.nivel, duracao = excluded.duracao, contexto = excluded.contexto,
        guardada = excluded.guardada, data_ultimo_uso = now();

  if v_perfil is not null and jsonb_typeof(v_perfil) = 'object' then
    delete from perfil_entrevistador where configuracao_id = v_id;     -- editar substitui o perfil (MD-01)
    insert into perfil_entrevistador (configuracao_id, nome, funcao, empresa, estilo, foco, reacao_silencio, idioma, origem, guiao)
    values (v_id, v_perfil->>'nome', v_perfil->>'funcao', v_perfil->>'empresa', v_perfil->>'estilo',
            v_perfil->>'foco', v_perfil->>'reacaoSilencio', case when v_perfil->'guiao'->>'idioma' = 'en' then 'en-GB' else 'pt-PT' end,
            coalesce(v_perfil->>'origem', 'pré-definido'), v_perfil->'guiao');
  end if;
  return v_id;
end $$;

-- Atualiza o relatório de uma sessão (DSS-03; RI12 a RI15, RI17)
create function public.guardar_relatorio(p_sessao uuid, dados jsonb) returns void
language plpgsql security invoker set search_path = public as $$
declare
  v_rel uuid;
  v_estado text := dados->>'estado';
  v_par jsonb;
  v_obs jsonb;
  v_apagada timestamptz;
begin
  select transcricao_apagada_em into v_apagada from sessao where id = p_sessao;
  if not found then raise exception 'sessão não encontrada'; end if;
  if v_apagada is not null and v_estado = 'gerado' then
    raise exception 'a transcrição foi apagada: o relatório já não pode ser gerado (RI17)';
  end if;

  update relatorio
     set estado = v_estado,
         tentativas = coalesce((dados->>'tentativas')::int, tentativas),
         nota_global = (dados->>'notaGlobal')::numeric,
         proximo_passo = dados->>'proximoPasso',
         data_geracao = case when v_estado = 'gerado' then now() else data_geracao end,
         modelo_ia = dados->>'modeloIA',
         versao_prompt = dados->>'versaoPrompt'
   where sessao_id = p_sessao and estado <> 'gerado'            -- RI15: um relatório gerado não volta atrás
  returning id into v_rel;
  if v_rel is null then return; end if;

  if v_estado = 'gerado' then
    delete from avaliacao_parametro where relatorio_id = v_rel;
    delete from observacao where relatorio_id = v_rel;
    for v_par in select * from jsonb_array_elements(coalesce(dados->'parametros', '[]'::jsonb)) loop
      insert into avaliacao_parametro (relatorio_id, parametro, nota, explicacao)
      values (v_rel, v_par->>'parametro', (v_par->>'nota')::int, v_par->>'explicacao');
    end loop;
    for v_obs in select * from jsonb_array_elements(coalesce(dados->'observacoes', '[]'::jsonb)) loop
      insert into observacao (relatorio_id, tipo, texto, excerto, resposta_id)
      values (v_rel, v_obs->>'tipo', v_obs->>'texto', nullif(v_obs->>'excerto', ''),
              (select r.id from resposta r join pergunta p on p.id = r.pergunta_id
                where p.sessao_id = p_sessao and nullif(v_obs->>'excerto', '') is not null
                  and position(lower(v_obs->>'excerto') in lower(coalesce(r.texto, ''))) > 0
                limit 1));
    end loop;
  end if;
end $$;

-- Guarda uma sessão completa no fim da entrevista (UC-001), numa só transação.
-- É idempotente: se a sessão já existe, não faz nada (a fila do telemóvel pode reenviar, RNF-F01).
create function public.guardar_sessao(dados jsonb) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_sessao uuid := (dados->>'id')::uuid;
  v_cfg jsonb := dados->'configuracao';
  v_cfg_id uuid := nullif(dados->>'configuracaoId', '')::uuid;
  v_perfil jsonb := dados->'perfil';
  v_perg jsonb;
  v_reac jsonb;
  v_ev jsonb;
  v_resp jsonb;
  v_pid uuid;
begin
  if exists (select 1 from sessao where id = v_sessao) then return v_sessao; end if;

  -- RI18: uma configuração não guardada existe só ligada à sua sessão
  if v_cfg_id is not null and not exists (select 1 from configuracao where id = v_cfg_id) and v_cfg is not null then
    insert into configuracao (id, cargo, nivel, duracao, contexto, guardada, data_ultimo_uso)
    values (v_cfg_id, btrim(v_cfg->>'cargo'), v_cfg->>'nivel', coalesce((v_cfg->>'duracao')::smallint, 5), nullif(btrim(coalesce(v_cfg->>'contexto', '')), ''),
            coalesce((v_cfg->>'guardada')::boolean, false), now());
  elsif v_cfg_id is not null then
    update configuracao set data_ultimo_uso = now() where id = v_cfg_id;
  end if;

  insert into sessao (id, configuracao_id, data_inicio, data_fim, tempo_entrevista, estado, modo, motivo_fim, camara_ativa, transcricao_apagada_em)
  values (v_sessao, v_cfg_id, (dados->>'dataInicio')::timestamptz, (dados->>'dataFim')::timestamptz,
          least(600, greatest(0, coalesce((dados->>'tempoEntrevista')::int, 0))), dados->>'estado',
          coalesce(dados->>'modo', 'normal'), dados->>'motivoFim', coalesce((dados->>'camaraAtiva')::boolean, false),
          (dados->>'transcricaoApagadaEm')::timestamptz);   -- a transcrição pode ter sido apagada enquanto estava na fila

  -- RI07: cópia do perfil usado
  if v_perfil is not null and jsonb_typeof(v_perfil) = 'object' then
    insert into perfil_entrevistador (sessao_id, nome, funcao, empresa, estilo, foco, reacao_silencio, idioma, origem, guiao)
    values (v_sessao, v_perfil->>'nome', v_perfil->>'funcao', v_perfil->>'empresa', v_perfil->>'estilo',
            v_perfil->>'foco', v_perfil->>'reacaoSilencio', case when v_perfil->'guiao'->>'idioma' = 'en' then 'en-GB' else 'pt-PT' end,
            coalesce(v_perfil->>'origem', 'pré-definido'), v_perfil->'guiao');
  end if;

  for v_perg in select * from jsonb_array_elements(coalesce(dados->'perguntas', '[]'::jsonb)) loop
    insert into pergunta (sessao_id, ordem, codigo, tipo, texto, texto_reformulado, origem, latencia_ms, instante)
    values (v_sessao, (v_perg->>'ordem')::int, v_perg->>'codigo', v_perg->>'tipo', v_perg->>'texto',
            v_perg->>'textoReformulado', coalesce(v_perg->>'origem', 'pré-definido'),
            (v_perg->>'latenciaMs')::int, coalesce((v_perg->>'instante')::timestamptz, now()))
    returning id into v_pid;

    for v_reac in select * from jsonb_array_elements(coalesce(v_perg->'reacoes', '[]'::jsonb)) loop
      insert into reacao_silencio (pergunta_id, numero, nivel, texto, instante)
      values (v_pid, (v_reac->>'numero')::int, v_reac->>'nivel', v_reac->>'texto', coalesce((v_reac->>'instante')::timestamptz, now()));
    end loop;

    v_resp := v_perg->'resposta';
    if v_resp is not null and jsonb_typeof(v_resp) = 'object' then
      insert into resposta (pergunta_id, texto, inicio, duracao_segundos, percentagem_olhar, pedido_reformulacao)
      values (v_pid, v_resp->>'texto', coalesce((v_resp->>'inicio')::timestamptz, now()),
              coalesce((v_resp->>'duracaoSegundos')::int, 0), (v_resp->>'percentagemOlhar')::int,
              coalesce((v_resp->>'pedidoReformulacao')::boolean, false));
    end if;
  end loop;

  for v_ev in select * from jsonb_array_elements(coalesce(dados->'eventos', '[]'::jsonb)) loop
    insert into evento_sessao (sessao_id, tipo, instante, detalhe)
    values (v_sessao, v_ev->>'tipo', coalesce((v_ev->>'instante')::timestamptz, now()), v_ev->>'detalhe');
  end loop;

  -- RI12: o relatório nasce quando a sessão termina
  insert into relatorio (sessao_id, estado, tentativas)
  values (v_sessao, case when coalesce(dados->'relatorio'->>'estado', 'pendente') = 'gerado' then 'pendente'
                         else coalesce(dados->'relatorio'->>'estado', 'pendente') end,
          coalesce((dados->'relatorio'->>'tentativas')::int, 0));
  if dados->'relatorio'->>'estado' = 'gerado' then
    perform guardar_relatorio(v_sessao, dados->'relatorio');
  end if;
  return v_sessao;
end $$;

-- Apagar a transcrição de uma sessão (RF-G02; RI16, RI17)
create function public.apagar_transcricao(p_sessao uuid) returns void
language plpgsql security invoker set search_path = public as $$
begin
  update sessao set transcricao_apagada_em = now() where id = p_sessao and transcricao_apagada_em is null;
  if not found then return; end if;
  update resposta set texto = null where pergunta_id in (select id from pergunta where sessao_id = p_sessao);
  update pergunta set texto_reformulado = null where sessao_id = p_sessao;
  update observacao set excerto = null where relatorio_id in (select id from relatorio where sessao_id = p_sessao);
  update relatorio set estado = 'sem respostas' where sessao_id = p_sessao and estado = 'pendente';
end $$;

-- Uma sessão em JSON, com perguntas, respostas, reações, eventos e relatório
create function public.sessao_json(p_sessao uuid) returns jsonb
language sql stable security invoker set search_path = public as $$
  select jsonb_build_object(
    'id', s.id,
    'configuracaoId', s.configuracao_id,
    'configuracao', (select jsonb_build_object('id', c.id, 'cargo', c.cargo, 'nivel', c.nivel, 'duracao', c.duracao, 'contexto', c.contexto, 'guardada', c.guardada)
                       from configuracao c where c.id = s.configuracao_id),
    'dataInicio', s.data_inicio, 'dataFim', s.data_fim, 'tempoEntrevista', s.tempo_entrevista,
    'estado', s.estado, 'modo', s.modo, 'motivoFim', s.motivo_fim, 'camaraAtiva', s.camara_ativa,
    'transcricaoApagadaEm', s.transcricao_apagada_em,
    'perfil', (select jsonb_build_object('nome', p.nome, 'funcao', p.funcao, 'empresa', p.empresa, 'estilo', p.estilo,
                       'foco', p.foco, 'reacaoSilencio', p.reacao_silencio, 'origem', p.origem, 'guiao', p.guiao)
                 from perfil_entrevistador p where p.sessao_id = s.id),
    'perguntas', coalesce((select jsonb_agg(jsonb_build_object(
        'ordem', q.ordem, 'codigo', q.codigo, 'tipo', q.tipo, 'texto', q.texto, 'textoReformulado', q.texto_reformulado,
        'origem', q.origem, 'latenciaMs', q.latencia_ms, 'instante', q.instante,
        'reacoes', coalesce((select jsonb_agg(jsonb_build_object('numero', r.numero, 'nivel', r.nivel, 'texto', r.texto, 'instante', r.instante) order by r.numero)
                               from reacao_silencio r where r.pergunta_id = q.id), '[]'::jsonb),
        'resposta', (select jsonb_build_object('texto', a.texto, 'inicio', a.inicio, 'duracaoSegundos', a.duracao_segundos,
                              'percentagemOlhar', a.percentagem_olhar, 'pedidoReformulacao', a.pedido_reformulacao)
                       from resposta a where a.pergunta_id = q.id)
      ) order by q.ordem) from pergunta q where q.sessao_id = s.id), '[]'::jsonb),
    'eventos', coalesce((select jsonb_agg(jsonb_build_object('tipo', e.tipo, 'instante', e.instante, 'detalhe', e.detalhe) order by e.instante)
                          from evento_sessao e where e.sessao_id = s.id), '[]'::jsonb),
    'relatorio', (select jsonb_build_object(
        'estado', r.estado, 'notaGlobal', r.nota_global, 'proximoPasso', r.proximo_passo, 'tentativas', r.tentativas,
        'dataGeracao', r.data_geracao, 'modeloIA', r.modelo_ia, 'versaoPrompt', r.versao_prompt,
        'parametros', coalesce((select jsonb_agg(jsonb_build_object('parametro', v.parametro, 'nota', v.nota, 'explicacao', v.explicacao))
                                  from avaliacao_parametro v where v.relatorio_id = r.id), '[]'::jsonb),
        'observacoes', coalesce((select jsonb_agg(jsonb_build_object('tipo', o.tipo, 'texto', o.texto, 'excerto', o.excerto))
                                   from observacao o where o.relatorio_id = r.id), '[]'::jsonb))
      from relatorio r where r.sessao_id = s.id)
  )
  from sessao s where s.id = p_sessao
$$;

-- Tudo o que a aplicação precisa ao arrancar (E03, E08, E12)
create function public.carregar_dados() returns jsonb
language sql stable security invoker set search_path = public as $$
  select jsonb_build_object(
    'conta', (select jsonb_build_object('email', u.email, 'dataCriacao', u.data_criacao) from utilizador u where u.id_conta = auth.uid()),
    'consentimento', (select jsonb_build_object('versao', c.versao_texto, 'dataAceitacao', c.data_aceitacao)
                        from consentimento c where c.data_revogacao is null order by c.data_aceitacao desc limit 1),
    'configuracoes', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'cargo', c.cargo, 'nivel', c.nivel, 'duracao', c.duracao, 'contexto', coalesce(c.contexto, ''),
        'perfil', (select jsonb_build_object('nome', p.nome, 'funcao', p.funcao, 'empresa', p.empresa, 'estilo', p.estilo,
                            'foco', p.foco, 'reacaoSilencio', p.reacao_silencio, 'origem', p.origem, 'guiao', p.guiao)
                     from perfil_entrevistador p where p.configuracao_id = c.id))
        order by coalesce(c.data_ultimo_uso, c.data_criacao) desc)
      from configuracao c where c.guardada), '[]'::jsonb),
    'sessoes', coalesce((select jsonb_agg(public.sessao_json(s.id) order by s.data_inicio desc) from sessao s), '[]'::jsonb)
  )
$$;

-- Limites de uso (RNF-S08: 10 entrevistas por dia; RNF-D06: chamadas à IA controladas).
-- Chamada pela função de IA antes de cada pedido ao modelo. Devolve falso se o limite foi atingido.
create function public.registar_uso_ia(p_operacao text) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_utilizador uuid := public.meu_utilizador();
  v_linha uso_ia%rowtype;
begin
  if v_utilizador is null then return false; end if;
  insert into uso_ia (utilizador_id) values (v_utilizador) on conflict do nothing;
  select * into v_linha from uso_ia where utilizador_id = v_utilizador and dia = current_date for update;
  if p_operacao = 'perfil' and v_linha.entrevistas >= 10 then return false; end if;
  if v_linha.chamadas >= 200 then return false; end if;
  update uso_ia
     set chamadas = chamadas + 1,
         entrevistas = entrevistas + case when p_operacao = 'perfil' then 1 else 0 end
   where utilizador_id = v_utilizador and dia = current_date;
  return true;
end $$;

-- Devolve a entrevista contada por registar_uso_ia quando o perfil não chegou a ser gerado
-- (IA indisponível, resposta inválida ou recusada): as novas tentativas e o "Tentar novamente" não gastam o limite.
-- As chamadas continuam contadas (limite de 200 por dia). Só a chave de serviço, usada pela função ia no
-- servidor, a pode executar: se o utilizador a pudesse chamar, repunha o próprio limite.
create function public.devolver_uso_ia(p_conta uuid) returns void
language sql security definer set search_path = public as $$
  update uso_ia set entrevistas = entrevistas - 1
   where utilizador_id = (select id from utilizador where id_conta = p_conta)
     and dia = current_date and entrevistas > 0
$$;
revoke execute on function public.devolver_uso_ia(uuid) from public, anon, authenticated;
grant execute on function public.devolver_uso_ia(uuid) to service_role;

-- Permissões das tabelas: os projetos novos do Supabase já não as dão por omissão (3 dez 2026).
-- Quem tem sessão iniciada lê e escreve; as regras de acesso por linha acima limitam cada pessoa aos seus dados
-- (no uso_ia só há regra de leitura, por isso o utilizador não consegue alterar o próprio limite). O "anon" não recebe nada.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Permissões: só quem tem sessão iniciada usa as funções
revoke execute on function public.guardar_configuracao(jsonb), public.guardar_sessao(jsonb), public.guardar_relatorio(uuid, jsonb),
  public.apagar_transcricao(uuid), public.sessao_json(uuid), public.carregar_dados(), public.apagar_conta(),
  public.registar_uso_ia(text) from public, anon;
grant execute on function public.guardar_configuracao(jsonb), public.guardar_sessao(jsonb), public.guardar_relatorio(uuid, jsonb),
  public.apagar_transcricao(uuid), public.sessao_json(uuid), public.carregar_dados(), public.apagar_conta(),
  public.registar_uso_ia(text) to authenticated;

-- =====================================================================
-- Dados de referência: catálogo de perguntas base (modo de recurso quando o LLM falha, RF-20)
-- O mesmo conteúdo está na aplicação (js/conteudo.js) para funcionar sem ligação.
-- =====================================================================
insert into public.pergunta_base (area, ordem, codigo, texto, segunda_formulacao) values
  ('técnica', 1, 'P1', 'Fale-me de si e do seu percurso até aqui, em menos de um minuto.', 'Claro. Conte-me o que estudou, o que fez de mais relevante e o que procura agora.'),
  ('técnica', 2, 'P2', 'Porque se candidatou a esta vaga e não a outra empresa?', 'Com certeza. O que o atraiu nesta vaga e nesta empresa em particular?'),
  ('técnica', 3, 'P3', 'Fale-me de uma situação em que teve de resolver um conflito numa equipa. O que fez e qual foi o resultado?', 'Claro. Pense num momento em que discordou de um colega sobre a forma de fazer um trabalho. Conte-me o que aconteceu, o que fez e como terminou.'),
  ('técnica', 4, 'P4', 'Descreva um erro que tenha cometido num projeto. Como o detetou e o que mudou depois disso?', 'Com certeza. Lembre-se de algo que correu mal num trabalho por causa de uma decisão sua. O que aprendeu com isso?'),
  ('técnica', 5, 'P5', 'Imagine que recebe uma tarefa com um prazo que considera irrealista. O que faz?', 'Com certeza. O seu chefe pede-lhe uma funcionalidade para sexta-feira, mas o senhor estima que precisa de duas semanas. Qual é o primeiro passo que dá?'),
  ('técnica', 6, 'P6', 'Que tecnologia aprendeu recentemente por iniciativa própria e como a aplicou?', 'Claro. Que ferramenta ou linguagem aprendeu sozinho no último ano? Onde a usou?'),
  ('técnica', 7, 'P7', 'Qual considera ser o seu principal ponto a melhorar enquanto programador?', 'Com certeza. Se pudesse melhorar já uma coisa na forma como trabalha, qual seria?'),
  ('técnica', 8, '8', 'Para terminar: tem alguma pergunta para mim?', 'Claro. Há alguma coisa sobre a vaga ou a equipa que queira saber?'),
  ('não técnica', 1, 'P1', 'Fale-me de si e do seu percurso até aqui, em menos de um minuto.', 'Claro. Conte-me o que estudou, o que fez de mais relevante e o que procura agora.'),
  ('não técnica', 2, 'P2', 'Porque se candidatou a esta vaga e não a outra empresa?', 'Com certeza. O que o atraiu nesta vaga e nesta empresa em particular?'),
  ('não técnica', 3, 'P3', 'Fale-me de uma situação em que teve de resolver um conflito numa equipa. O que fez e qual foi o resultado?', 'Claro. Pense num momento em que discordou de um colega sobre a forma de fazer um trabalho. Conte-me o que aconteceu, o que fez e como terminou.'),
  ('não técnica', 4, 'P4', 'Descreva um erro que tenha cometido num projeto. Como o detetou e o que mudou depois disso?', 'Com certeza. Lembre-se de algo que correu mal num trabalho por causa de uma decisão sua. O que aprendeu com isso?'),
  ('não técnica', 5, 'P5', 'Imagine que recebe uma tarefa com um prazo que considera irrealista. O que faz?', 'Com certeza. A sua chefia pede-lhe um trabalho para sexta-feira, mas estima que precisa de duas semanas. Qual é o primeiro passo que dá?'),
  ('não técnica', 6, 'P6', 'Que competência desenvolveu recentemente por iniciativa própria e como a aplicou?', 'Claro. Que competência nova aprendeu sozinho no último ano? Onde a usou?'),
  ('não técnica', 7, 'P7', 'Qual considera ser o seu principal ponto a melhorar enquanto profissional?', 'Com certeza. Se pudesse melhorar já uma coisa na forma como trabalha, qual seria?'),
  ('não técnica', 8, '8', 'Para terminar: tem alguma pergunta para mim?', 'Claro. Há alguma coisa sobre a vaga ou a equipa que queira saber?');
