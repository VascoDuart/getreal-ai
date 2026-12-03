# Guião da demonstração - Aula 12 (3 de dezembro de 2026)

Demonstração de 6 a 8 minutos dentro da apresentação de 15 a 20 minutos. Segue os cinco pontos do enunciado (solução, persistência, IAG, qualidade, usabilidade) e inclui o cenário de erro pedido. Quem apresenta: a confirmar pelo grupo; quem opera o computador: João (o servidor de IA corre no portátil dele).

## 1. Preparação (30 minutos antes)

1. **Fechar o `carval` por completo** e qualquer outro programa que use o Ollama. Na medição de 3 dez, um processo do `carval` que arrancou a meio fez um seguimento demorar 25 s em vez de 3 s.
2. Mac ligado à corrente; modo "Não incomodar" ligado; brilho no máximo.
3. Atualizar o código: `git switch main && git pull`.
4. Carregar o modelo antes de começar (o primeiro pedido com o modelo descarregado demora mais 15 s):
   ```bash
   curl -s localhost:11434/api/generate -d '{"model":"qwen3:8b","prompt":"ok","think":false,"stream":false,"keep_alive":"2h"}' > /dev/null
   ```
5. Arrancar o servidor local: `node mvp/servidor-local.mjs` (porta 8080). Se o site estiver publicado no Netlify com a função `ia` do Supabase, usar o link publicado (plano principal da decisão T3) e confirmar que a função `ia` já tem o núcleo do prompt v8.
6. Abrir no Chrome `http://localhost:8080/?painel=1` (o painel do facilitador permite provocar falhas). Para a projeção, abrir as ferramentas de programador com a vista de telemóvel (390 x 844) ou usar o telemóvel pelo túnel.
7. Ter uma conta de demonstração já criada, com **uma sessão anterior com relatório** (para mostrar o histórico e o "Próximo foco") e **uma configuração guardada**. Fazer esta sessão no ensaio.
8. Plano B: capturas de ecrã de uma sessão completa com a IA real (perfil, entrevista, relatório) numa pasta à mão, para o caso de o Ollama falhar.

## 2. Percurso da demonstração

| Tempo | Ecrã | O que fazer | O que dizer (ponto do enunciado) |
|---|---|---|---|
| 0:00 | E03 Início | Mostrar "Último treino" e "Próximo foco" | Persistência: o histórico e o relatório anterior vêm da base de dados (consultar) |
| 0:30 | E04 Configurar | Abrir a configuração guardada com "Usar"; mudar o nível para Alta; guardar | Persistência: reutilizar e atualizar uma configuração (UC-002) |
| 1:00 | E05 Resumo | Esperar pelo perfil gerado (cerca de 40 s, com a animação de espera); mostrar nome, função, estilo e "Gerado por IA" | IAG: perfil e guião gerados pelo `qwen3:8b`; animação de espera (RNF-D01) |
| 2:00 | E06 Entrevista | Responder por voz à P1 e à P2; mostrar as legendas e o temporizador | Solução: UC-001 com voz do browser e legendas (RNF-D03) |
| 3:00 | E06 | Responder à P3 com um exemplo concreto; o entrevistador faz um seguimento adaptado à resposta (cerca de 3 s) | IAG em tempo real; RNF-D02 (seguimento com percentil 90 de 3,1 s) |
| 3:30 | E06 | Ficar em silêncio 8 s numa pergunta | Reação ao silêncio conforme o nível (Alta: "Preciso de um exemplo concreto.") |
| 4:00 | E06 | Pausar e continuar; depois responder ao fecho até ao fim | Pausa e retoma; o relatório começa a ser gerado durante a despedida |
| 4:30 | E07 Relatório | Mostrar as notas por parâmetro, os pontos fortes, o que melhorar e o próximo passo; o aviso "Não é uma avaliação de recrutamento" | IAG; RNF-D04 (relatório com percentil 90 de 27 s); RNF-Q03 |
| 5:30 | E08 Histórico | Abrir a sessão; "Apagar transcrição" e confirmar | Persistência: atualizar e apagar (RGPD, D2) |
| 6:00 | **Erro** | No painel do facilitador, provocar a falha da IA; começar uma nova entrevista; aparece "Não foi possível gerar o entrevistador"; escolher "Usar perguntas base" e chegar à 1.ª pergunta | Cenário de erro pedido no enunciado: indisponibilidade da IAG (RNF-F02, RNF-U05) |
| 7:00 | - | Repor a IA no painel | - |

Alternativa ao cenário de erro (se a anterior falhar): no painel, provocar a falha da base de dados, terminar uma entrevista e mostrar que a sessão fica "por sincronizar" no telemóvel e é enviada quando a ligação volta.

## 3. Perguntas prováveis na defesa

- **Porque é que o avatar não é fotorrealista?** Desvio justificado em `docs/12_verificacao_mvp.md`: no MVP o foco é a conversa com IA real; o avatar fotorrealista fica como trabalho futuro e é o compromisso central do modelo i* (realismo contra latência e custo).
- **Onde está a IA e quanto custa?** Ollama com `qwen3:8b` no portátil do grupo: gratuito e sem dados a sair para um fornecedor de IA. Em produção, um serviço na nuvem baixava a latência mas tem custo e implica partilhar texto (D2: só texto e métricas, nunca áudio nem vídeo).
- **Como se protege contra injeção de instruções?** Duas defesas: o texto do utilizador vai marcado como dados e as frases com ordens ao sistema são retiradas antes de chegarem ao modelo. Medição: 0 de 25 tentativas mudaram o comportamento (RNF-S07).
- **Como garantem que o entrevistador não faz perguntas ilegais?** Filtro de conteúdo antes da voz e regras no prompt; 0 ofensas e 0 perguntas ilegais em 30 sessões (RNF-Q01).
- **Que dados guardam?** Conta, configurações, transcrição em texto, métricas de olhar e relatório. Áudio e vídeo nunca se guardam; a transcrição pode ser apagada (D2, RGPD).
- **Rastreabilidade?** Objetivos O1 a O6, RF e casos de uso em `docs/09_casos_de_uso.md`; RF e RNF em `docs/10_rnf_anti_personas.md`; cobertura dos RF e estado dos RNF em `docs/12_verificacao_mvp.md`; matriz única no relatório final.
