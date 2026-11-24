# Protótipo navegável de baixa fidelidade - GetReal AI (Aula 07)

## Como abrir
- **Mais simples:** abrir `index.html` no browser (Chrome ou Edge). Funciona sem servidor e sem internet. Sem internet usa a letra do sistema em vez de Figtree.
- **Com servidor local:** `python -m http.server 8765 --directory prototipo` e abrir `http://localhost:8765`.
- **Parâmetros de arranque:**
  - `?fluxo=F1` (F1 a F4) arranca diretamente num fluxo;
  - `?ecra=E06` (E01 a E08) arranca diretamente num ecrã, com dados de demonstração;
  - `?rapido=1` encurta as esperas (útil para os testes com Playwright em P5);
  - `?demo=1` faz uma entrevista completa sozinho e termina no relatório (para quem não conhece o painel).

## O que tem
- **Ecrãs:** os 8 ecrãs de `docs/01_ecras.md` (E01 Consentimento a E08 Histórico). O ecrã de entrevista (E06) reproduz o mockup v2 aprovado.
- **Navegação:** as transições T01 a T33 de `docs/02_navegacao.md` (avançar, substituir, folha, diálogo).
- **IA simulada:** o conteúdo de `docs/03_interacoes_estados.md`, Parte A, está todo em `js/conteudo.js`:
  - perfil do entrevistador, regenerado quando se edita a configuração;
  - guião de perguntas e reformulações;
  - reação ao silêncio por nível;
  - relatório e contestações.
- **Estados:** carregamento, ausência de resultados, erro, indisponibilidade da IA (perguntas base, modo legendas, relatório pendente) e confirmações (terminar, apagar). Seguem a Parte B do mesmo documento.

## Painel de controlo (à direita, ou por baixo em janelas estreitas)
Não faz parte da aplicação: é usado pelo facilitador nos testes exploratórios.
- **Fluxos F1 a F4:** preparam os dados e mostram o guião de cada fluxo.
- **Ir para ecrã:** abre qualquer ecrã com dados de demonstração (configurações do Diogo e da Mariana; sessões S2 e S3).
- **Demonstração rápida:** "Simular entrevista completa" responde a todas as perguntas, mostrando cada resposta simulada, conclui a entrevista e gera o relatório.
- **Respostas automáticas (ligadas por omissão):** 2,5 s depois de cada pergunta aparece a resposta simulada e a entrevista avança sozinha até ao relatório. Desligar no painel (ou abrir com `?manual=1`) para controlar cada resposta; em F3 ficam desligadas.
- **Utilizador (voz):** só fica ativo quando o entrevistador está a ouvir. Cada "Responder" mostra nas legendas uma resposta de exemplo ("A tua resposta (simulada)").
  - "Responder" (tecla **R**): usar quando o participante acabar de responder em voz alta.
  - "Ficar em silêncio" (tecla **S**).
  - "Pedir reformulação" (tecla **F**).
  - "Avançar tempo para 00:00".
  - Em alternativa, o silêncio pode ser automático ao fim de 8 s.
- **Nível de agressividade da sessão:** permite comparar Baixa, Média e Alta na mesma pergunta (F3).
- **Falhas:**
  - Serviço LLM: falha uma vez ou falha persistente;
  - avatar e voz;
  - sem ligação;
  - revogar microfone;
  - guardar configuração, exportação e histórico.
- **Registo de eventos:** regista cada ação com a hora, para apoiar o registo de problemas de usabilidade (P7). "Copiar registo" copia-o para a área de transferência.

## Estrutura
| Ficheiro | Conteúdo |
|---|---|
| `index.html` | Moldura do telefone (390 x 844) e painel de controlo |
| `css/estilo.css` | Tokens visuais do mockup v2 (cores, letra, raios) e componentes |
| `js/conteudo.js` | Conteúdo pré-definido que simula a IA generativa |
| `js/app.js` | Ecrãs, navegação, estados e máquina de estados da entrevista |

Para testes automáticos, `window.GETREAL` dá acesso ao estado e às ações. Os ecrãs e estados têm os atributos `data-ecra` e `data-estado`.
