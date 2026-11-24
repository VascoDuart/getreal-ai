# Guião de apresentação - slides 7 a Síntese (Meta 2)

Apresentação: `GetReal_AI_Apresentacao_Meta2.pptx`. Este guião cobre os slides 7 (Validação), 8 (Registo de alterações), 9 (Utilização de IA) e a Síntese final.

**Tempo total previsto:** cerca de 6 minutos, mais perguntas.

| Slide | Tema | Tempo |
|---|---|---|
| 7 | Validação | 1 min 45 s |
| 8 | Registo de alterações | 1 min 45 s |
| 9 | Utilização de IA | 1 min 30 s |
| Síntese | Fecho e perguntas | 1 min |

**Dicas gerais**
- Fala para a turma e não para o ecrã: o slide mostra os números, tu explicas o que eles querem dizer.
- Em cada slide, aponta primeiro para o elemento grande (os números, a coluna da esquerda) e só depois para o pormenor.
- As frases em itálico abaixo são uma sugestão para dizer em voz alta. Não precisas de as decorar palavra a palavra.

---

## Slide 7 - Validação: "Testes automáticos e com utilizadores" (1 min 45 s)

**Mensagem principal:** o protótipo foi validado de duas formas, automaticamente e com pessoas, e as limitações são assumidas.

**Transição a partir do slide anterior (Ecrã inicial e painel de controlo)**
> *"Com o protótipo pronto, faltava saber se fazia o que tínhamos especificado. Validámo-lo de duas formas."*

**O que dizer**
1. **Os três números (aponta da esquerda para a direita).**
   > *"Escrevemos 45 testes automáticos com o Playwright. Estes testes clicam na interface como um utilizador faria. Corremos cada teste duas vezes, 90 execuções no total, e todas passaram. Além disso, dois colegas usaram o protótipo enquanto pensavam em voz alta."*
2. **O que foi verificado (aponta para a lista).**
   > *"Os testes automáticos percorrem os quatro fluxos, o ecrã inicial e a entrevista completa até ao relatório. Também confirmam cada estado com o texto que especificámos e tiram uma captura de cada um: são 46 capturas, que usámos no relatório. Em todos os estados verificam ainda regras gerais: que todos os botões têm um nome acessível, que nada sai do ecrã e que não há erros na consola."*
3. **Os testes com os colegas.**
   > *"Com os colegas seguimos um guião de cinco tarefas, que cobrem os três casos de uso e as falhas da IA. Por exemplo, configurar o entrevistador, ficar em silêncio numa pergunta ou lidar com o serviço de IA indisponível."*
   - Se puderes, acrescenta aqui uma coisa concreta que um dos colegas disse ou fez. Um exemplo real torna este ponto muito mais forte.
4. **Limitações (aponta para a caixa azul).**
   > *"Temos noção dos limites. Foram só dois colegas, por isso é uma validação exploratória e não permite conclusões gerais. O relatório simulado é igual para qualquer cargo, e o protótipo não usa câmara nem microfone reais."*

**Transição para o slide 8**
> *"Estes testes, e a nossa própria revisão, levaram a várias alterações."*

---

## Slide 8 - Registo de alterações: "O que mudou e porquê" (1 min 45 s)

**Mensagem principal:** cada alteração ao protótipo responde a um problema concreto, e sabemos de onde veio cada um.

**O que dizer**
1. **Como ler o slide.**
   > *"À esquerda está o problema e de onde veio; à direita, o que mudámos."*
2. **Linha 1, especificação.**
   > *"Os casos de uso só definiam o nível baixo e o nível alto de agressividade, e não diziam quanto tempo de silêncio contava. Definimos que, no nível médio, o entrevistador repete a pergunta de forma mais simples, e que o silêncio conta ao fim de 8 segundos."*
3. **Linhas 2 e 3, revisão do grupo (são o ponto mais importante do slide).**
   > *"Ao experimentar o protótipo, percebemos que não se via como responder à entrevista: o protótipo não ouve a voz, e o relatório citava frases que nunca tinham aparecido. Passámos a mostrar a resposta simulada nas legendas. Também vimos que, sem usar o painel, a entrevista ficava parada. Agora a resposta aparece sozinha dois segundos e meio depois de cada pergunta, e a entrevista chega ao relatório sem ajuda."*
4. **Linha 4, testes automáticos.**
   > *"Os testes encontraram botões e caixas de seleção pequenos demais para o toque, com 22 a 32 píxeis. Aumentámos todos para pelo menos 44 píxeis, como recomendam as WCAG 2.2."*
5. **Linha 5, ecrã inicial.**
   > *"Por fim, o ecrã inicial era uma lista pouco clara. Redesenhámo-lo para mostrar o último treino e o próximo ponto a treinar, que vem do relatório."*

**Transição para o slide 9**
> *"Muito deste trabalho foi feito com a ajuda de IA, e registámos tudo."*

---

## Slide 9 - Utilização de IA: "Contribuições da IA e decisões do grupo" (1 min 30 s)

**Mensagem principal:** a IA ajudou a produzir, mas as decisões foram do grupo, e está tudo registado.

**O que dizer**
1. **Os três números.**
   > *"Registámos 11 pedidos à IA sobre o protótipo e os requisitos. Para cada um guardámos o prompt, o que a IA produziu e o que decidimos. Usámos o Claude Code com dois modelos, o Sonnet 5.5 e o Opus 5.5. O trabalho ficou organizado em cinco documentos de apoio: ecrãs, navegação, interações com a IA e estados, verificação e guião de testes."*
2. **Decisões do grupo (escolhe duas e desenvolve; as outras basta lê-las).**
   > *"A IA propôs, mas as decisões foram nossas. Escolhemos construir o protótipo em HTML em vez de wireframes no Figma, para as interações se comportarem como numa aplicação. E no ecrã inicial a IA propôs quatro desenhos diferentes; escolhemos o que mostra o próximo passo a partir do relatório, porque liga o fim de uma entrevista ao início da seguinte."*
3. **Registo completo.**
   > *"Os prompts completos estão no registo de utilização de IA, entregue com o relatório."*

**Transição para a Síntese**
> *"Para terminar, uma síntese."*

---

## Síntese: "Do caso de uso ao protótipo navegável" (1 min)

**Mensagem principal:** o percurso completo, o maior desafio e os próximos passos, numa frase cada.

**O que dizer**
1. **As seis etapas (passa o dedo pela fila, sem parar em cada uma).**
   > *"Nesta meta fomos dos casos de uso aos ecrãs, à navegação, às interações com a IA, aos estados, ao protótipo e à validação."*
2. **Resultado.**
   > *"O resultado é um protótipo navegável dos três casos de uso, com a IA simulada e 45 testes automáticos."*
3. **Maior desafio.**
   > *"O maior desafio foi mostrar respostas, silêncios e falhas de uma IA que, no protótipo, não existe: tudo tinha de parecer real sem nenhum serviço por trás."*
4. **Próximos passos.**
   > *"A seguir queremos testar com mais utilizadores e ligar serviços reais de LLM e de avatar e voz."*
5. **Fecho.**
   > *"Obrigado. Estamos disponíveis para perguntas."*

---

## Perguntas prováveis e respostas curtas

| Pergunta | Resposta sugerida |
|---|---|
| Porque é que usaram HTML em vez do Figma? | Num protótipo em HTML, as interações com a IA, o temporizador, a pausa e os erros comportam-se como na aplicação. Assim conseguimos testá-los automaticamente. A baixa fidelidade está no conteúdo: o entrevistador é um desenho simples e a IA é simulada. |
| Se a IA é simulada, o que é que o protótipo prova? | Prova o percurso e a interação: o que o utilizador vê, o que pode fazer e o que acontece quando a IA demora ou falha. A qualidade das respostas da IA fica para quando ligarmos os serviços reais. |
| Porquê 8 segundos de silêncio? | É um valor de partida para o protótipo. Ainda tem de ser validado com mais utilizadores e pode mudar por nível de agressividade. |
| O que fazem os testes automáticos que um teste manual não faz? | Repetem sempre os mesmos passos sem esquecer nenhum, verificam todos os estados de cada vez que mudamos alguma coisa e guardam uma captura de cada ecrã. Foi assim que encontrámos os botões pequenos demais. |
| Dois colegas chegam? | Não chegam para conclusões gerais, e dizemo-lo nas limitações. Servem como validação exploratória, para encontrar os problemas mais evidentes antes de testar com mais pessoas. |
| Como garantem que o trabalho é vosso e não da IA? | Todas as decisões estão registadas com o prompt, o que a IA propôs e o que decidimos. Em vários casos rejeitámos ou alterámos o que foi proposto, por exemplo ao escolher um de quatro desenhos para o ecrã inicial. |
| Porquê 44 píxeis? | As WCAG 2.2 exigem pelo menos 24 píxeis e recomendam 44 para alvos de toque. Seguimos a recomendação, que é mais confortável num telemóvel. |
