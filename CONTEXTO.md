# CONTEXTO - GetReal AI (leia isto primeiro)

Trabalho de grupo de Análise de Requisitos (MEI, ISEC Coimbra, 2026/27): João Pedro Cardoso (2022140762) e Vasco Duarte (2022143729).

## Projeto
GetReal AI: aplicação móvel de simulação de entrevistas de emprego com um entrevistador virtual (avatar fotorrealista com voz, gerado por IA). MVP: entrevista Júnior/Estágio, sem óculos de realidade virtual. O docente pediu para não centrar o projeto em ansiedade ou saúde mental.

## Casos de uso do MVP (DCU simplificado: só atores, casos de uso e associações; sem include/extend)
Atores: Utilizador (primário); Serviço LLM e Serviço de avatar e voz (secundários, sistemas externos).
1. Configurar oponente de IA: cargo, nível de agressividade, contexto opcional; reutilizar configuração guardada.
2. Realizar simulação de entrevista (core): perguntas do avatar, resposta por voz, legendas, temporizador, pausar/continuar, terminar. Silêncio prolongado: o avatar reage conforme a agressividade (baixa: sai da personagem e dá dica; alta: mantém a personagem e pressiona).
3. Receber relatório de feedback: pontos fortes, áreas a melhorar, nota por parâmetro (ex.: contacto visual, clareza, estrutura); exportar/partilhar; apagar gravação e transcrição (RGPD).
Ficheiros: metas_anteriores/dcu_3_casos_uso.md, UC_Realizar_simulacao_de_entrevista.docx, diagrama_*.svg, cenarios_uso_core.md.

## Decisões de interface já tomadas (mockup v2, pasta mockup_ecra_entrevista/)
- Entrevistador do peito para cima, colado ao topo (olhar do utilizador junto da câmara frontal).
- Legendas imediatamente por baixo do avatar, não no fundo do ecrã.
- Um único botão Pausar/Continuar (sem menu) mais um botão Terminar sempre visível.
- Estilo escuro tipo videochamada. Nota por parâmetro no relatório final, incluindo contacto visual.

## Regras de estilo
Português de Portugal. Sem travessões (usar "-"). Prompts de IA em tom formal e profissional. Personas com avatares ilustrados, sem fotografias reais.

## Regra do docente sobre IA (Aula 04)
A IA pode ser usada, mas o relatório deve identificar as contribuições geradas por IA, incluindo os prompts utilizados e os respetivos refinamentos. Ver metas_anteriores/registo_ia_getreal_ai.html.

## Meta atual: Aula 07 - Prototipagem funcional de baixa fidelidade (29 de outubro de 2026)
Objetivo: protótipo navegável que simule os principais percursos do utilizador.
Tarefas: 1) identificar ecrãs para os casos de uso do MVP; 2) estrutura de navegação e transições; 3) wireframes de baixa fidelidade no Figma; 4) ligar ecrãs com interações; 5) simular os principais fluxos; 6) representar interações com a IAG (entrada de dados, resultados, correção ou reformulação); 7) estados: carregamento, ausência de resultados, erro, indisponibilidade da IAG, confirmação de ações; 8) testes exploratórios com colegas; 9) registo de problemas de usabilidade e alterações.
O protótipo é funcional ao nível da interação; a resposta da IA pode ser simulada, sem backend.
Resultado: protótipo navegável de baixa fidelidade com validação exploratória.

## Estado e plano
- Decidido: fazer o protótipo em HTML de baixa fidelidade (tons de cinzento, avatar e câmara como caixas com X) em vez de Figma. Confirmar com a docente que é aceite; plano B: wireframes no Figma com o conteúdo definido nas fases 1 a 3.
- Sequência de trabalho: P0 contexto e levantamento; P1 ecrãs (docs/01_ecras.md); P2 navegação e fluxos F1 a F4 (docs/02_navegacao.md); P3 interações com a IA e estados (docs/03_interacoes_estados.md); P4 construir protótipo (prototipo/index.html, com painel de controlo para fluxos e estados); P5 verificar com Playwright; P6 guião de testes; P7 problemas e versão 2; P8 relatório PDF com secção "Utilização de IA".
- Fluxos: F1 primeira utilização até ao fim da entrevista; F2 pausa, retoma e terminação com confirmação; F3 silêncio com agressividade baixa e alta; F4 relatório, reformulação de uma avaliação e apagar dados.
- Manter docs/registo_ia.md: por cada pedido, número, texto integral do prompt, resultado, ficheiros e decisão do grupo.
- Poupar uso: respostas curtas no chat, conteúdo nos ficheiros.

## Capturas do mockup
As imagens renderizadas estão em mockup_ecra_entrevista/capturas/ (390x844, 2x): 1 pergunta v1, 2 a meio v1, 3 entrevista v2 (referência aprovada), 4 v2 em pausa. Abre-as como imagens antes de definir o estilo visual.
