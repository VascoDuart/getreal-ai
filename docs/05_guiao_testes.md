# P6 - Guião dos testes exploratórios com colegas
### GetReal AI - Aula 07 (Prototipagem funcional de baixa fidelidade)

**Objetivo.** Observar colegas a usar o protótipo (`prototipo/index.html`) nos percursos principais. O objetivo é encontrar problemas de compreensão e de interação antes de passar à alta fidelidade. Os problemas encontrados alimentam o registo e a versão 2 do protótipo (P7).

**Tipo de teste.** Exploratório e qualitativo, com o participante a pensar em voz alta. O protótipo é de baixa fidelidade e as respostas da IA são simuladas. Avalia-se a interação, não o realismo do avatar.

---

## 1. Perguntas a que o teste deve responder

| N.º | Pergunta | Decisão de projeto que se testa | Tarefa |
|---|---|---|---|
| Q1 | O participante percebe o que é gravado e para quê, antes de aceitar? | Ecrã de consentimento E01 | T1 |
| Q2 | O participante percebe a diferença entre os níveis de agressividade e escolhe um de forma consciente? | Descrição do nível em E04 e perfil gerado em E05 | T1 |
| Q3 | O participante sabe corrigir a configuração depois de ver o entrevistador gerado? | "Editar" em E05 e regeneração do perfil | T1 |
| Q4 | As legendas logo abaixo do avatar e a dica de contacto visual são notadas e compreendidas? | Mockup v2 | T2 |
| Q5 | O participante encontra a pausa e o fim da entrevista, e a confirmação ao terminar é útil e não incómoda? | Botão único "Pausar/Continuar" e "Terminar" sempre visível | T2 |
| Q6 | A reação ao silêncio é percebida como ajuda (Baixa) ou como pressão realista (Alta)? O rótulo "Dica" é notado? | Silêncio ao fim de 8 s; saída da personagem na Baixa | T3 |
| Q7 | O participante descobre que pode pedir para reformular uma pergunta por voz, sem botão? | Reformulação por voz anunciada em E05 | T3 |
| Q8 | O participante compreende as notas por parâmetro e sabe contestar uma nota? | Relatório E07 e "Contestar avaliação" | T4 |
| Q9 | O participante percebe o que fica depois de apagar a gravação e a transcrição? | Diálogo de confirmação e estado "dados apagados" | T4 |
| Q10 | Quando a IA falha, o participante percebe o que aconteceu e escolhe a alternativa? | Modo legendas e relatório pendente | T5 |

## 2. Participantes e papéis

- **Participantes:** 4 a 5 colegas, identificados apenas como P1 a P5.
  - Procurar pelo menos um perfil próximo de cada persona: alguém que nunca fez uma entrevista de emprego (Mariana) e alguém com formação técnica que já fez ou vai fazer entrevistas para júnior (Diogo).
  - Não devem ter participado na construção do protótipo.
- **Facilitador** (um elemento do grupo):
  - lê o guião e apresenta as tarefas;
  - opera o painel de controlo: carrega em "Responder" quando o participante acaba de falar e provoca as falhas;
  - não ajuda, a não ser que o participante esteja bloqueado há mais de 1 minuto.
- **Observador** (o outro elemento): preenche a folha de observação (Anexo A), cronometra cada tarefa e anota citações.
- **Duração:** 30 a 35 minutos por sessão.

## 3. Material e preparação

**Material**
- Portátil com o protótipo aberto no Chrome ou no Edge, em ecrã completo. O telefone fica do lado do participante e o painel de controlo do lado do facilitador.
  - Se possível, usar um segundo monitor para o painel ou tapá-lo durante as tarefas.
  - Em janelas estreitas, o painel aparece por baixo do telefone: desliza a página para o usar.
- Folha de observação (Anexo A) e questionário (Anexo B), uma cópia por participante.
- Cronómetro (telemóvel do observador).

**Antes de cada sessão (lista de verificação)**
1. No painel, clicar em "Limpar" no registo de eventos.
2. Confirmar que o "Modo rápido" está **desligado** e que o Serviço LLM está em **Normal**.
3. Confirmar que o "Silêncio automático ao fim de 8 s" está **desligado**. O protótipo não ouve o participante: com o silêncio automático ligado, uma resposta longa seria tratada como silêncio. Só se liga em T3.
4. Desligar as "Respostas automáticas": nos testes com participantes é o facilitador que marca o fim de cada resposta com "Responder" (R).
5. Clicar em "F1 Primeira utilização" (repõe o estado inicial).
6. Ter o Anexo A pronto, com o código do participante (P1 a P5).

**Depois de cada sessão**
1. No painel, clicar em "Copiar registo" e guardar o texto em `docs/testes/registo_Pn.txt`.
2. Juntar o Anexo A e o Anexo B preenchidos. Passar os problemas para o registo de problemas (Anexo C, base do P7) no mesmo dia.

## 4. Introdução (ler ao participante)

> Obrigado por participares. Estamos a desenvolver o GetReal AI, uma aplicação para treinar entrevistas de emprego com um entrevistador virtual que fala e reage em tempo real.
>
> O que vais ver é um protótipo de baixa fidelidade: o entrevistador é um desenho simples e as respostas da IA são simuladas. Estamos a testar o protótipo, não a ti: não há respostas certas nem erradas, e qualquer dificuldade que tenhas é útil para nós.
>
> Vou pedir-te algumas tarefas. Enquanto as fazes, tenta pensar em voz alta: diz o que estás a procurar, o que esperas que aconteça e o que te surpreende. Quando o entrevistador fizer uma pergunta, responde em voz alta como numa entrevista real. Eu vou simular o resto da aplicação.
>
> Não gravamos som nem imagem desta sessão: só tomamos notas, sem o teu nome. Podes parar quando quiseres. Tens alguma dúvida antes de começarmos?

## 5. Tarefas

Cada tarefa tem o texto a ler ao participante, o ponto de partida, as ações do facilitador no painel, o critério de sucesso e o que observar. No fim de cada tarefa, o participante responde à pergunta de facilidade (Anexo B, SEQ).

### T1 - Primeira utilização e configurar o entrevistador (F1, UC1) · cerca de 6 min

**Ler ao participante:**
> Imagina que tens uma entrevista para programador júnior daqui a uma semana e acabaste de instalar a aplicação. Prepara uma entrevista de treino com um entrevistador exigente, que te faça perguntas sobre situações reais de trabalho em equipa. Para quando estiveres pronto para começar.

- **Ponto de partida:** E01, depois de clicar em "F1 Primeira utilização".
- **Facilitador:** nada no painel. Os pedidos de permissão aparecem no próprio telefone.
- **Sucesso:** chegar a E05 com o nível Alta e um contexto sobre perguntas comportamentais. Variante: chegar primeiro com outro nível e corrigir com "Editar".
- **Observar:**
  - Lê o consentimento ou passa logo à frente? Abre "Saber mais"?
  - Percebe porque é pedida a câmara?
  - Usa a sugestão de cargo ou escreve à mão?
  - Lê a descrição dos níveis? Que nível escolhe primeiro e porquê?
  - Usa os atalhos de contexto?
  - Repara no cartão "O teu entrevistador"? Usa "Editar"?
- **Perguntas no fim:** "O que achas que muda entre os níveis Baixa, Média e Alta?"; "O que te disse o cartão do entrevistador?"

### T2 - Fazer a entrevista, pausar e terminar (F1 e F2, UC2) · cerca de 7 min

**Ler ao participante:**
> Começa a entrevista e responde em voz alta às duas ou três primeiras perguntas. A meio, imagina que alguém te bate à porta: interrompe a entrevista e retoma-a depois. Depois disso, termina a entrevista quando quiseres.

- **Ponto de partida:** E05, no fim de T1. Se T1 não terminou, usar "Ir para ecrã: E05".
- **Facilitador:** clicar em "Responder" (ou carregar na tecla **R**) sempre que o participante acabar de responder. Não carregar em mais nada.
- **Sucesso:** responder a pelo menos duas perguntas, pausar e retomar sem ajuda, e terminar a entrevista confirmando no diálogo.
- **Observar:**
  - Para onde olha enquanto o entrevistador fala: avatar, legendas ou dica?
  - Lê a dica do contacto visual?
  - Percebe quando deve começar a responder (indicador "a ouvir")?
  - Encontra "Pausar" à primeira? Percebe que o tempo parou?
  - Hesita no diálogo "Terminar a entrevista?" ou acha-o desnecessário?
- **Perguntas no fim:** "Como sabias que era a tua vez de falar?"; "O que achaste do lugar das legendas?"; "O diálogo ao terminar ajudou ou atrapalhou?"

### T3 - Ficar em silêncio e pedir ajuda (F3, UC2) · cerca de 6 min

**Ler ao participante:**
> Vamos ver o que acontece quando bloqueias. Na próxima pergunta, finge que não sabes o que dizer e fica calado até acontecer alguma coisa. Depois, se não perceberes alguma pergunta, tenta resolver isso como farias numa entrevista real.

- **Ponto de partida:** clicar em "F3 Silêncio" (pergunta sobre conflito, nível Alta).
- **Facilitador:**
  1. Ligar o "Silêncio automático ao fim de 8 s". Nível Alta: deixar o silêncio automático atuar duas vezes. O entrevistador pressiona e depois avança.
  2. Clicar outra vez em "F3 Silêncio", escolher o nível **Baixa** e pedir de novo ao participante que fique calado. O entrevistador sai da personagem e dá uma dica.
  3. Se o participante pedir em voz alta para repetir ou reformular, clicar em "Pedir reformulação" (tecla **F**). Se não o fizer sozinho, perguntar no fim se sabia que podia.
  4. No fim da tarefa, desligar o "Silêncio automático".
- **Sucesso:** o participante consegue explicar a diferença entre as duas reações. É um sucesso adicional se pedir a reformulação sem ajuda.
- **Observar:**
  - Reação à pressão da Alta: desconforto, riso, sensação de realismo?
  - Repara no rótulo "Dica" na Baixa?
  - Percebe que o entrevistador saiu da personagem?
  - Lembra-se do aviso sobre a reformulação no ecrã de resumo?
- **Perguntas no fim:** "Qual das duas reações preferiste e porquê?"; "Sabias que podias pedir para reformular a pergunta? Como descobriste?"; "8 segundos pareceu-te pouco, bem ou muito?"

### T4 - Relatório, contestar uma nota e apagar dados (F4, UC3) · cerca de 7 min

**Ler ao participante:**
> A entrevista terminou e tens o relatório. Diz-me em que foste melhor e em que deves melhorar. Imagina que achas injusta a nota de Estrutura das respostas, porque na pergunta sobre o conflito disseste como acabou: tenta fazer alguma coisa sobre isso. No fim, apaga a gravação desta entrevista e encontra-a no histórico.

- **Ponto de partida:** clicar em "F4 Relatório".
- **Facilitador:** nada no painel.
- **Sucesso:** resumir um ponto forte e uma área a melhorar; contestar a nota e ver a nota revista; apagar com confirmação; encontrar a sessão no histórico.
- **Observar:**
  - Percebe a escala (de 0 a 10) e a nota global?
  - Lê as explicações por parâmetro?
  - Encontra "Contestar avaliação"? Percebe "Revista" e "Antes: 5"?
  - Entende que, depois de apagar, ficam só as notas?
  - Encontra o histórico a partir do Início?
- **Perguntas no fim:** "Confiarias nesta nota? O que te faria confiar mais?"; "Depois de apagares, o que achas que ficou guardado?"

### T5 - Quando a IA falha (estados de indisponibilidade) · cerca de 4 min

**Ler ao participante:**
> Vamos fazer uma última entrevista curta. Responde à primeira pergunta. Se acontecer alguma coisa estranha, decide o que farias.

- **Ponto de partida:** "Ir para ecrã: E06".
- **Facilitador:**
  1. Depois da primeira resposta, clicar em "Falha avatar e voz (E06)". Observar a escolha do participante: modo legendas ou terminar.
  2. Quando o participante tocar em "Terminar" e o diálogo de confirmação estiver aberto, clicar em "Falha persistente" no Serviço LLM. Depois de confirmar, o relatório fica indisponível. Se o LLM falhar antes, durante a entrevista, aparece outro diálogo de indisponibilidade.
  3. No fim da tarefa, voltar a pôr o Serviço LLM em "Normal".
- **Sucesso:** o participante explica, por palavras suas, o que aconteceu em cada falha e o que pode fazer. Por exemplo: "continuo só com legendas", "o relatório vem depois e fica no histórico".
- **Observar:**
  - Lê a faixa ou ignora-a?
  - Percebe o modo legendas?
  - Fica preocupado com a perda das respostas?
  - Clica em "Tentar novamente" ou em "Ver no histórico"?

## 6. Conversa final · cerca de 4 min

1. O que te pareceu mais útil na aplicação? E o que mais te confundiu?
2. Usarias o GetReal AI para preparar uma entrevista real? O que te faria usá-lo mais vezes?
3. Houve algum momento em que não sabias o que fazer a seguir?
4. Se pudesses mudar uma coisa, o que seria?
5. Preencher o Anexo B (perguntas finais).

Agradecer e lembrar que os dados são anónimos.

## 7. Métricas e critérios

| Métrica | Como se recolhe | Uso |
|---|---|---|
| Conclusão da tarefa | Sem ajuda / com ajuda / não concluída (Anexo A) | Identificar os percursos problemáticos |
| Tempo por tarefa | Cronómetro do observador; hora no registo de eventos | Comparar com as durações previstas |
| Hesitações e erros | Anotados pelo observador, por ecrã | Localizar o problema no ecrã |
| Facilidade percebida | SEQ de 1 a 7 depois de cada tarefa (Anexo B) | Tarefa com média abaixo de 5 é prioritária |
| Citações | Frases ditas a pensar em voz alta | Evidência para o registo de problemas |

**Gravidade dos problemas** (escala de Nielsen, usada no Anexo C e no P7):

| Valor | Significado |
|---|---|
| 0 | Não é um problema de usabilidade |
| 1 | Cosmético: corrigir só se houver tempo |
| 2 | Menor: atrasa ou confunde, mas o participante resolve sozinho |
| 3 | Maior: o participante precisa de ajuda ou faz um erro com consequências |
| 4 | Catastrófico: impede a conclusão da tarefa; corrigir antes da versão 2 |

## 8. Cuidados

- O tema é treino de competências, não ansiedade nem saúde mental. Se um participante falar de nervosismo, registar como observação sobre a experiência, sem explorar o tema.
- Só se usam dados fictícios. O protótipo não usa câmara nem microfone reais.
- O contacto visual não pode ser medido neste protótipo. Q4 avalia só se a dica é notada e compreendida.
- O facilitador não explica a interface durante as tarefas. Se tiver de ajudar, anota a ajuda dada.

---

## Anexo A - Folha de observação (uma por participante)

**Participante:** P__ · **Data:** ____ · **Facilitador:** ____ · **Observador:** ____ · **Perfil:** ☐ sem experiência de entrevistas ☐ com experiência ☐ formação técnica

| Tarefa | Início | Fim | Conclusão (sem ajuda / com ajuda / não) | Ajudas dadas | Hesitações e erros (ecrã) | Citações |
|---|---|---|---|---|---|---|
| T1 Configurar | | | | | | |
| T2 Entrevista | | | | | | |
| T3 Silêncio | | | | | | |
| T4 Relatório | | | | | | |
| T5 Falhas | | | | | | |

**Respostas às perguntas de investigação (Q1 a Q10):** notas livres, uma linha por pergunta.

## Anexo B - Questionário

**Depois de cada tarefa (SEQ):** "No geral, quão fácil ou difícil foi esta tarefa?"

| Tarefa | 1 Muito difícil | 2 | 3 | 4 | 5 | 6 | 7 Muito fácil |
|---|---|---|---|---|---|---|---|
| T1 | | | | | | | |
| T2 | | | | | | | |
| T3 | | | | | | | |
| T4 | | | | | | | |
| T5 | | | | | | | |

**No fim (de 1, discordo totalmente, a 5, concordo totalmente)**
1. Percebi sempre o que a aplicação estava a fazer.
2. Senti que controlava a entrevista (pausar, terminar, pedir reformulação).
3. A reação do entrevistador ao meu silêncio pareceu-me útil.
4. Percebi como foi calculada a minha nota.
5. Confio que os meus dados são tratados com cuidado.

## Anexo C - Registo de problemas (base do P7)

| N.º | Tarefa | Ecrã / estado | Problema observado | Evidência (citação, evento do registo) | Participantes afetados | Gravidade (0 a 4) | Proposta de alteração |
|---|---|---|---|---|---|---|---|
| U01 | | | | | _ de 5 | | |
