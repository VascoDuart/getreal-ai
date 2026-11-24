# Identificação do utilizador e gravação da entrevista
### GetReal AI - Meta 3 (decisões que fecham os pontos em aberto das Aulas 09 e 10)

**Porquê este documento:** os diagramas de sequência (`docs/06_diagramas_sequencia.md`) e o modelo de domínio (`docs/07_modelo_dominio.md`) deixaram duas questões em aberto: como se identifica o utilizador e o que acontece à gravação de áudio e vídeo. O UC-001 da Fase II exige "utilizador autenticado", mas o protótipo da Meta 2 não tinha ecrã de autenticação. Com a persistência de dados da Fase III, as duas questões têm de ficar decididas.

**Imagens:** o código Mermaid está neste documento e as imagens em `docs/conta/` (SVG e PNG). Os mockups dos ecrãs novos estão em `docs/conta/ecras/`. Para voltar a gerar os diagramas: `node docs/gerar_mermaid.js docs/08_conta_e_gravacao.md docs/conta`.

---

## 1. Decisão D1 - Identificação do utilizador

### 1.1 Opções consideradas

| Critério | Sem conta (identificador do dispositivo) | **E-mail e palavra-passe** | Ligação por e-mail, sem palavra-passe | Google ou Apple |
|---|---|---|---|---|
| Histórico e relatórios ao mudar de telemóvel ou reinstalar | Perde-se | Mantém-se | Mantém-se | Mantém-se |
| Apagar a conta e todos os dados (RGPD) | Difícil de provar a quem pertencem | Simples | Simples | Simples |
| Dados pessoais recolhidos | Nenhum | Só o e-mail | Só o e-mail | Nome, e-mail e foto da conta externa |
| Testes com 5 utilizadores (Aula 12) | Cada teste num telemóvel diferente | Contas de teste fáceis de criar | Cada entrada depende de abrir o e-mail | Exige contas reais dos participantes |
| Esforço no protótipo | Baixo | Baixo com um serviço de autenticação gerido | Médio (envio de e-mails a cada entrada) | Médio (configuração em cada plataforma) |
| Funciona sem depender de outra empresa | Sim | Sim | Sim | Não |

### 1.2 Decisão

**Conta com e-mail e palavra-passe**, gerida por um **serviço de autenticação** externo (por exemplo Supabase Auth ou Firebase Authentication). O GetReal AI nunca vê nem guarda a palavra-passe: guarda só o identificador da conta e o e-mail.

- **Criar conta:** e-mail, palavra-passe (mínimo 8 caracteres), confirmação de ter pelo menos 16 anos e aceitação dos termos e da política de privacidade. A conta fica ativa logo, sem confirmação do e-mail, para não atrasar a primeira entrevista. A confirmação fica para depois do MVP.
- **Sessão iniciada no dispositivo:** depois de entrar, a aplicação abre diretamente no ecrã inicial (E03) até o utilizador terminar sessão. Assim, quem já tem conta não volta a escrever a palavra-passe.
- **Recuperar palavra-passe:** por ligação enviada para o e-mail.
- **Terminar sessão e apagar a conta:** no ecrã novo "Conta" (E12). Apagar a conta remove todos os dados do utilizador (direito ao apagamento, RGPD).

**Fora do MVP, com justificação**
- **Modo convidado:** sem conta, o histórico, o próximo foco e as configurações guardadas não têm dono e perdem-se. Também complicaria o apagamento de dados.
- **Google e Apple:** recolhem mais dados pessoais do que precisamos e dependem de outra empresa. Podem entrar numa versão seguinte, ligados à mesma conta.

### 1.3 Onde entra no percurso

- **Primeira utilização:** Boas-vindas e entrar (E09) → Criar conta (E10) → Consentimento (E01) → Permissões (E02) → Início (E03).
- **Utilizações seguintes no mesmo telemóvel:** abre em E03 (sessão iniciada).
- **Noutro telemóvel ou depois de terminar sessão:** E09 → entrar → E03. O consentimento já está na conta, mas as permissões de câmara e microfone são do telemóvel e voltam a ser pedidas (E02) antes da primeira entrevista nesse telemóvel.

---

## 2. Decisão D2 - Gravação de áudio e vídeo

### 2.1 Decisão (escolhida pelo grupo)

**Não se guarda a gravação.** O áudio e o vídeo da câmara são processados em tempo real no telemóvel, durante a entrevista, e descartados logo a seguir:
- o áudio é transcrito pelo reconhecimento de voz do browser (revisão de 25 nov 2026, abaixo), e fica só o texto (a transcrição);
- o vídeo serve para medir o contacto visual no dispositivo, e fica só a percentagem de tempo a olhar para a câmara.

**Revisão (25 nov 2026, decidida pelo grupo durante a construção do MVP):** a transcrição no próprio telemóvel só existe em alguns browsers. O grupo aceitou que a voz seja transcrita pelo reconhecimento de voz do browser, que no Chrome envia o áudio a um serviço da Google (no Safari, da Apple) só para o transcrever. A decisão central mantém-se: o GetReal AI não grava, não recebe e não guarda áudio nem vídeo; guarda só a transcrição. O vídeo continua a ser processado só no telemóvel. Quando o browser oferece reconhecimento no dispositivo, o MVP usa-o. O texto do consentimento (secção 4.3) diz-o ao utilizador, e o consentimento passou à versão v3.

### 2.2 Justificação

- **Nenhuma funcionalidade do MVP usa a gravação.** O relatório precisa da transcrição e da métrica de olhar, e o MVP não tem um ecrã para rever a entrevista.
- **Minimização de dados (RGPD, artigo 5.º):** só se recolhe o necessário para o fim declarado. Voz e imagem são os dados mais sensíveis do produto. Não os guardar elimina o risco de fuga, de acesso indevido e de pedidos de apagamento desses ficheiros.
- **Coerência com o compromisso central (modelo i\*):** o realismo do avatar penalizava a privacidade. Não guardar a gravação compensa parte desse custo.
- **Menos custo e complexidade:** sem armazenamento de ficheiros grandes, sem quotas e sem regras de retenção para vídeo.

**O que se perde:** o utilizador não pode rever a sua entrevista em vídeo. Se o grupo quiser essa funcionalidade numa versão seguinte, a gravação teria de ser opcional, ficar só no telemóvel e ter um consentimento próprio.

### 2.3 Impacto nos artefactos

| Artefacto | Antes | Depois |
|---|---|---|
| UC-003 Receber relatório (Fase II) | Alternativa "apagar gravação e transcrição" | "Apagar transcrição" (a transcrição e os excertos citados no relatório) |
| Regra RN02 (UC-001, Fase II) | "A voz e o vídeo são dados sensíveis: exigem consentimento e podem ser apagados." | "A voz e o vídeo não são guardados. A voz é transcrita pelo reconhecimento de voz do browser e o vídeo é processado só no telemóvel. A transcrição exige consentimento e pode ser apagada." |
| E01 Consentimento | "a aplicação grava a tua voz e imagem" | Texto novo na secção 4.3 (não grava; transcreve e mede o olhar no telemóvel) |
| E07, E08 e B10 (Meta 2) | "Apagar gravação e transcrição", "Gravação e transcrição apagadas" | "Apagar transcrição", "Transcrição apagada" |
| Diagramas de sequência (Aula 09) | "iniciar gravação", "parar temporizador e gravação", "apagar gravação e transcrição" | Atualizados em `docs/06_diagramas_sequencia.md` |
| Modelo de domínio (Aula 10) | Entidade Gravação, só no dispositivo | Entidade removida. Atualizado em `docs/07_modelo_dominio.md` |
| Protótipo da Meta 2 (`prototipo/`) | Textos de gravação em E01, E07, E08 | Fica como entregue na Meta 2. Os textos novos entram no protótipo funcional da Fase III |

---

## 3. Caso de uso novo: UC-004 Gerir conta

| Campo | Descrição |
|---|---|
| ID e nome | UC-004 Gerir conta |
| Objetivo | Criar uma conta, entrar e sair dela, recuperar a palavra-passe e apagar a conta com todos os dados. |
| Ator principal | Utilizador |
| Ator secundário | Serviço de autenticação (sistema externo) |
| Prioridade | Alta (pré-condição dos UC-001 a UC-003) |
| Pré-condições | Aplicação instalada e com ligação à internet. |
| Pós-condições | Sucesso: utilizador com sessão iniciada no dispositivo (ou sem conta, depois de a apagar). Falha: nenhuma conta criada ou alterada, e a mensagem indica o que fazer. |

**Fluxo principal: criar conta**
1. O utilizador escolhe "Criar conta" no ecrã de boas-vindas (E09).
2. Introduz o e-mail e a palavra-passe e aceita os termos e a política de privacidade (E10).
3. O sistema valida os campos e pede ao Serviço de autenticação que crie a conta.
4. O sistema guarda o utilizador (identificador da conta e e-mail) e inicia a sessão no dispositivo.
5. O sistema mostra o consentimento (E01) e, depois, as permissões (E02).

**Fluxos alternativos**
- **FA1 Entrar com uma conta existente:** em E09, o utilizador escreve o e-mail e a palavra-passe e toca em "Entrar". Se a conta ainda não tem consentimento na versão atual do texto, vai para E01. Se tem, vai para E03.
- **FA2 Recuperar a palavra-passe:** em E09, "Esqueci-me da palavra-passe" abre E11. O utilizador escreve o e-mail e o Serviço de autenticação envia uma ligação. A mensagem de confirmação é sempre a mesma, exista ou não a conta.
- **FA3 Terminar sessão:** em E12, "Terminar sessão" termina a sessão no dispositivo e volta a E09. Os dados ficam na conta.
- **FA4 Apagar conta:** em E12, "Apagar conta" pede confirmação e a palavra-passe. O sistema apaga todos os dados do utilizador (configurações, sessões, transcrições, relatórios e consentimentos) e pede ao Serviço de autenticação que apague a conta. Volta a E09.
- **FA5 Retirar o consentimento:** em E12, "Retirar consentimento" deixa de permitir novas entrevistas (RI19). Os dados mantêm-se até o utilizador os apagar.

**Fluxos de exceção**
- **FE1 E-mail ou palavra-passe errados:** "E-mail ou palavra-passe incorretos." (a mensagem não diz qual dos dois está errado).
- **FE2 E-mail já registado:** "Já existe uma conta com este e-mail." com a ação "Entrar".
- **FE3 Dados inválidos:** e-mail com formato inválido, palavra-passe com menos de 8 caracteres ou termos por aceitar. O erro aparece por baixo do campo.
- **FE4 Demasiadas tentativas:** depois de 5 tentativas falhadas seguidas, a entrada fica bloqueada durante 5 minutos.
- **FE5 Sem ligação ou Serviço de autenticação indisponível:** "Não foi possível ligar. Verifica a ligação e tenta de novo." Nada é criado nem alterado.

**Regras de negócio**
- RN04: cada e-mail corresponde a no máximo uma conta.
- RN05: a palavra-passe só é conhecida pelo Serviço de autenticação. O GetReal AI não a guarda nem a recebe depois do pedido de entrada.
- RN06: apagar a conta é irreversível e remove todos os dados do utilizador.

**Ficha completa:** `docs/09_casos_de_uso.md` (inclui também o consentimento e as permissões como FA6 e FE6).

**Efeito nos outros casos de uso:** a pré-condição "utilizador autenticado" dos UC-001 a UC-003 passa a ser "utilizador com sessão iniciada (UC-004)". O DCU ganha o caso de uso UC-004, associado ao Utilizador e ao ator secundário Serviço de autenticação.

---

## 4. Ecrãs

### 4.1 Ecrãs novos

| Ecrã | Caso de uso | Objetivo | Elementos | Mockup |
|---|---|---|---|---|
| **E09 Boas-vindas e entrar** | UC-004 FA1, FA2 | Entrar numa conta ou ir criar uma. | Marca e frase "Treina entrevistas com um entrevistador de IA."; campos "E-mail" e "Palavra-passe" (com "Mostrar"); botão "Entrar"; "Esqueci-me da palavra-passe"; separador; botão secundário "Criar conta". | `docs/conta/ecras/E09_entrar.png` |
| **E10 Criar conta** | UC-004 FP | Criar a conta. | Campos "E-mail" e "Palavra-passe" (indicação "Pelo menos 8 caracteres", "Mostrar"); caixa "Tenho pelo menos 16 anos e aceito os termos e a política de privacidade" com ligação (AP4, RNF-P07); botão "Criar conta"; "Já tens conta? Entrar". | `docs/conta/ecras/E10_criar_conta.png` e `E10_erros.png` |
| **E11 Recuperar palavra-passe** | UC-004 FA2 | Pedir a ligação para definir uma palavra-passe nova. | Campo "E-mail"; botão "Enviar ligação"; depois do envio, estado de confirmação com "Voltar a entrar". | `docs/conta/ecras/E11_recuperar.png` |
| **E12 Conta** | UC-004 FA3 a FA5, UC-003 | Ver a conta, os dados guardados e sair ou apagar. | E-mail da conta; "Os teus dados": número de sessões e relatórios, "As tuas entrevistas não são gravadas. Guardamos só a transcrição e as notas."; "Retirar consentimento"; "Terminar sessão"; "Apagar conta" (cor de "Terminar"). Abre-se a partir de um ícone de conta no topo de E03. | `docs/conta/ecras/E12_conta.png` e `E12_apagar_conta.png` |

### 4.2 Ecrãs alterados

| Ecrã | Alteração |
|---|---|
| E01 Consentimento | Texto sobre o tratamento sem gravação (secção 4.3). Aparece depois de criar conta, ou ao entrar numa conta sem consentimento na versão atual. |
| E03 Início | Ícone de conta no topo, que abre E12. |
| E07 Relatório e E08 Histórico | "Apagar gravação e transcrição" passa a "Apagar transcrição". A etiqueta passa a "Transcrição apagada". |

### 4.3 Texto novo do consentimento (E01)

> **Antes de começar**
> Para treinares com o entrevistador, a aplicação usa o microfone e a câmara durante a entrevista.
> - **O que fazemos:** a tua voz é transcrita pelo reconhecimento de voz do teu browser (no Chrome, um serviço da Google). O contacto visual é medido no teu telemóvel. Não gravamos áudio nem vídeo.
> - **O que guardamos:** a transcrição das tuas respostas e as notas do relatório, na tua conta.
> - **Para quê:** gerar as legendas e o relatório de feedback. O texto das respostas é analisado por um serviço de IA.
> - **Durante quanto tempo:** até apagares a transcrição de uma sessão ou a tua conta.
>
> ☐ Aceito a transcrição e a análise das minhas entrevistas. · "Continuar" · "Agora não"

### 4.4 Navegação

#### NV-01 - Entrada na aplicação com conta

```mermaid
flowchart LR
    A([Abrir a aplicação]) --> B{Sessão iniciada?}
    B -- Não --> E09[E09 Boas-vindas e entrar]
    E09 -- Criar conta --> E10[E10 Criar conta]
    E10 -- Já tens conta? --> E09
    E09 -- Esqueci-me da palavra-passe --> E11[E11 Recuperar]
    E11 -- Voltar a entrar --> E09
    E10 -- Conta criada --> E01[E01 Consentimento]
    E09 -- Entrar, sem consentimento atual --> E01
    E09 -- Entrar, com consentimento --> C{Permissões neste telemóvel?}
    B -- Sim --> E03[E03 Início]
    E01 -- Aceitar --> E02[E02 Permissões]
    C -- Por pedir --> E02
    C -- Já concedidas --> E03
    E02 --> E03
    E03 -- Ícone de conta --> E12[E12 Conta]
    E12 -- Voltar --> E03
    E12 -- Terminar sessão --> E09
    E12 -- Apagar conta confirmado --> E09
```

#### Transições novas (continuação de `docs/02_navegacao.md`, T01 a T33)

| ID | Origem | Ação | Destino | Condição |
|---|---|---|---|---|
| T34 | Arranque | Abrir a aplicação | E09 | Sem sessão iniciada |
| T35 | Arranque | Abrir a aplicação | E03 | Sessão iniciada |
| T36 | E09 | "Criar conta" | E10 | - |
| T37 | E10 | "Já tens conta? Entrar" | E09 | - |
| T38 | E10 | "Criar conta" (sucesso) | E01 | Conta criada |
| T39 | E09 | "Entrar" (sucesso) | E01 | Conta sem consentimento na versão atual |
| T40 | E09 | "Entrar" (sucesso) | E02 ou E03 | Com consentimento; E02 se as permissões deste telemóvel ainda não foram pedidas |
| T41 | E09 | "Esqueci-me da palavra-passe" | E11 | - |
| T42 | E11 | "Voltar a entrar" | E09 | - |
| T43 | E03 | Ícone de conta | E12 | - |
| T44 | E12 | Voltar | E03 | - |
| T45 | E12 | "Terminar sessão" | E09 | - |
| T46 | E12 | "Apagar conta" confirmado | E09 | Aviso breve "Conta apagada." |
| T47 | E12 | "Retirar consentimento" confirmado | E12 | Fica sem poder iniciar entrevistas até voltar a aceitar |

### 4.5 Estados dos ecrãs novos (continuação de B2 a B10)

**B11. E09, E10 e E11**

| Estado | Ecrã | Texto | Ícone | Ações |
|---|---|---|---|---|
| Carregamento | E09, E10, E11 | O botão principal mostra "A entrar...", "A criar conta..." ou "A enviar..." e fica inativo. | `loader` | Nenhuma |
| Erro: credenciais | E09 | Faixa: **E-mail ou palavra-passe incorretos.** | `alert-circle` | Corrigir e tentar de novo, "Esqueci-me da palavra-passe" |
| Erro: demasiadas tentativas | E09 | Faixa: **Demasiadas tentativas.** Tenta de novo daqui a 5 minutos ou recupera a palavra-passe. | `lock` | "Esqueci-me da palavra-passe" |
| Erro: e-mail já registado | E10 | Por baixo do e-mail: **Já existe uma conta com este e-mail.** | `alert-circle` | "Entrar" |
| Erro: campos inválidos | E10, E11 | Por baixo de cada campo: "Escreve um e-mail válido.", "A palavra-passe precisa de pelo menos 8 caracteres.", "Aceita os termos para continuar." | `alert-circle` | Corrigir o campo |
| Erro: sem ligação ou serviço indisponível | E09, E10, E11 | Faixa: **Não foi possível ligar.** Verifica a ligação e tenta de novo. | `wifi-off` | "Tentar novamente" |
| Sucesso: ligação enviada | E11 | **Verifica o teu e-mail.** Se existir uma conta com este e-mail, enviámos uma ligação para definires uma palavra-passe nova. | `mail` | "Voltar a entrar" |

**B12. E12 Conta**

| Ação | Texto do diálogo | Ícone | Ações | Depois de confirmar |
|---|---|---|---|---|
| Terminar sessão | Sem diálogo: os dados ficam na conta. | `log-out` | - | Vai para E09 |
| Retirar consentimento | **Retirar o consentimento?** Deixas de poder fazer entrevistas até voltares a aceitar. Os teus relatórios ficam guardados. | `shield-off` | "Cancelar" · "Retirar" | Aviso breve: **Consentimento retirado.** |
| Apagar conta | **Apagar a conta?** Apagamos as tuas configurações, sessões, transcrições e relatórios. Esta ação não pode ser desfeita. Campo "Palavra-passe" para confirmar. | `trash-2` | "Cancelar" · "Apagar conta" (cor de "Terminar") | Aviso breve: **Conta apagada.** e vai para E09 |
| Erro ao apagar | Faixa: **Não foi possível apagar a conta.** Os teus dados não foram alterados. | `alert-triangle` | "Tentar novamente" | - |

---

## 5. Requisitos

### 5.1 Requisitos funcionais

| ID | Requisito | Caso de uso | Critério de aceitação |
|---|---|---|---|
| RF-C01 | O utilizador cria uma conta com e-mail e palavra-passe. | UC-004 FP | Com dados válidos, a conta é criada e a sessão fica iniciada em menos de 3 segundos com boa ligação. |
| RF-C02 | O utilizador entra com e-mail e palavra-passe. | UC-004 FA1 | Com credenciais válidas, abre E01, E02 ou E03 conforme o consentimento e as permissões. |
| RF-C03 | A sessão fica iniciada no dispositivo até o utilizador a terminar. | UC-004 | Fechar e abrir a aplicação abre E03 sem pedir a palavra-passe. |
| RF-C04 | O utilizador recupera a palavra-passe por ligação enviada para o e-mail. | UC-004 FA2 | A mensagem de confirmação é igual para e-mails registados e não registados. |
| RF-C05 | O utilizador termina a sessão. | UC-004 FA3 | Volta a E09; ao reabrir, a aplicação pede a entrada. |
| RF-C06 | O utilizador apaga a conta e todos os seus dados. | UC-004 FA4 | Depois de confirmar com a palavra-passe, não fica nenhum registo do utilizador na base de dados e a conta deixa de permitir a entrada. |
| RF-C07 | O utilizador retira o consentimento. | UC-004 FA5 | "Nova entrevista" fica indisponível e mostra o pedido de consentimento. |
| RF-C09 | Antes da primeira entrevista, o utilizador dá o consentimento e as permissões de câmara e microfone. | UC-004 (FA6, FE6), DSS-00 | Sem consentimento ou sem microfone, "Nova entrevista" fica indisponível. |
| RF-C08 | Cada utilizador só vê os seus dados. | Todos | Um pedido com o identificador de outro utilizador é recusado (RI20). |
| RF-G01 | A aplicação não guarda áudio nem vídeo da entrevista. | UC-001 | Depois de uma entrevista, não existe nenhum ficheiro de áudio ou vídeo no telemóvel nem no servidor. |
| RF-G02 | O utilizador apaga a transcrição de uma sessão. | UC-003 | Depois de confirmar, o relatório mostra só as notas e as explicações, sem excertos. |

### 5.2 Requisitos não funcionais associados (integrados no catálogo da Aula 11, `docs/10_rnf_anti_personas.md`)

| ID | Categoria | Requisito | Critério de validação |
|---|---|---|---|
| RNF-S01 | Segurança | A palavra-passe tem pelo menos 8 caracteres e só é guardada pelo Serviço de autenticação, cifrada. | Revisão da base de dados: nenhuma coluna com a palavra-passe. |
| RNF-S02 | Segurança | Toda a comunicação entre a app, a API e os serviços usa HTTPS. | Nenhum pedido HTTP sem cifra nos registos de rede. |
| RNF-S03 | Segurança | Depois de 5 tentativas de entrada falhadas seguidas, a entrada bloqueia 5 minutos. | Teste com 6 tentativas erradas. |
| RNF-S04 | Segurança | As mensagens de erro de entrada e de recuperação não revelam se um e-mail tem conta. | Mesma mensagem para e-mails registados e não registados. |
| RNF-P01 | Privacidade | O áudio e o vídeo do utilizador não são guardados nem enviados aos serviços do GetReal AI; o áudio só vai ao serviço de reconhecimento de voz do browser (D2 revista). | Inspeção dos pedidos de rede e do armazenamento do telemóvel durante uma entrevista. |
| RNF-P02 | Privacidade | Apagar a conta remove todos os dados do utilizador de imediato. | Consulta à base de dados depois de apagar: 0 registos ligados ao utilizador. |
| RNF-U01 | Usabilidade | Criar conta e chegar a E03 leva menos de 2 minutos a um utilizador novo. | Medido nos testes de usabilidade (Aula 12). |
| RNF-A01 | Acessibilidade | Os campos têm rótulos visíveis, os erros aparecem por baixo do campo em texto (não só em cor) e há "Mostrar" na palavra-passe. | Revisão dos ecrãs E09 a E11 e leitor de ecrã. |

---

## 6. Diagramas de sequência da conta

Mesmas convenções dos diagramas da Aula 09. O ator secundário novo é o `:Serviço de autenticação`.

### DSS-04 - Criar conta e entrar (UC-004 FP, FA1)

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant SA as :Serviço de autenticação
    alt criar conta
        U->>S: criarConta(e-mail, palavra-passe, aceitaTermos)
        alt dados inválidos
            S-->>U: erros por baixo dos campos (e-mail, palavra-passe, termos)
        else dados válidos
            S-->>U: "A criar conta..."
            S->>SA: registar(e-mail, palavra-passe)
            alt conta criada
                SA-->>S: identificador da conta + sessão
                S->>S: criar Utilizador (identificador, e-mail), guardar sessão no dispositivo
                S-->>U: E01 Consentimento
            else e-mail já registado
                SA-->>S: erro: e-mail já existe
                S-->>U: "Já existe uma conta com este e-mail." (Entrar)
            end
        end
    else entrar com conta existente
        U->>S: entrar(e-mail, palavra-passe)
        S-->>U: "A entrar..."
        S->>SA: autenticar(e-mail, palavra-passe)
        alt credenciais válidas
            SA-->>S: identificador da conta + sessão
            S->>S: guardar sessão no dispositivo, ler consentimento do Utilizador
            alt sem consentimento na versão atual
                S-->>U: E01 Consentimento
            else com consentimento
                S-->>U: E02 Permissões (se ainda não pedidas neste telemóvel) ou E03 Início
            end
        else credenciais inválidas
            SA-->>S: erro: credenciais inválidas
            S-->>U: "E-mail ou palavra-passe incorretos."
        else 5 tentativas falhadas seguidas
            SA-->>S: erro: demasiadas tentativas
            S-->>U: "Demasiadas tentativas." (tentar daqui a 5 minutos)
        end
    end
    opt sem ligação ou serviço indisponível
        SA--xS: sem resposta
        S-->>U: "Não foi possível ligar." (Tentar novamente)
    end
```

### DSS-05 - Recuperar a palavra-passe (UC-004 FA2)

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant SA as :Serviço de autenticação
    U->>S: esqueciPalavraPasse()
    S-->>U: E11 Recuperar palavra-passe
    U->>S: pedirLigação(e-mail)
    alt e-mail com formato inválido
        S-->>U: "Escreve um e-mail válido."
    else e-mail válido
        S->>SA: enviarLigaçãoDeRecuperação(e-mail)
        SA-->>S: pedido aceite (mesma resposta, exista ou não a conta)
        S-->>U: "Verifica o teu e-mail." (Voltar a entrar)
        Note over U,SA: o utilizador define a palavra-passe nova na página do Serviço de autenticação e volta a E09
    end
```

### DSS-06 - Terminar sessão, retirar consentimento e apagar conta (UC-004 FA3 a FA5)

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilizador
    participant S as :GetReal AI
    participant SA as :Serviço de autenticação
    U->>S: abrirConta()
    S-->>U: E12 Conta (e-mail, número de sessões e relatórios)
    alt terminar sessão
        U->>S: terminarSessão()
        S->>SA: terminarSessão(token)
        S->>S: apagar a sessão guardada no dispositivo
        S-->>U: E09 Boas-vindas e entrar
    else retirar consentimento
        U->>S: retirarConsentimento()
        S-->>U: "Retirar o consentimento?" (Cancelar / Retirar)
        U->>S: confirmarRetirar()
        S->>S: registar dataRevogação no Consentimento
        S-->>U: "Consentimento retirado." (novas entrevistas indisponíveis)
    else apagar conta
        U->>S: apagarConta()
        S-->>U: "Apagar a conta?" com campo de palavra-passe (Cancelar / Apagar conta)
        U->>S: confirmarApagarConta(palavra-passe)
        S->>SA: autenticar(e-mail, palavra-passe)
        alt palavra-passe correta
            SA-->>S: confirmado
            S->>S: apagar configurações, sessões, transcrições, relatórios e consentimentos do Utilizador
            S->>SA: apagarConta(identificador)
            SA-->>S: conta apagada
            S->>S: apagar a sessão guardada no dispositivo
            S-->>U: "Conta apagada." e E09
        else palavra-passe errada
            SA-->>S: erro: credenciais inválidas
            S-->>U: "Palavra-passe incorreta." (a conta não foi alterada)
        else falha ao apagar
            S-->>U: "Não foi possível apagar a conta." Os dados não foram alterados (Tentar novamente)
        end
    end
```

---

## 7. Alterações ao modelo de domínio (aplicadas em `docs/07_modelo_dominio.md`)

| Elemento | Alteração |
|---|---|
| Utilizador | Novos atributos: idConta (identificador no Serviço de autenticação, único), e-mail (único), últimoAcesso. A palavra-passe não faz parte do modelo (RN05). |
| Gravação | Entidade removida (D2). |
| Sessão | `dadosApagadosEm` passa a `transcriçãoApagadaEm`. |
| Regras | RI16 e RI17 revistas (apagar transcrição); novas RI21 (e-mail e idConta únicos) e RI22 (apagar conta remove em cascata todos os dados do utilizador). |
| Persistência | Linha da Gravação substituída por "Áudio e vídeo da entrevista: não se guardam". Tabela `gravacao` removida do modelo lógico; tabela `utilizador` com `id_conta` e `email`. |

## 8. Rastreabilidade

| Elemento | Requisitos | Caso de uso | Diagramas | Ecrãs e estados |
|---|---|---|---|---|
| Criar conta e entrar | RF-C01 a RF-C03, RNF-S01 a RNF-S04, RNF-U01, RNF-A01 | UC-004 FP, FA1 | DSS-04, NV-01 | E09, E10, B11 |
| Recuperar palavra-passe | RF-C04, RNF-S04 | UC-004 FA2 | DSS-05 | E11, B11 |
| Terminar sessão, retirar consentimento, apagar conta | RF-C05 a RF-C07, RNF-P02 | UC-004 FA3 a FA5 | DSS-06 | E12, B12 |
| Dados só do próprio utilizador | RF-C08 | Todos | DS-C1 | - |
| Sem gravação | RF-G01, RNF-P01 | UC-001 | DSS-02a a DSS-02d | E01 (texto novo) |
| Apagar transcrição | RF-G02 | UC-003 | DSS-03 | E07, E08, B10 |
