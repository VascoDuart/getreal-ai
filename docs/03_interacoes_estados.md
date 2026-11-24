# P3 - Interações com a IA generativa e estados do sistema
### GetReal AI - Aula 07 (Prototipagem funcional de baixa fidelidade)

**Base:** `docs/01_ecras.md` (ecrãs E01 a E08) e `docs/02_navegacao.md` (transições T01 a T33 e fluxos F1 a F4). Uma configuração guardada inclui o perfil gerado, por isso reutilizá-la (T09) não volta a chamar a IA.

**Convenções de texto**
- A interface fala com o utilizador por "tu" ("Mantém o olhar...", "Tenta novamente").
- O entrevistador fala com formalidade, na terceira pessoa ("Fale-me de...", "Pode dar um exemplo?"). Também é assim quando sai da personagem para dar uma dica.
- Os textos são curtos, com uma ideia por frase. Os botões usam verbos no infinitivo ("Tentar novamente", "Terminar").
- Todo o conteúdo da IA é pré-definido e o protótipo não tem backend. O painel de controlo do protótipo (P4) simula as ações do utilizador por voz (responder, ficar em silêncio, pedir reformulação) e as falhas dos serviços.

**Decisões que fecham os pontos em aberto de P1**
- **Janela de resposta:** abre quando o entrevistador acaba de falar. Ao fim de **8 segundos sem voz**, conta como silêncio prolongado. No protótipo, este valor é ajustável no painel.
- **Nível "Média" perante o silêncio:** o entrevistador mantém a personagem e simplifica a pergunta, sem pressionar. Fica entre a dica (Baixa) e a pressão (Alta).
- **Segundo silêncio na mesma pergunta:** em qualquer nível, o entrevistador passa à pergunta seguinte, e o momento fica registado para o relatório.
- **Temporizador:** não conta enquanto o entrevistador está "a pensar" (latência da IA), nem durante a pausa ou os diálogos de confirmação.

---

# Parte A - Interações com a IA generativa

Exemplo condutor: **Diogo** (persona primária), candidato a programador júnior. A variante de agressividade baixa é ilustrada com o cenário da **Mariana**.

## A1. Perfil do entrevistador gerado a partir da configuração (E04 → E05)

**Dados que o utilizador introduz ou seleciona (E04)**
- Cargo: texto com sugestões (obrigatório).
- Nível de agressividade: Baixa, Média ou Alta.
- Contexto: texto livre (opcional).
- Guardar configuração: caixa de seleção.

**Resultado simulado (E05, cartão "O teu entrevistador")**

Configuração 1: *Cargo:* Programador júnior · *Agressividade:* Média · *Contexto:* (vazio)

> **Ricardo Sousa** - Responsável de Engenharia, Nortech Software (empresa fictícia)
> **Estilo:** cordial mas objetivo. Faz perguntas de seguimento quando a resposta fica vaga.
> **Foco:** percurso académico, motivação para a vaga e trabalho em equipa.
> **Perante o silêncio:** mantém a personagem e simplifica a pergunta.
> **Duração:** 5 minutos, cerca de 6 perguntas.

**Correção: editar a configuração e regenerar**
O utilizador toca em "Editar" (E05 → E04). Muda a agressividade para **Alta** e escreve no contexto "Foco em perguntas comportamentais". Ao tocar em "Continuar", o perfil é gerado de novo (estado de carregamento B5). O perfil anterior é descartado.

Configuração 2: *Cargo:* Programador júnior · *Agressividade:* Alta · *Contexto:* Foco em perguntas comportamentais

> **Ricardo Sousa** - Responsável de Engenharia, Nortech Software (empresa fictícia)
> **Estilo:** direto e exigente. Interrompe respostas genéricas e pede exemplos concretos.
> **Foco:** situações reais de conflito, erro e pressão de prazos (perguntas comportamentais).
> **Perante o silêncio:** mantém a personagem e pressiona.
> **Duração:** 5 minutos, cerca de 6 perguntas.

Variante Baixa (cenário da Mariana: *Cargo:* Estágio em marketing · *Agressividade:* Baixa · *Contexto:* Primeira entrevista):

> **Pedro Almeida** - Gestor de Recursos Humanos, Atlântico Media (empresa fictícia)
> **Estilo:** paciente e acolhedor. Explica o formato no início e dá tempo para pensar.
> **Foco:** apresentação pessoal, motivação e disponibilidade.
> **Perante o silêncio:** sai da personagem e dá uma dica.
> **Duração:** 5 minutos, cerca de 6 perguntas.

## A2. Perguntas durante a entrevista (E06)

**Dados do utilizador**
- A configuração (A1), usada como entrada pelo Serviço LLM.
- A resposta por voz a cada pergunta. No protótipo, é simulada no painel com "Responder", "Ficar em silêncio" ou "Pedir reformulação".

**Resultado simulado:** guião da Configuração 2 (Alta, comportamental). O texto aparece nas legendas e é dito pelo avatar.

| N.º | Momento | Texto do entrevistador |
|---|---|---|
| 0 | Abertura | Bom dia. Sou o Ricardo Sousa, responsável de engenharia. Obrigado por ter vindo. Temos cinco minutos, por isso vou ser direto. |
| P1 | Apresentação | Fale-me de si e do seu percurso até aqui, em menos de um minuto. |
| P2 | Motivação | Porque se candidatou a esta vaga de programador júnior e não a outra empresa? |
| P3 | Conflito | Fale-me de uma situação em que teve de resolver um conflito numa equipa. O que fez e qual foi o resultado? |
| P3.1 | Seguimento de P3 | Percebo. E se o seu colega não tivesse aceitado essa solução, como teria reagido? |
| P4 | Erro | Descreva um erro que tenha cometido num projeto. Como o detetou e o que mudou depois disso? |
| P5 | Pressão de prazos | Imagine que recebe uma tarefa com um prazo que considera irrealista. O que faz? |
| P6 | Aprendizagem | Que tecnologia aprendeu recentemente por iniciativa própria e como a aplicou? |
| P7 | Ponto a melhorar | Qual considera ser o seu principal ponto a melhorar enquanto programador? |
| 8 | Fecho | Para terminar: tem alguma pergunta para mim? |
| 9 | Despedida | Obrigado pelo seu tempo. Damos notícias em breve. |

No protótipo, a ordem é fixa. Quando o temporizador chega a 00:00, o entrevistador passa diretamente ao fecho (8 e 9). P3 e P3.1 são as frases do mockup aprovado.

**Correção: pedir para reformular a pergunta**
O utilizador diz, por exemplo, "Pode reformular a pergunta?". Não há botão próprio, para manter o mockup v2 (só "Pausar/Continuar" e "Terminar"). A possibilidade é anunciada nos lembretes de E05: "Se não perceberes uma pergunta, pede ao entrevistador para a reformular."

| Pergunta | Primeira formulação | Segunda formulação (após o pedido) |
|---|---|---|
| P3 | Fale-me de uma situação em que teve de resolver um conflito numa equipa. O que fez e qual foi o resultado? | Claro. Pense num momento em que discordou de um colega sobre a forma de fazer um trabalho. Conte-me o que aconteceu, o que fez e como terminou. |
| P5 | Imagine que recebe uma tarefa com um prazo que considera irrealista. O que faz? | Com certeza. O seu chefe pede-lhe uma funcionalidade para sexta-feira, mas o senhor estima que precisa de duas semanas. Qual é o primeiro passo que dá? |
| P1 | Fale-me de si e do seu percurso até aqui, em menos de um minuto. | Claro. Conte-me o que estudou, o que fez de mais relevante e o que procura agora. |
| P2 | Porque se candidatou a esta vaga de programador júnior e não a outra empresa? | Com certeza. O que o atraiu nesta vaga e nesta empresa em particular? |
| P3.1 | Percebo. E se o seu colega não tivesse aceitado essa solução, como teria reagido? | Claro. Imagine que o seu colega recusava a sua proposta. O que faria a seguir? |
| P4 | Descreva um erro que tenha cometido num projeto. Como o detetou e o que mudou depois disso? | Com certeza. Lembre-se de algo que correu mal num trabalho por causa de uma decisão sua. O que aprendeu com isso? |
| P6 | Que tecnologia aprendeu recentemente por iniciativa própria e como a aplicou? | Claro. Que ferramenta ou linguagem aprendeu sozinho no último ano? Onde a usou? |
| P7 | Qual considera ser o seu principal ponto a melhorar enquanto programador? | Com certeza. Se pudesse melhorar já uma coisa na forma como trabalha, qual seria? |
| 8 | Para terminar: tem alguma pergunta para mim? | Claro. Há alguma coisa sobre a vaga ou a equipa que queira saber? |

Para cargos não técnicos (ex.: Estágio em marketing), P6 e P7 usam "competência" e "profissional" em vez de "tecnologia" e "programador".

Regra: cada pergunta só pode ser reformulada uma vez. Se o utilizador pedir de novo, a resposta é: "Vou manter a pergunta assim. Tome o tempo que precisar."

**Resposta simulada do utilizador**
O protótipo não ouve o utilizador. Para que a entrevista se perceba sem o painel de controlo e o relatório (A4) seja coerente com o que se viu, cada "Responder" mostra durante uns segundos uma resposta de exemplo no cartão das legendas. O rótulo é "A tua resposta (simulada)", com contorno tracejado e texto em itálico cinzento, para não se confundir com as legendas do entrevistador. Durante a resposta o indicador mantém "Entrevistador · a ouvir". As respostas de P3, P4 e P5 são os excertos citados no relatório.

**Respostas automáticas (por omissão):** 2,5 segundos depois de o entrevistador acabar de falar, a resposta simulada aparece sozinha, e a entrevista avança até ao fecho e ao relatório sem usar o painel. No painel, a opção "Respostas automáticas" desliga este comportamento, para o facilitador controlar cada resposta (R, S e F). As respostas automáticas ficam desligadas no fluxo F3 (silêncio) e quando o "Silêncio automático" está ligado. O endereço `?manual=1` arranca com elas desligadas.

| Pergunta | Resposta simulada (persona Diogo) |
|---|---|
| P1 | Acabei este ano a licenciatura em Engenharia Informática. No projeto final desenvolvi uma aplicação web em equipa e fiquei responsável pelo backend. Agora procuro o primeiro emprego como programador. |
| P2 | Gostei de saber que trabalham em equipas pequenas e que os juniores têm um mentor. Quero aprender a fazer código que vai mesmo para produção. |
| P3 | Num projeto de grupo, dois colegas queriam usar frameworks diferentes. Falei com os dois em separado e propus dividirmos o módulo por funcionalidades. E pronto, acabámos por entregar. |
| P3.1 | Tentava perceber o que o preocupava e propunha testarmos as duas opções num protótipo pequeno antes de decidir. |
| P4 | Uma vez fiz deploy sem correr os testes e parti o login. Agora corro sempre os testes antes. |
| P5 | Acho que tentava fazer o máximo possível... tipo, ficava até mais tarde. |
| P6 | Aprendi Docker sozinho para pôr o projeto final a correr da mesma forma em todos os computadores da equipa. |
| P7 | Às vezes demoro a pedir ajuda quando fico bloqueado. Agora tento pedir ao fim de meia hora, em vez de passar a tarde nisso. |
| 8 | Sim. Como é o acompanhamento dos programadores júnior nos primeiros meses? |

## A3. Reação ao silêncio (E06)

**Dados do utilizador**
- O nível de agressividade escolhido em E04.
- A ausência de voz durante 8 segundos após a pergunta. No protótipo, é o botão "Ficar em silêncio" do painel.

**Resultado simulado:** exemplo na pergunta P3. Durante a reação, o indicador de estado mantém "Entrevistador · a falar". Na Baixa, o rótulo do cartão de legendas muda de "LEGENDAS" para "DICA", na cor de acento, para tornar visível a saída da personagem.

| Nível | 1.º silêncio | 2.º silêncio |
|---|---|---|
| Baixa (sai da personagem) | Vou sair um momento da entrevista para lhe dar uma dica: pode usar um trabalho de grupo da faculdade como exemplo. Comece pela situação, depois diga o que fez e termine com o resultado. | Não há problema. Vamos passar à pergunta seguinte e pode voltar a esta no fim, se quiser. |
| Média (simplifica, na personagem) | Vou colocar a questão de outra forma: lembra-se de alguma vez ter discordado de um colega? Comece por aí. | Muito bem, avançamos. |
| Alta (pressiona, na personagem) | Preciso de um exemplo concreto. Uma situação real, não uma resposta geral. | Numa entrevista real, o silêncio também é uma resposta. Vamos avançar. |

**Correção disponível:** a reação ao silêncio não tem uma correção própria. A qualquer momento, o utilizador pode pedir a reformulação (A2) ou pausar a entrevista.

## A4. Relatório final (E07)

**Dados**
- O utilizador não introduz nada: o relatório é gerado a partir da transcrição, da configuração e da medição do olhar dirigido à câmara.
- Para a correção, o utilizador seleciona o parâmetro, um motivo e, opcionalmente, um comentário.

**Transcrição simulada (excertos citados no relatório)**
- P3: "Num projeto de grupo, dois colegas queriam usar frameworks diferentes. Falei com os dois em separado e propus dividirmos o módulo por funcionalidades. E pronto, acabámos por entregar."
- P4: "Uma vez fiz deploy sem correr os testes e parti o login. Agora corro sempre os testes antes."
- P5: "Acho que tentava fazer o máximo possível... tipo, ficava até mais tarde."

**Resultado simulado**

> **Relatório da entrevista**
> Programador júnior · Agressividade alta · 4 de novembro de 2026 · 05:00
>
> **Nota global: 6,3 / 10**
>
> | Parâmetro | Nota | Explicação |
> |---|---|---|
> | Contacto visual | 6 / 10 | Olhaste para a câmara em 62% do tempo. Nas respostas longas desviaste o olhar para baixo, sobretudo na pergunta sobre o erro num projeto. |
> | Clareza | 7 / 10 | Falaste a um ritmo adequado e com vocabulário técnico correto. Usaste "tipo" e "pronto" 14 vezes como palavras de preenchimento. |
> | Estrutura das respostas | 5 / 10 | Descreveste bem as situações, mas raramente fechaste com o resultado. Só 2 de 6 respostas seguiram a sequência situação, ação e resultado. |
> | Resposta a seguimentos | 7 / 10 | Quando foste pressionado, mantiveste a calma e a coerência com a resposta anterior. |
>
> **Pontos fortes**
> - Ações concretas no conflito: "Falei com os dois em separado e propus dividirmos o módulo por funcionalidades."
> - Assumiste o erro sem desculpas e indicaste o que mudaste: "Agora corro sempre os testes antes."
> - Respondeste à pergunta de seguimento sobre o conflito sem contradizer a primeira resposta.
>
> **Áreas a melhorar**
> - Fecha cada resposta com um resultado. Em vez de "E pronto, acabámos por entregar", diz por exemplo: "Entregámos no prazo e a integração entre módulos foi destacada na avaliação."
> - Na pergunta sobre prazos respondeste com esforço ("ficava até mais tarde") em vez de ação. Mostra que negocias: estimas, explicas ao responsável e propões prioridades.
> - Ficaste 9 segundos em silêncio na pergunta sobre o conflito e o entrevistador teve de pedir um exemplo concreto. Prepara dois ou três exemplos reais antes da entrevista.
>
> **Próximo passo sugerido:** repete a sessão com o mesmo entrevistador e treina fechar cada resposta com o resultado.

**Correção: contestar uma nota e pedir nova explicação**
Em cada parâmetro existe "Contestar avaliação". Abre uma folha com motivos rápidos ("A minha resposta tinha isto", "A nota não reflete a resposta", "Não percebi a explicação") e um campo opcional. A nova resposta substitui a explicação, e a nota anterior fica visível ("Antes: 5"). Cada parâmetro pode ser contestado uma vez.

| Parâmetro | Contestação do utilizador | Primeira resposta (relatório) | Segunda resposta (após contestação) |
|---|---|---|---|
| Estrutura das respostas | "A minha resposta tinha isto": "Na pergunta do conflito disse que entregámos o trabalho." | 5 / 10. Descreveste bem as situações, mas raramente fechaste com o resultado. Só 2 de 6 respostas seguiram a sequência situação, ação e resultado. | **6 / 10 (revista).** Revi a transcrição: na pergunta sobre o conflito referiste o resultado ("acabámos por entregar"), por isso essa resposta conta como completa. Passam a ser 3 de 6. As respostas sobre o erro e sobre o prazo continuam sem resultado. Nota global atualizada: 6,5 / 10. |
| Contacto visual | "A nota não reflete a resposta": "Estive sempre a olhar para o ecrã." | 6 / 10. Olhaste para a câmara em 62% do tempo. Nas respostas longas desviaste o olhar para baixo. | **6 / 10 (mantida).** A análise mede o olhar dirigido à câmara frontal, que fica no topo do telemóvel. Olhar para o centro do ecrã parece, do outro lado, olhar para baixo. Na próxima sessão, olha para os olhos do entrevistador: estão junto à câmara. |
| Clareza | "Não percebi a explicação" | 7 / 10. Falaste a um ritmo adequado e com vocabulário técnico correto. Usaste "tipo" e "pronto" 14 vezes como palavras de preenchimento. | **7 / 10 (mantida).** Revi a contagem na transcrição completa: "tipo" aparece 9 vezes e "pronto" 5 vezes, sobretudo nas respostas sobre o prazo e sobre o erro. O ritmo e o vocabulário técnico continuam a ser o ponto forte deste parâmetro. |
| Resposta a seguimentos | "A nota não reflete a resposta" | 7 / 10. Quando foste pressionado, mantiveste a calma e a coerência com a resposta anterior. | **7 / 10 (mantida).** Nesta sessão houve só uma pergunta de seguimento. A resposta foi coerente, mas não apresentou um plano alternativo concreto. Com mais seguimentos, a nota torna-se mais fiável. |

---

# Parte B - Estados do sistema

**Convenções**
- Ícones sugeridos com nomes da biblioteca Lucide, em traço simples (baixa fidelidade).
- Padrões visuais:
  - **sobreposição** no cartão do avatar, como o estado de pausa do mockup v2;
  - **faixa**: aviso no topo do conteúdo, não bloqueante;
  - **diálogo**: modal com duas ações, a principal à direita e a cor de "Terminar" para ações destrutivas;
  - **aviso breve**: mensagem temporária de sucesso, 3 segundos.
- As ações entre aspas são os textos dos botões.

## B1. Matriz de estados por ecrã

| Ecrã | Carregamento | Ausência de resultados | Erro | Indisponibilidade da IA | Confirmação |
|---|:-:|:-:|:-:|:-:|:-:|
| E01 Consentimento | | | B2 | | |
| E02 Permissões | | | B3 | | |
| E03 Início | | B4 | | | |
| E04 Configurar oponente | | B5 | B5 | | |
| E05 Resumo | B6 | | | B6 | |
| E06 Entrevista | B7 | | B7 | B7 | B10 |
| E07 Relatório | B8 | B8 | B8 | B8 | B10 |
| E08 Histórico | | B9 | B9 | B9 | B10 |

## B2. E01 Consentimento

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Erro: consentimento recusado ("Agora não") | **Sem consentimento não é possível treinar.** A entrevista precisa de gravar a tua voz e imagem para gerar o relatório. Podes aceitar quando quiseres. | `shield-alert` | "Rever consentimento" (volta a E01) · "Sair" |

## B3. E02 Permissões de câmara e microfone

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Erro: microfone recusado | **Sem acesso ao microfone.** Precisas do microfone para responder ao entrevistador. Ativa-o nas definições do telemóvel. | `mic-off` | "Abrir definições" · "Agora não" (vai para E03 com faixa "Ativa o microfone para começar") |
| Erro: câmara recusada | **Sem acesso à câmara.** Podes treinar na mesma, mas o contacto visual não entra no relatório. | `video-off` | "Abrir definições" · "Continuar sem câmara" |

## B4. E03 Início

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Ausência de resultados: sem relatório (primeira utilização) | **Pronto para treinar?** Faz a primeira entrevista. No fim, o relatório diz-te o que treinar a seguir. Três passos: escolher o cargo e o entrevistador; responder em voz alta durante 5 minutos; receber as notas e o próximo foco. | `user`, `mic`, `file-text` | "Nova entrevista" (botão principal) |
| Ausência de resultados: sem configurações guardadas | As configurações que guardares aparecem aqui. (só sem relatório; com relatório a linha das configurações desaparece) | - | - |
| Próximo foco (com relatório) | **Próximo foco:** frase do parâmetro com a nota mais baixa do último relatório (estrutura: "Fechar cada resposta com o resultado"; contacto visual: "Olhar para o entrevistador, junto à câmara"; clareza: "Falar sem palavras de preenchimento"; seguimentos: "Responder com calma às perguntas de seguimento"). Em empate, segue esta ordem. | anel com a nota | "Treinar este ponto" · abrir o "Último treino" |

## B5. E04 Configurar oponente

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Ausência de resultados: cargo sem sugestões | Sem sugestões para "[texto escrito]". Podes usar este cargo na mesma. | `search` | Continuar a escrever |
| Erro: cargo em falta | Indica o cargo para continuar. (por baixo do campo, que fica destacado) | `alert-circle` | Corrigir o campo; aparece ao tocar em "Continuar" com o cargo vazio e desaparece ao escrever |
| Erro: configuração não guardada | **Não foi possível guardar a configuração.** A entrevista funciona na mesma. | `alert-triangle` | "Tentar novamente" · "Continuar sem guardar" |

## B6. E05 Resumo antes de iniciar

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Carregamento: perfil do entrevistador (A1) | **A preparar o teu entrevistador...** (cartão do perfil em blocos cinzentos animados) | `loader` | "Iniciar entrevista" inativo até terminar · "Editar" disponível |
| Indisponibilidade da IA (Serviço LLM): perfil não gerado | **Não foi possível gerar o entrevistador.** O serviço de IA não está a responder. Podes tentar de novo ou usar perguntas base para o cargo, sem seguimentos personalizados. | `cloud-off` | "Tentar novamente" · "Usar perguntas base" (perfil genérico; a entrevista corre com perguntas pré-definidas) |

## B7. E06 Entrevista

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Carregamento: início da sessão | Sobreposição no cartão do avatar: **A ligar ao entrevistador...** O temporizador fica em 05:00. | `loader` | "Pausar" inativo · "Terminar" disponível |
| Carregamento: entre perguntas (mascarar latência) | Indicador: **Entrevistador · a pensar**. O avatar faz a animação de espera (acena, olha para as notas). Nas legendas aparece "...". O temporizador não conta. | ponto pulsante no indicador | Nenhuma ação extra |
| Erro: sem ligação à internet | Faixa: **Sem ligação. A entrevista está em pausa.** Retomamos quando a ligação voltar. | `wifi-off` | "Terminar" · retoma automática |
| Erro: microfone ou câmara deixou de estar acessível | Sobreposição de pausa: **Perdemos o acesso ao microfone.** A entrevista está em pausa. | `mic-off` | "Abrir definições" · "Terminar" |
| Indisponibilidade da IA (Serviço LLM): primeira falha | Faixa: **O entrevistador não está a responder. A tentar de novo...** | `refresh-cw` | Nova tentativa automática (2 vezes) |
| Indisponibilidade da IA (Serviço LLM): falha persistente | Diálogo: **Não foi possível continuar a entrevista.** As tuas respostas até aqui estão guardadas. | `cloud-off` | "Continuar com perguntas base" · "Terminar e guardar" (relatório fica pendente em E08) |
| Indisponibilidade da IA (Serviço de avatar e voz) | Faixa: **O vídeo e a voz do entrevistador não estão disponíveis.** A entrevista continua em modo legendas: lê as perguntas e responde por voz. O avatar fica estático e o indicador mostra "Modo legendas". | `video-off` | "Continuar em modo legendas" (predefinido) · "Terminar" |

## B8. E07 Relatório de feedback

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Carregamento: geração do relatório | **A analisar a tua entrevista...** Demora cerca de 20 segundos. Lista com marcas progressivas: "Transcrição", "Contacto visual", "Respostas". | `loader` | "Ir para o início" (o relatório fica no histórico) |
| Carregamento: contestação | No cartão do parâmetro: **A rever a avaliação...** | `loader` | Nenhuma (os outros parâmetros continuam utilizáveis) |
| Ausência de resultados: sessão sem respostas | **Não há respostas suficientes para avaliar.** A entrevista terminou antes da primeira resposta completa. | `file-question` | "Repetir entrevista" (E05 com a mesma configuração) · "Voltar ao início" |
| Erro: exportação falhou | Faixa: **Não foi possível exportar o relatório.** | `alert-triangle` | "Tentar novamente" |
| Indisponibilidade da IA (Serviço LLM): relatório não gerado | **O relatório não pode ser gerado agora.** A tua entrevista está guardada. Geramos o relatório quando o serviço voltar e avisamos-te. | `cloud-off` | "Tentar novamente" · "Ver no histórico" |
| Indisponibilidade da IA (Serviço LLM): contestação não processada | No cartão do parâmetro: **Não foi possível rever a nota agora.** A avaliação original mantém-se. | `cloud-off` | "Tentar mais tarde" |

## B9. E08 Histórico de sessões

| Estado | Texto | Ícone | Ações |
|---|---|---|---|
| Ausência de resultados: sem sessões | **Ainda não fizeste nenhuma entrevista.** As tuas sessões e relatórios aparecem aqui. | `history` | "Nova entrevista" |
| Erro: histórico não carregado | **Não foi possível carregar o histórico.** | `alert-triangle` | "Tentar novamente" |
| Indisponibilidade da IA: relatório pendente (item da lista) | Etiqueta no item: **Relatório pendente.** Ao abrir: "Ainda estamos à espera do serviço de IA." | `clock` | "Tentar agora" · "Apagar dados" |
| Item com dados apagados (resultado de B10) | Etiqueta no item: **Gravação e transcrição apagadas.** O relatório mostra só as notas, sem excertos. | `trash-2` | Abrir relatório (só notas) |

## B10. Confirmação de ações

| Ação | Onde | Texto do diálogo | Ícone | Ações | Depois de confirmar |
|---|---|---|---|---|---|
| Terminar entrevista | E06 (botão "Terminar") | **Terminar a entrevista?** Faltam [03:01]. O relatório só avalia as respostas que deste até agora. O temporizador fica parado enquanto decides. | `log-out` | "Continuar entrevista" · "Terminar" (cor de "Terminar") | Vai para E07 em carregamento |
| Apagar gravação e transcrição | E07 e E08 | **Apagar gravação e transcrição?** Esta ação não pode ser desfeita. Ficam só as notas do relatório, sem excertos, e deixa de ser possível contestar notas. | `trash-2` | "Cancelar" · "Apagar" (cor de "Terminar") | Aviso breve: **Gravação e transcrição apagadas.** (`check`). O item de E08 passa ao estado "Gravação e transcrição apagadas". |
