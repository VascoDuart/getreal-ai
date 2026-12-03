# Checklist da entrega - Fase III (Aula 12, 3 de dezembro de 2026)

Preparada a partir do enunciado "Projecto - Fase III 26-27" e do estado do repositório às 13h de 3 dez. Legenda: [x] feito, [ ] por fazer, [~] em parte. O responsável indicado é uma proposta; o grupo confirma.

## A. Apresentação e defesa (15 a 20 minutos)

O enunciado pede que a apresentação demonstre cinco pontos e inclua um cenário de erro.

### A1. Solução implementada
- [x] MVP funcional em `mvp/` com UC-001 a UC-004 (entrevista, configuração, relatório, conta).
- [ ] Integrar o PR #20 (prompt v8, latência) no `main` antes da demonstração. Responsável: grupo.
- [ ] Ensaio completo da demonstração no computador do João: Ollama com `qwen3:8b` carregado antes, Mac ligado à corrente, o `carval` fechado por completo, servidor local ou site publicado a responder. Responsável: João.
- [ ] Ter um plano B se a IA falhar durante a apresentação: perguntas base (já implementado) e capturas de ecrã de uma sessão com IA real.

### A2. Persistência de dados (guardar, consultar e atualizar)
- [x] Conta, configurações guardadas, histórico de sessões e relatórios (Supabase ou browser).
- [ ] Escolher o percurso a mostrar: criar uma configuração e guardá-la, reutilizá-la (atualizar), abrir uma sessão antiga no histórico (consultar), apagar a transcrição (RGPD).
- [ ] Se o site estiver publicado: mostrar os dados no Supabase. Se não: explicar o modo browser.

### A3. Integração com a IAG
- [x] Perfil do entrevistador e guião, seguimento adaptado à resposta e relatório, gerados pelo `qwen3:8b` (Ollama), com validação, filtro de conteúdo e defesa contra injeção.
- [ ] Mostrar na demonstração: o perfil gerado (E05), o seguimento à P3 a partir da resposta, um silêncio (reação conforme o nível) e o relatório.

### A4. Qualidade do produto (requisitos não funcionais)
- [x] Catálogo de 45 RNF com critérios mensuráveis (`docs/10_rnf_anti_personas.md`) e estado de cada um (`docs/12_verificacao_mvp.md`): 31 cumpridos, 5 em parte, 0 não cumpridos, 8 por medir, 1 por configurar (com o PR #20).
- [x] Medições com o modelo real: RNF-Q01 (0 ofensas em 30 sessões), RNF-S07 (0 de 25 injeções mudaram o comportamento), RNF-D02 (seguimento 3,1 s no percentil 90) e RNF-D04 (relatório 27,1 s no percentil 90).
- [ ] Um diapositivo com estes números e os 8 RNF ainda por medir, apresentados como trabalho futuro.

### A5. Usabilidade (testes com utilizadores, problemas e melhorias)
- [x] Guião, tarefas T1 a T7, SUS e folhas de registo (`docs/11_testes_usabilidade.md`).
- [ ] **Fazer os testes com 5 participantes** (mínimo do enunciado): taxa de sucesso por tarefa, erros, dificuldades e SUS. Responsável: grupo.
- [ ] Preencher o Anexo C de `docs/11_testes_usabilidade.md` (resultados consolidados).
- [ ] Escolher 2 ou 3 problemas encontrados e, se houver tempo, corrigir um pequeno para mostrar como melhoria introduzida.
- [ ] Um diapositivo com o método, os participantes, os resultados e as melhorias.

### A6. Cenário de erro ou exceção (pedido explicitamente)
- [x] Implementados: IA indisponível (perguntas base e "Relatório pendente" com "Tentar novamente"), falha ao guardar (sessão fica na fila do telemóvel), silêncio prolongado, permissões revogadas.
- [ ] Escolher um e ensaiá-lo. Sugestão: desligar a IA a meio e mostrar as perguntas base e o relatório pendente.

### A7. Diapositivos
- [ ] Estrutura proposta: problema e personas (1), MVP e casos de uso (1), arquitetura e diagramas de sequência (1), modelo de domínio e persistência (1), demonstração (6 a 8 minutos), RNF e medições (1), anti-personas (1), usabilidade (1 a 2), utilização de IA (1), limitações e trabalho futuro (1).
- [ ] Referência de formato: `apresentacao/GetReal_AI_Apresentacao_Meta2.pptx`.

## B. Relatório final (Moodle)

O relatório integra as três fases e revê os artefactos anteriores quando for preciso.

| Elemento pedido | Onde está | Estado |
|---|---|---|
| Visão e âmbito do produto (versão revista da Fase I) | `metas_anteriores/GetReal_AI_Entrega_Fase_I.zip` (Visão e Âmbito), `metas_anteriores/aula02_visao_produto_stakeholders.md`, modelos i* | [~] falta rever com as decisões da Fase III (D1 conta, D2 sem gravação de áudio e vídeo, foco em treino de competências) |
| Requisitos e casos de uso (MVP, catálogo de RF, casos de uso) | `docs/09_casos_de_uso.md`, `docs/casos_de_uso/` (DCU v3) | [x] |
| Personas, storyboard e protótipo de baixa fidelidade | `metas_anteriores/personas_getreal_ai.md` e SVG, `prototipo/`, `relatorio/GetReal_AI_Relatorio_Meta2.pdf` | [~] **storyboard não encontrado no repositório**: confirmar se existe noutro sítio ou fazê-lo |
| Diagramas de sequência | `docs/06_diagramas_sequencia.md`, `docs/diagramas_sequencia/` | [x] |
| Modelo de domínio (entidades, atributos, relações, regras) | `docs/07_modelo_dominio.md`, `docs/modelo_dominio/` | [x] |
| Requisitos não funcionais com critérios de validação | `docs/10_rnf_anti_personas.md`, verificação em `docs/12_verificacao_mvp.md` | [x] |
| Anti-personas | `docs/10_rnf_anti_personas.md` (AP1 a AP6) | [x] |
| Relatório de usabilidade (método, participantes, tarefas, resultados, problemas, melhorias; mínimo 5 utilizadores) | `docs/11_testes_usabilidade.md` (só o guião) | [ ] depende dos testes |
| Link de acesso aberto ao MVP com persistência | - | [ ] publicar no Netlify e no Supabase (T8, Vasco) e pôr o link no relatório |
| Contribuições da IA, prompts e refinamentos | `docs/registo_ia.md` (53 linhas) | [~] passar para a secção "Contribuições de IA e prompts", no formato do relatório da Meta 2 |
| Rastreabilidade: objetivos, requisitos, casos de uso, diagramas de sequência, modelo de domínio e funcionalidades | `docs/09_casos_de_uso.md` (O1 a O6, RF), `docs/10` (RF e RNF), `docs/12` (cobertura dos RF) | [~] juntar numa matriz única no relatório |

- [ ] Montar o relatório em HTML e gerar o PDF, como na Meta 2 (`relatorio/relatorio_meta2.html` e `node relatorio/gerar_pdf.js`): capa, índice, as secções da tabela acima e os anexos.
- [ ] Rever a paginação do PDF.
- [ ] Entregar no Moodle o PDF do relatório, os diapositivos e o link do MVP.

## C. Antes de publicar ou entregar

- [ ] Nenhuma chave, palavra-passe ou token no repositório nem no relatório (`GETREAL_IA_TOKEN` só no servidor).
- [ ] Depois de publicar, confirmar que `/servidor-local.mjs` e `/testes/e2e.mjs` respondem 404 no site.
- [ ] Publicar outra vez a função `ia` com o núcleo do prompt v8; correr outra vez `mvp/supabase/schema.sql`.
- [ ] Confirmar a decisão T3 (acesso à IA nos testes e na demonstração).
- [ ] Testes automáticos a passar no `main`: `cd mvp && npm run testes`; teste de ponta a ponta (fases 1 a 5 e fase 6).

## D. Ordem recomendada para hoje

1. Integrar o PR #20 e publicar (Vasco), em paralelo com os testes de usabilidade (restante grupo).
2. Ensaio da demonstração com o cenário de erro.
3. Diapositivos com os resultados dos testes.
4. Relatório final, a seguir à apresentação.
