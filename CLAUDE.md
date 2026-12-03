# CLAUDE.md - GetReal AI (fase atual: Meta 3, Aula 12 - MVP funcional)

Trabalho de grupo de Análise de Requisitos (MEI, ISEC Coimbra, 2026/27): João Pedro Cardoso (2022140762) e Vasco Duarte (2022143729). Contexto completo em `CONTEXTO.md`.

## Regras permanentes
- Português de Portugal em todos os ficheiros e respostas. Sem travessões: usar sempre "-".
- **Fase atual (Meta 3):** o MVP em `mvp/` é funcional: conta, persistência (Supabase ou browser), IA real e gratuita (Ollama no computador do João) e voz do browser. Ver a secção "Meta 3" no fim deste ficheiro, `mvp/LEIAME.md` e `docs/12_verificacao_mvp.md`.
- O protótipo da Meta 2 (`prototipo/`) fica como foi entregue: IA simulada com conteúdo pré-definido, sem backend. Não o alterar; as mudanças vão para `mvp/`.
- Interface com acabamento limpo e consistente com o mockup aprovado (v2): avatar em formas simples, sem fotografias.
- Trabalho a dois no repositório GitHub `VascoDuart/getreal-ai`: um branch e um PR por tarefa, nunca diretamente no `main`; perguntar antes de cada commit, push ou PR. Commits sem a IA como coautora. Nunca escrever chaves, palavras-passe nem tokens no repositório.
- Redesign "A claro" (2 dez 2026, proposto pelo João, a confirmar com o Vasco): no MVP, o entrevistador ocupa o topo do ecrã de entrevista como numa videochamada (o espaço do vídeo fotorrealista, representado por uma figura simples) e a interface passa a clara por omissão. Tokens na secção "Tokens do redesign A claro". O protótipo da Meta 2 mantém o estilo escuro.
- Estilo visual decidido pelo grupo (4 nov 2026, revisto no MVP pelo redesign "A claro"): manter as cores e o avatar em formas simples do mockup v2, em vez dos tons de cinzento e das caixas com X previstos no CONTEXTO.md. Na Meta 2 justificou-se como baixa fidelidade de conteúdo e interação (sem fotografia, IA simulada, sem backend); no MVP mantém-se o avatar simples, com IA real (desvio justificado em `docs/12_verificacao_mvp.md`).
- Nas respostas no chat, ser breve; o conteúdo vai para os ficheiros.
- Depois de cada pedido do utilizador que produza ou altere conteúdo, ou que registe uma decisão do grupo, acrescentar uma linha a `docs/registo_ia.md` (n.º, texto integral do pedido, contribuição da IA, ficheiros criados ou alterados). Pedidos de esclarecimento ou de verificação sem alterações não entram no registo (o registo é apresentado ao docente).
- Não centrar o produto em ansiedade ou saúde mental (indicação do docente): foco em treino de competências.

## Resumo do projeto
GetReal AI é uma aplicação móvel de simulação de entrevistas de emprego com um entrevistador virtual (avatar fotorrealista com voz, gerado por IA) que pergunta e reage em tempo real e mantém pressão realista mesmo quando o utilizador fica em silêncio. MVP: entrevista Júnior/Estágio, no telemóvel, sem óculos de realidade virtual.

- Personas: Diogo Fernandes, 23 (primária; forte na técnica, bloqueia nas perguntas comportamentais; agressividade média/alta) e Mariana Costa, 21 (secundária; primeira entrevista, pratica em inglês; agressividade baixa).
- Atores: Utilizador (primário); Serviço LLM e Serviço de avatar e voz (secundários, sistemas externos).
- Compromisso central (i* SR): o realismo do avatar em tempo real penaliza latência real, custo e privacidade; a aposta é reduzir a latência percebida com animações de espera.
- RGPD: voz e vídeo são dados sensíveis; exigem consentimento e opção de apagar gravação e transcrição.

## Casos de uso do MVP (DCU simplificado, sem include/extend)
1. **Configurar oponente de IA** - escolher cargo, nível de agressividade e contexto opcional; confirmar e guardar. Alternativa: reutilizar uma configuração guardada.
2. **Realizar simulação de entrevista** (core) - o avatar faz a pergunta (LLM + avatar/voz, com animação de espera), o utilizador responde por voz dentro de uma janela com temporizador, com legendas; pausar/continuar; terminar. Alternativas: silêncio prolongado (agressividade baixa: o avatar sai da personagem e dá uma dica; alta: mantém a personagem e pressiona, ex.: "Preciso de um exemplo concreto."); fim antecipado; falha de serviço externo (informar, tentar de novo, terminar de forma controlada preservando a transcrição); permissões de câmara/microfone revogadas (pausar ou terminar).
3. **Receber relatório de feedback** - pontos fortes, áreas a melhorar e nota por parâmetro (ex.: contacto visual, clareza, estrutura); exportar/partilhar; apagar gravação e transcrição (RGPD).

## Decisões de interface (mockup v2 aprovado, `mockup_ecra_entrevista/`)
Referência: `capturas/3_Entrevista_v2.png` (390x844, 2x) e `Entrevista_v2.dc.html`.
- Entrevistador do peito para cima, num cartão colado ao topo (o olhar do utilizador fica junto da câmara frontal). Na v2 não há miniatura da câmara do utilizador.
- Sobre o cartão: temporizador à esquerda (ícone de cronómetro, "05:00" em monoespaçada) e indicador de estado à direita ("Entrevistador · a falar", com ponto colorido).
- Legendas imediatamente por baixo do avatar, num cartão com o rótulo "LEGENDAS", não no fundo do ecrã.
- Dica discreta por baixo das legendas: "Mantém o olhar no entrevistador: o contacto visual conta para o relatório final."
- Um único botão Pausar/Continuar (sem menu "⋮", que existia na v1) mais um botão Terminar sempre visível, ambos fixos no fundo.
- Estado em pausa: sobreposição escurecida no cartão do avatar com "Entrevista em pausa" e "O tempo e a gravação estão parados"; o botão passa a "Continuar" com ícone de reprodução e o estado a "Em pausa" (a captura 4 ainda mostra "Pausar"; seguir a lógica do componente).
- Estilo escuro tipo videochamada. Relatório final com nota por parâmetro, incluindo contacto visual.

### Tokens do redesign A claro (MVP, 2 dez 2026)
- Fundo `#F4F6F8`; cartões `#FFFFFF` / `#F7F8FA`; contornos `#E3E7EC` / `#D5DAE0`; zona do vídeo `#D7DCE1`.
- Texto principal `#0E1116`; texto secundário `#5B6472`.
- Acento `#0B7A71` com texto branco (o `#2EC4B6` não chega a 4,5:1 sobre branco); tempo restante e avisos `#A85A00`; perigo `#B42318` (texto) e `#D92D20` (botão Terminar).
- E06: vídeo do entrevistador em toda a largura no topo (500 px; 360 px enquanto ouve a resposta), legendas, dica e botões numa folha branca com cantos de cima de 28 px; botões em pílula ("Pausar" escuro, "Terminar" vermelho).

### Tokens visuais do mockup (Meta 2 e protótipo)
- Fundo `#0E1116`; cartões `#171D26` / `#121822`; contornos `#263142` / `#3A4556`.
- Texto principal `#EEF1F6`; texto secundário `#A9B3C2`.
- Acento (botão principal, rótulos, ponto de estado) `#2EC4B6`; temporizador `#F2A65A`.
- Terminar: fundo `#2A1A1A`/`#2C2420`, contorno `#6B3A36`, texto `#FF9A8A`.
- Tipografia: Figtree (texto) e JetBrains Mono (temporizador). Raios: cartão do avatar 34px, cartões 18-20px, pílulas 999px.

## Histórico: plano da Meta 2 (Aula 07)
Protótipo navegável de baixa fidelidade, em HTML (em vez de Figma; confirmar com a docente, plano B: Figma), que simula os principais percursos, as interações com a IAG (entrada, resultado, correção ou reformulação) e os estados (carregamento, ausência de resultados, erro, indisponibilidade da IAG, confirmação de ações), com testes exploratórios e registo de problemas.

Sequência: P0 contexto; P1 ecrãs (`docs/01_ecras.md`); P2 navegação e fluxos (`docs/02_navegacao.md`); P3 interações com a IA e estados (`docs/03_interacoes_estados.md`); P4 protótipo (`prototipo/index.html`, com painel de controlo para fluxos e estados); P5 verificação com Playwright; P6 guião de testes; P7 problemas e versão 2; P8 relatório PDF com secção "Utilização de IA".

Fluxos: F1 primeira utilização até ao fim da entrevista; F2 pausa, retoma e terminação com confirmação; F3 silêncio com agressividade baixa e alta; F4 relatório, reformulação de uma avaliação e apagar dados.

## Decisões de P3 (detalhe em `docs/03_interacoes_estados.md`)
- Janela de resposta: 8 s sem voz conta como silêncio prolongado; no 2.º silêncio passa-se à pergunta seguinte.
- Nível "Média": o entrevistador simplifica a pergunta sem sair da personagem.
- O temporizador não conta durante "a pensar", na pausa e nos diálogos.
- Se o Serviço LLM falhar, a alternativa são as perguntas base; se o Serviço de avatar e voz falhar, a alternativa é o modo legendas. Se o relatório não puder ser gerado, fica "Relatório pendente" no histórico.
- O utilizador pede a reformulação da pergunta por voz (no MVP também há o botão "Reformular pergunta"). O "Contestar avaliação" da Meta 2 foi retirado.

## Protótipo (P4, `prototipo/`)
- HTML, CSS e JS sem dependências; abre com duplo clique em `index.html` ou com `python -m http.server 8765 --directory prototipo` (configuração "prototipo" em `.claude/launch.json`). No Mac, usar `python3` em vez de `python` (configuração "prototipo-mac").
- Conteúdo simulado da IA só em `js/conteudo.js`; lógica em `js/app.js`. Qualquer alteração de texto deve ficar igual em `docs/03_interacoes_estados.md`.
- Painel de controlo para o facilitador; parâmetros `?fluxo=F1..F4`, `?ecra=E01..E08`, `?rapido=1`, `?demo=1` (entrevista completa automática), `?manual=1` (desliga as respostas automáticas); por omissão as respostas simuladas são automáticas (2,5 s depois de cada pergunta) e aparecem nas legendas; o relógio da entrevista usa o tempo real decorrido; ganchos de teste `window.GETREAL`, `data-ecra`, `data-estado`.

## Ecrã inicial E03 (proposta C, 4 nov 2026)
- Com relatório: "Último treino" (anel com a nota; abre o relatório) e "Próximo foco" (parâmetro com a nota mais baixa, textos em `C.focos`) com "Treinar este ponto" (repete a configuração do último treino; E05 mostra a linha "Foco").
- "Nova entrevista" e "N configurações guardadas" (folha com "Usar"). Sem relatório: boas-vindas com três passos.

## Verificação (P5, `testes/`)
- Playwright com o Chrome do sistema: `cd testes && npx playwright test` (45 testes, abertos com `?manual=1`; capturas em `docs/capturas_prototipo/`). Relatório em `docs/04_verificacao.md`.
- Depois de alterar o protótipo, voltar a correr os testes e atualizar as capturas.

## Decisões do grupo sobre o fecho da meta (4 nov 2026)
- A docente aceita o protótipo em HTML em vez dos wireframes no Figma.
- Os testes exploratórios com colegas e o P7 (registo de problemas de utilizadores e versão 2) não são necessários; o guião (`docs/05_guiao_testes.md`) fica preparado.
- O relatório da Meta 2 segue o formato do relatório da Aula 03 (Anexo A3 da entrega da Fase I): HTML gerado em PDF pelo Chrome, letras Calibri/Cambria, capa com rótulo, rodapé "GetReal AI · Relatório Meta 2" e secção "Contribuições de IA e prompts" com prompts editados na forma e a coluna "Refinamento e decisão do grupo".
- Relatório: editar `relatorio/relatorio_meta2.html` e gerar o PDF com `node relatorio/gerar_pdf.js` (usa o Playwright de `testes/node_modules`). Rever a paginação depois de cada alteração.

## Meta 3 (Fase III): documentos e decisões
- Aula 09: `docs/06_diagramas_sequencia.md` (diagramas em `docs/diagramas_sequencia/`). Aula 10: `docs/07_modelo_dominio.md` (diagramas em `docs/modelo_dominio/`). Conta e gravação: `docs/08_conta_e_gravacao.md` (diagramas em `docs/conta/`, mockups em `docs/conta/ecras/`).
- Diagramas em Mermaid dentro dos documentos; gerar imagens com `node docs/gerar_mermaid.js <documento> <pasta>` (se a CDN falhar, variável `MERMAID_JS` com uma cópia local de mermaid.min.js). Mockups da conta: `node docs/conta/ecras/gerar_ecras.js`.
- D1 (identificação): conta com e-mail e palavra-passe, gerida por um serviço de autenticação externo; sessão iniciada no dispositivo; caso de uso UC-004 Gerir conta; ecrãs E09 Boas-vindas e entrar, E10 Criar conta, E11 Recuperar palavra-passe, E12 Conta. Sem modo convidado nem login social no MVP.
- D2 (gravação, decidido pelo grupo): o áudio e o vídeo não se guardam; a voz é transcrita pelo reconhecimento de voz do browser (revisão de 25 nov 2026: no Chrome o áudio vai à Google só para transcrever; consentimento v3) e o contacto visual é medido no telemóvel. "Apagar gravação e transcrição" passa a "Apagar transcrição". Só texto e métricas vão para o servidor e para o Serviço LLM.
- Numeração dos casos de uso (igual à ficha da Fase II): UC-001 Realizar simulação de entrevista, UC-002 Configurar oponente de IA, UC-003 Receber relatório de feedback, UC-004 Gerir conta. Fichas completas, catálogo de requisitos funcionais (RF-01 a RF-36, RF-C01 a RF-C09, RF-G01, RF-G02), objetivos O1 a O6 e rastreabilidade em `docs/09_casos_de_uso.md`. DCU versão 3 em `docs/casos_de_uso/` (`node docs/casos_de_uso/gerar_dcu.js`).
- Aula 11: `docs/10_rnf_anti_personas.md` (catálogo de requisitos não funcionais RNF-D, F, U, A, S, P, C, M e Q, com critérios mensuráveis; anti-personas AP1 a AP6; coerência entre RF e RNF). Decisões: idade mínima de 16 anos ao criar conta (E10); filtro de conteúdo antes da síntese de voz; relatório com a frase "Relatório de treino. Não é uma avaliação de recrutamento."
- Aula 12 (MVP funcional em `mvp/`, guia em `mvp/LEIAME.md`): conta, persistência (Supabase ou browser), IA real gratuita com Ollama (por omissão `qwen3:8b` sem raciocínio, decidido a 25 nov 2026; a Edge Function `ia` reencaminha para o portátil do grupo por um túnel), voz do browser, contacto visual medido no telemóvel. Sem "Contestar avaliação". Servidor local: `node mvp/servidor-local.mjs` (`--ia-teste --porta 8081` para os testes de ponta a ponta em `mvp/testes/e2e_browser.js`). Testes: `node mvp/testes/teste_ia_nucleo.mjs` e `node mvp/testes/teste_schema.mjs`.
- O servidor de IA (Ollama, `servidor-local.mjs` e o túnel) corre no computador do João.
- Acesso à IA nos testes de usabilidade (decisão T3, 2 dez 2026, a confirmar pelo grupo): plano principal pelo link do Netlify e pela função `ia` do Supabase, com `GETREAL_IA_TOKEN` no servidor; plano de recurso, só se o site não estiver publicado, pelo túnel direto sem palavra secreta, aberto só durante cada sessão. Detalhe em `mvp/LEIAME.md`.
- Repositório: GitHub `VascoDuart/getreal-ai` (privado). Nunca usar a conta com "Haupper" no nome; commits sem a IA como coautora.
- Testes de usabilidade da Aula 12 (5 participantes, tarefas T1 a T7, SUS, folhas de registo): `docs/11_testes_usabilidade.md`.
- Verificação do MVP (arquitetura DS-C2, desvios, cobertura dos RF e estado dos 45 RNF, o que falta medir): `docs/12_verificacao_mvp.md`. Entrevista em inglês com "Entrevista em inglês" no contexto (RF-03); filtro de conteúdo no núcleo da IA (RNF-Q01).
