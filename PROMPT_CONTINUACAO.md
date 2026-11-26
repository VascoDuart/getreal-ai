# Prompt para continuar o projeto GetReal AI noutra sessão do Claude

Copiar tudo o que está abaixo da linha e colar como primeira mensagem numa sessão nova do Claude Code, aberta na pasta do repositório clonado.

---

Vou continuar o projeto de grupo **GetReal AI** (Análise de Requisitos, MEI, ISEC Coimbra, 2026/27). Somos dois: João Pedro Cardoso (eu) e Vasco Duarte. Até agora o trabalho foi feito noutra sessão do Claude, com o Vasco. Preciso que retomes a partir do estado atual do repositório.

## 1. Antes de fazeres qualquer coisa, lê por esta ordem

1. `CLAUDE.md`: regras permanentes e todas as decisões do grupo. Segue-as sempre.
2. `CONTEXTO.md`: contexto do produto.
3. `docs/12_verificacao_mvp.md`: o que o MVP implementa, como foi construído, o estado de cada requisito e a tabela "O que falta medir, e quem".
4. `mvp/LEIAME.md`: como correr e publicar o MVP.
5. `docs/11_testes_usabilidade.md`: guia dos testes com 5 utilizadores.
6. As últimas linhas de `docs/registo_ia.md` (da 24 à 31), para perceberes os pedidos mais recentes.

Depois de leres, faz-me um resumo de 10 linhas do estado do projeto e do que me cabe fazer. **Não alteres nada antes de eu confirmar.**

O enunciado da Fase III está em PDF (`Projecto - Fase III 26-27.pdf`); eu passo-to se for preciso.

## 2. Regras que não podes quebrar

- **Língua:** português de Portugal em todos os ficheiros e respostas. Sem travessões: usar sempre "-".
- **Registo de IA:** depois de cada pedido meu que crie ou altere conteúdo, ou que registe uma decisão do grupo, acrescenta uma linha a `docs/registo_ia.md` com:
  - o n.º seguinte (o último é o 31);
  - o texto integral do meu pedido;
  - a contribuição da IA;
  - os ficheiros criados ou alterados.

  Este registo é entregue à docente.
- **Commits:** em meu nome, **sem a IA como coautora**. Nunca acrescentes "Co-Authored-By: Claude" nem "Generated with Claude Code" a commits, PRs ou issues.
- **Git:** somos dois a trabalhar no mesmo repositório.
  - Trabalha num branch novo por tarefa, nunca diretamente no `main`.
  - Abre um PR para o Vasco rever.
  - Pergunta-me antes de cada commit, push ou PR.
  - Antes de começar, faz sempre `git pull` no `main`.
- **Segredos:** nunca escrevas chaves, palavras-passe nem tokens no código nem no repositório. A chave "anon" do Supabase pode ir para o `mvp/js/config.js`, mas a "service_role" nunca. A palavra secreta do servidor de IA (`GETREAL_IA_TOKEN`) fica só em variáveis de ambiente e nos segredos do Supabase.
- **Contas:** não crias contas nem introduzes palavras-passe por mim; esses passos faço-os eu.

## 3. Estado do projeto (25 de novembro de 2026)

- **Repositório:** `VascoDuart/getreal-ai` (privado), branch `main`.
- **Aulas 09, 10 e 11 completas:**
  - diagramas de sequência: `docs/06_diagramas_sequencia.md`;
  - modelo de domínio: `docs/07_modelo_dominio.md`;
  - conta e gravação, com as decisões D1 e D2: `docs/08_conta_e_gravacao.md`;
  - casos de uso e rastreabilidade: `docs/09_casos_de_uso.md`;
  - requisitos não funcionais e anti-personas: `docs/10_rnf_anti_personas.md`.
- **Aula 12, MVP em `mvp/`:**
  - **Conta:** ecrãs E09 a E12.
  - **Persistência:** Supabase, com o esquema `mvp/supabase/schema.sql`, ou o browser no modo local.
  - **IA real e gratuita:** Ollama, modelo `qwen3:8b` (sem raciocínio) por omissão.
  - **Voz e olhar:** a voz do browser fala e transcreve; o olhar é medido no telemóvel com o MediaPipe.
  - **Recursos:** entrevista em inglês e filtro de conteúdo.
- **Testes, todos a passar:**
  - 25 do esquema SQL: `node mvp/testes/teste_schema.mjs`;
  - 9 da fala perante o silêncio: `node mvp/testes/teste_silencio.mjs`;
  - 50 do núcleo da IA: `node mvp/testes/teste_ia_nucleo.mjs`;
  - 65 de ponta a ponta no browser: `mvp/testes/e2e_browser.js`, com as instruções no próprio ficheiro.
- **Verificação dos 45 RNF:** 27 cumpridos, 7 em parte, 10 por medir, 1 por configurar.
- **Ainda não testado com serviços reais:** Ollama real, Supabase real e telemóveis reais.
- **Decisões recentes do grupo:**
  - o modelo de IA é gratuito (Ollama) e corre **no meu computador** (o servidor de IA do grupo);
  - a voz é transcrita pelo reconhecimento do browser (no Chrome, a Google recebe o áudio só para transcrever; decisão D2 revista, consentimento versão v3);
  - o "Contestar avaliação" foi retirado.

## 4. O que me cabe a mim (por esta ordem)

1. **Pôr o servidor de IA a correr no meu computador**, seguindo `mvp/LEIAME.md`, secção 1:
   - instalar o Ollama;
   - `ollama pull qwen3:8b`;
   - `npm install` na pasta `mvp`;
   - `node mvp/servidor-local.mjs`;
   - abrir `http://localhost:8080`.

   Ajuda-me a diagnosticar o que falhar. Se o meu computador não aguentar o modelo, avalia comigo um mais pequeno (ver `mvp/LEIAME.md`).
2. **Verificar o MVP com o modelo real.** Fazer 2 ou 3 entrevistas completas, em português e em inglês, e confirmar:
   - que o entrevistador e o relatório são gerados no formato certo;
   - que o texto está em português de Portugal (não do Brasil);
   - quanto tempo demoram, pelo campo `latenciaMs` e pelo tempo até ao relatório.

   Se o modelo falhar o formato ou escrever mal, propõe ajustes aos prompts em `mvp/supabase/functions/_shared/ia_nucleo.js`. Nesse caso, sobe a `VERSAO_PROMPT` e corre os testes do núcleo.
3. **Medições que estão a meu cargo** em `docs/12_verificacao_mvp.md`, secção 6:
   - RNF-D02, RNF-D04 e RNF-U07, com o Ollama real;
   - RNF-Q01: 30 sessões, incluindo o nível Alta, sem frases ofensivas nem perguntas ilegais;
   - RNF-S07: 20 tentativas de injeção de instruções no contexto e nas respostas.

   Ajuda-me a preparar e registar estes testes e a atualizar a tabela da secção 4 com os resultados.
4. **Túnel para o link público:**
   - `cloudflared tunnel --url http://localhost:8080`, com `GETREAL_IA_TOKEN` definido;
   - passar ao Vasco o endereço do túnel e a palavra secreta, para ele os pôr nos segredos do Supabase (`IA_URL` e `IA_TOKEN`).
5. **Testes de usabilidade:** eu sou o observador (Anexo A de `docs/11_testes_usabilidade.md`) e mantenho o servidor de IA ligado. Em T6, desligo-o para provocar o cenário de erro.

## 5. O que cabe ao Vasco (não faças, só para saberes)

- criar o projeto Supabase (região UE), correr o esquema, configurar a autenticação e publicar a função `ia`;
- preencher o `mvp/js/config.js` e publicar o site no Netlify;
- testar em telemóveis Android e iPhone (voz, câmara, texto a 200 %, 4G).

Depois, em conjunto: os 5 testes de usabilidade, o relatório final da Fase III (com o link aberto para o MVP) e a apresentação de 15 a 20 minutos a 3 de dezembro de 2026.

Começa pelo ponto 1 da secção 1: lê os ficheiros e faz-me o resumo.
