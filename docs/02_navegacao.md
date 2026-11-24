# P2 - Estrutura de navegação, transições e fluxos
### GetReal AI - Aula 07 (Prototipagem funcional de baixa fidelidade)

**Base:** os ecrãs E01 a E08 vêm de `docs/01_ecras.md`. Os estados (B2 a B10) e o conteúdo simulado (A1 a A4) vêm de `docs/03_interacoes_estados.md`.

---

## 1. Estrutura de navegação

- **Modelo:** hierárquico com um centro, sem barra de separadores. O Início (E03) é o centro: dele saem a entrevista nova, as configurações guardadas e o histórico.
- **Entrada na aplicação:**
  - **Primeira utilização:** E01 → E02 → E03.
  - **Utilizações seguintes:** a aplicação abre diretamente em E03.
  - **Consentimento dado, microfone em falta:** abre em E03 com a faixa "Ativa o microfone para começar".
- **Percurso da entrevista sem retorno:** depois de "Iniciar entrevista" não se volta a E04 nem a E05. Ao sair do relatório, a pilha da entrevista é limpa e regressa-se a E03.
- **Voltar:**
  - Seta no topo esquerdo em E02, E04, E05, E07 (quando aberto a partir do histórico) e E08.
  - E06 não tem seta, para manter o mockup v2. O gesto de voltar do sistema abre a confirmação de terminar (B10).
- **Tipos de transição** (baixa fidelidade, animações simples):

| Tipo | Uso | Animação |
|---|---|---|
| Avançar | Passo seguinte num percurso | Desliza da direita, 250 ms; voltar desliza para a direita |
| Substituir | Mudança de contexto sem retorno (entrar na entrevista, sair do relatório) | Esbatimento, 200 ms |
| Folha | Escolha ou ação secundária (contestar nota, partilhar) | Sobe do fundo; fecha ao arrastar para baixo ou com "Cancelar" |
| Diálogo | Confirmação (terminar, apagar) e falha persistente da IA | Fundo escurecido; centrado |
| Estado | Mudança dentro do mesmo ecrã (pausa, carregamento, erro) | Sobreposição ou faixa, sem mudar de ecrã |

### Mapa de navegação

```mermaid
flowchart LR
  A([Arranque]) -->|1.ª utilização| E01[E01 Consentimento]
  A -->|seguintes| E03
  E01 -->|Continuar| E02[E02 Permissões]
  E02 -->|Permitir acesso / Agora não| E03[E03 Início]
  E03 -->|Nova entrevista| E04[E04 Configurar oponente]
  E03 -->|Usar configuração guardada| E05
  E03 -->|Histórico| E08[E08 Histórico]
  E04 -->|Continuar| E05[E05 Resumo]
  E05 -->|Editar| E04
  E05 ==>|Iniciar entrevista| E06[E06 Entrevista]
  E06 ==>|Terminar + confirmar / tempo esgotado| E07[E07 Relatório]
  E07 ==>|Voltar ao início| E03
  E07 -->|Repetir entrevista| E05
  E08 -->|Abrir sessão| E07
  E08 -->|Nova entrevista, se vazio| E04
```
As setas grossas são substituições sem retorno.

## 2. Transições

| N.º | Origem | Gatilho | Destino | Tipo | Condição ou nota |
|---|---|---|---|---|---|
| T01 | Arranque | Abrir a aplicação | E01 | Substituir | Primeira utilização |
| T02 | Arranque | Abrir a aplicação | E03 | Substituir | Consentimento já dado |
| T03 | E01 | "Continuar" | E02 | Avançar | Só ativo com a caixa de consentimento marcada |
| T04 | E01 | "Agora não" | E01 (B2) | Estado | "Rever consentimento" repõe E01 |
| T05 | E02 | "Permitir acesso", com câmara e microfone aceites | E03 | Substituir | Fim da primeira utilização |
| T06 | E02 | Microfone recusado | E02 (B3) | Estado | "Agora não" → E03 com faixa |
| T07 | E02 | Câmara recusada → "Continuar sem câmara" | E03 | Substituir | O contacto visual deixa de ser avaliado |
| T08 | E03 | "Nova entrevista" | E04 | Avançar | Formulário vazio |
| T09 | E03 | "N configurações guardadas" e depois "Usar" na folha | E05 | Folha, depois Avançar | O perfil guardado aparece sem carregamento |
| T10 | E03 | "Histórico" | E08 | Avançar | |
| T11 | E03 | "Ativar" na faixa de permissões | E02 | Avançar | |
| T12 | E04 | "Continuar", com cargo preenchido | E05 (B6 carregamento) | Avançar | Gera o perfil (A1) |
| T13 | E04 | Voltar | E03 ou E05 | Avançar (inverso) | Para E05 se veio de "Editar", sem alterar o perfil |
| T14 | E05 | "Editar" | E04 | Avançar | Formulário preenchido; "Continuar" volta a E05 e gera o perfil de novo |
| T15 | E05 | "Iniciar entrevista" | E06 (B7 a ligar) | Substituir | Sem retorno |
| T16 | E05 | "Usar perguntas base" (B6, falha do LLM) | E05 | Estado | Perfil genérico; "Iniciar" fica ativo |
| T17 | E06 | "Pausar" / "Continuar" | E06 | Estado | Sobreposição do mockup v2; temporizador parado |
| T18 | E06 | "Terminar" ou voltar do sistema | Diálogo B10 | Diálogo | A entrevista fica em pausa enquanto o diálogo está aberto |
| T19 | Diálogo B10 | "Terminar" | E07 (B8 a analisar) | Substituir | |
| T20 | Diálogo B10 | "Continuar entrevista" | E06 | Estado | Retoma o temporizador |
| T21 | E06 | Temporizador em 00:00 | E07 (B8 a analisar) | Substituir | Depois do fecho e da despedida do entrevistador (A2, 8 e 9) |
| T22 | E06 | "Terminar e guardar" (B7, falha persistente do LLM) | E07 (B8 indisponível) | Substituir | |
| T23 | E07 | "Contestar avaliação" | Folha de contestação | Folha | "Enviar" fecha a folha e o cartão passa a "A rever a avaliação..." |
| T24 | E07 | "Exportar/partilhar" | Folha de partilha do sistema | Folha | No protótipo é simulada |
| T25 | E07 | "Apagar gravação e transcrição" | Diálogo B10 | Diálogo | "Apagar" → E07 só com notas e aviso breve |
| T26 | E07 | "Voltar ao início" / "Ir para o início" | E03 | Substituir | Limpa a pilha da entrevista |
| T27 | E07 | "Repetir entrevista" (B8 sem respostas) | E05 | Avançar | Mesma configuração |
| T28 | E07 | "Ver no histórico" | E08 | Substituir | |
| T29 | E07 | Voltar (aberto a partir de E08) | E08 | Avançar (inverso) | |
| T30 | E08 | Toque numa sessão | E07 | Avançar | "Relatório pendente" abre E07 em carregamento |
| T31 | E08 | "Apagar dados" numa sessão | Diálogo B10 | Diálogo | O item muda de etiqueta |
| T32 | E08 | "Nova entrevista" (B9 vazio) | E04 | Avançar | |
| T33 | E08 | Voltar | E03 | Avançar (inverso) | |
| T34 | E03 | "Treinar este ponto" (cartão "Próximo foco") | E05 | Avançar | Mesma configuração do último treino; o resumo mostra a linha "Foco" |
| T35 | E03 | Cartão "Último treino" | E07 | Avançar | Relatório da última sessão avaliada; voltar regressa a E03 |

## 3. Fluxos principais

Na coluna "Ação", **[painel]** indica uma ação feita no painel de controlo do protótipo, que simula a voz do utilizador ou o comportamento dos serviços.

### F1 - Primeira utilização até ao fim da entrevista (Diogo)

| Passo | Ecrã / estado | Ação | Resposta do sistema |
|---|---|---|---|
| 1 | Arranque | Abrir a aplicação | E01 (T01) |
| 2 | E01 | Marcar a caixa de consentimento; "Continuar" | E02 (T03) |
| 3 | E02 | "Permitir acesso"; aceitar câmara e microfone (pedido do sistema simulado) | E03 (T05) |
| 4 | E03 (B4 vazio) | "Nova entrevista" | E04 (T08) |
| 5 | E04 | Cargo "Programador júnior" (sugestão); agressividade Média; contexto vazio; marcar "Guardar configuração"; "Continuar" | E05 com "A preparar o teu entrevistador..." (B6), cerca de 1,5 s; depois o perfil 1 (A1) |
| 6 | E05 | "Editar"; mudar para Alta; contexto "Foco em perguntas comportamentais"; "Continuar" | E05 com novo carregamento; depois o perfil 2 (A1). Correção e regeneração |
| 7 | E05 | "Iniciar entrevista" | E06, sobreposição "A ligar ao entrevistador..." (B7), cerca de 2 s (T15) |
| 8 | E06 | Ouvir a abertura e P1 | Indicador "Entrevistador · a falar" e legendas; no fim, "Entrevistador · a ouvir" e o temporizador começa a contar |
| 9 | E06 | Esperar 2,5 s (respostas automáticas) ou [painel] "Responder" | A resposta simulada aparece nas legendas ("A tua resposta (simulada)"); depois "Entrevistador · a pensar" (animação de espera, cerca de 1 s) e P2. O mesmo para P3, P3.1 e P4 a P7 |
| 10 | E06 | [painel] "Avançar o tempo para 00:00" | Fecho e despedida (A2, 8 e 9); E07 com "A analisar a tua entrevista..." (T21) |
| 11 | E07 | Ler o relatório | Relatório completo (A4) |

### F2 - Pausa, retoma e terminação com confirmação (Diogo)

| Passo | Ecrã / estado | Ação | Resposta do sistema |
|---|---|---|---|
| 1 | E06, em P3 | [painel] "Ir para F2" | Entrevista a meio, temporizador em 03:01 |
| 2 | E06 | "Pausar" | Sobreposição "Entrevista em pausa / O tempo e a gravação estão parados"; o indicador passa a "Em pausa"; o botão passa a "Continuar" com ícone de reprodução (T17) |
| 3 | E06 (pausa) | "Continuar" | Remove a sobreposição; o indicador volta a "Entrevistador · a ouvir"; o temporizador retoma em 03:01; a pergunta continua nas legendas |
| 4 | E06 | "Terminar" | Diálogo "Terminar a entrevista? Faltam 03:01..." (B10); temporizador parado (T18) |
| 5 | Diálogo | "Continuar entrevista" | Volta a E06, que retoma (T20) |
| 6 | E06 | "Terminar"; no diálogo, "Terminar" | E07 em carregamento; depois o relatório (T19) |
| Variante | E06, antes da primeira resposta | "Terminar"; confirmar | E07 com "Não há respostas suficientes para avaliar" (B8); "Repetir entrevista" → E05 (T27) |

### F3 - Silêncio com agressividade baixa e alta

Para comparar os níveis, o protótipo usa a mesma pergunta (P3) e o painel permite mudar o nível ([painel] "Nível: Baixa / Média / Alta").

| Passo | Ecrã / estado | Ação | Resposta do sistema |
|---|---|---|---|
| 1 | E06, em P3, nível Alta | [painel] "Ficar em silêncio" (equivale a 8 s sem voz) | O entrevistador mantém a personagem: "Preciso de um exemplo concreto. Uma situação real, não uma resposta geral." (A3) |
| 2 | E06 | [painel] "Ficar em silêncio" outra vez | "Numa entrevista real, o silêncio também é uma resposta. Vamos avançar." e passa a P4 |
| 3 | E06, em P3, nível Baixa | [painel] "Ficar em silêncio" | O rótulo das legendas muda para "DICA"; o entrevistador sai da personagem: "Vou sair um momento da entrevista para lhe dar uma dica: ..." (A3) |
| 4 | E06 | [painel] "Responder" | O rótulo volta a "LEGENDAS"; o entrevistador continua (P3.1) |
| 5 (opcional) | E06, em P3, nível Média | [painel] "Ficar em silêncio" | "Vou colocar a questão de outra forma: ..." (A3) |
| 6 (opcional) | E06, em P3 ou P5 | [painel] "Pedir reformulação" | Segunda formulação (A2); um segundo pedido recebe "Vou manter a pergunta assim. Tome o tempo que precisar." |

### F4 - Relatório, contestação de uma avaliação e apagar dados (Diogo)

| Passo | Ecrã / estado | Ação | Resposta do sistema |
|---|---|---|---|
| 1 | E07 | [painel] "Ir para F4" | Relatório completo, nota global 6,3 |
| 2 | E07 | "Contestar avaliação" em Estrutura das respostas | Folha com motivos (T23) |
| 3 | Folha | Motivo "A minha resposta tinha isto"; comentário; "Enviar" | Cartão "A rever a avaliação..."; depois 6 / 10 (revista), "Antes: 5" e nova explicação; nota global 6,5 (A4) |
| 4 | E07 | "Contestar avaliação" em Contacto visual; motivo "A nota não reflete a resposta"; "Enviar" | 6 / 10 (mantida) com a nova explicação sobre a câmara frontal (A4) |
| 5 | E07 | "Exportar/partilhar" | Folha de partilha simulada (T24) |
| 6 | E07 | "Apagar gravação e transcrição" | Diálogo de confirmação (B10) |
| 7 | Diálogo | "Apagar" | Aviso breve "Gravação e transcrição apagadas."; os excertos desaparecem e "Contestar avaliação" fica inativo (T25) |
| 8 | E07 | "Voltar ao início" | E03 (T26) |
| 9 | E03 | "Histórico" | E08 com a sessão de hoje marcada "Gravação e transcrição apagadas" (T10) |
| 10 | E08 | Tocar na sessão | E07 só com as notas (T30) |

### Demonstração rápida (sem conhecer o painel)
Por omissão, as respostas são automáticas: qualquer entrevista iniciada em E05 avança sozinha até ao relatório. Para controlar cada resposta, desliga-se "Respostas automáticas" no painel (ou abre-se com `?manual=1`).

O botão **"Simular entrevista completa"** do painel, ou o endereço `index.html?demo=1`, faz uma entrevista inteira sozinho:
- carrega a configuração do Diogo e abre E06;
- responde a cada pergunta, mostrando a resposta simulada;
- chega ao fecho e à despedida, conclui a entrevista e gera o relatório (E07).

Se for usado já em E06, continua a entrevista a partir da pergunta atual.

## 4. Percursos de exceção (acesso pelo painel)

| Situação | Como se provoca | Onde aparece |
|---|---|---|
| Consentimento recusado | "Agora não" em E01 | E01 (B2) |
| Microfone ou câmara recusados | "Não permitir" no pedido do sistema simulado em E02 | E02 (B3) |
| Sem configurações nem sessões | [painel] "Repor primeira utilização" | E03 (B4), E08 (B9) |
| LLM indisponível ao gerar o perfil | [painel] "Falha LLM" em E05 | E05 (B6) |
| LLM indisponível durante a entrevista | [painel] "Falha LLM" em E06 (falha uma vez e recupera; ou falha persistente) | E06 (B7) |
| Avatar e voz indisponíveis | [painel] "Falha avatar e voz" em E06 | E06 (B7), modo legendas |
| Sem ligação / permissão revogada | [painel] "Sem ligação" / "Revogar microfone" em E06 | E06 (B7) |
| LLM indisponível no relatório ou na contestação | [painel] "Falha LLM" em E07 | E07 (B8) e item "Relatório pendente" em E08 (B9) |
| Exportação falhada | [painel] "Falha exportação" | E07 (B8) |

## 5. Dados simulados do histórico (E08)

| Sessão | Data | Configuração | Estado | Conteúdo ao abrir |
|---|---|---|---|---|
| S1 | 4 nov 2026 | Programador júnior · Alta · 05:00 | 6,3 / 10 (6,5 depois de F4) | Relatório A4 |
| S2 | 2 nov 2026 | Programador júnior · Média · 05:00 | 5,8 / 10 · Gravação e transcrição apagadas | Só notas: contacto visual 5, clareza 6, estrutura 6, resposta a seguimentos 6 |
| S3 | 30 out 2026 | Programador júnior · Média · 04:12 | Relatório pendente | E07 em carregamento; com [painel] "Falha LLM", B8 indisponível |

Em F1, S1 só aparece depois de concluída a entrevista. Com "Repor primeira utilização", o histórico fica vazio.
