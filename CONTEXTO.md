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

## Meta atual: Meta 3 (Fase III), Aula 12 - MVP funcional (apresentação a 3 de dezembro de 2026)
Objetivo: MVP funcional em `mvp/` com conta, persistência (Supabase ou browser), IA real e gratuita (Ollama no computador do João), voz do browser e contacto visual medido no telemóvel.
Estado a 2 de dezembro de 2026:
- Aulas 09 a 11 completas (`docs/06` a `docs/10`); verificação do MVP em `docs/12_verificacao_mvp.md` (31 de 45 RNF cumpridos, 5 em parte, 0 não cumpridos; o RNF-D02 e o RNF-D04 cumprem-se com o prompt v8, medição de 3 dez); medição com o Ollama real e revisão em `docs/medicao_ia/` e `docs/14_revisao_medicao_ia.md`.
- Plano das tarefas que faltam, com os modelos do Claude a usar em cada uma: `docs/13_plano_proximos_passos.md` (publicar no Supabase e no Netlify, testes de usabilidade com 5 utilizadores, relatório final e apresentação).
- Guia do MVP (como correr e publicar): `mvp/LEIAME.md`. Testes de usabilidade: `docs/11_testes_usabilidade.md`.

## Histórico: Meta 2, Aula 07 - Prototipagem de baixa fidelidade (29 de outubro de 2026)
Foi feito em HTML (`prototipo/`, IA simulada, sem backend) e entregue; a docente aceitou o HTML em vez do Figma. Fica como foi entregue. Detalhe em `CLAUDE.md` e em `docs/01_ecras.md` a `docs/05_guiao_testes.md`.

## Regras de trabalho
- Manter `docs/registo_ia.md`: por cada pedido, número, texto integral do prompt, resultado e ficheiros.
- Poupar uso: respostas curtas no chat, conteúdo nos ficheiros.
- Estilo visual decidido pelo grupo (4 nov 2026): manter as cores e o avatar em formas simples do mockup v2 (ver `CLAUDE.md`), em vez dos tons de cinzento previstos antes.

## Capturas do mockup
As imagens renderizadas estão em mockup_ecra_entrevista/capturas/ (390x844, 2x): 1 pergunta v1, 2 a meio v1, 3 entrevista v2 (referência aprovada), 4 v2 em pausa. Abre-as como imagens antes de definir o estilo visual.
