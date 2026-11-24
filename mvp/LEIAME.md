# GetReal AI - MVP funcional (Meta 3, Aula 12)

Evolução do protótipo da Meta 2 (`prototipo/`) para um MVP com conta, dados guardados, IA real e voz. Tudo gratuito: o modelo de IA é aberto e corre num computador do grupo com o [Ollama](https://ollama.com).

## O que tem

| Área | Implementação | Requisitos |
|---|---|---|
| Conta | E09 Entrar, E10 Criar conta (idade mínima de 16 anos), E11 Recuperar palavra-passe, E12 Conta (retirar consentimento, terminar sessão, apagar conta). Bloqueio de 5 minutos depois de 5 tentativas falhadas. | UC-004, RF-C01 a RF-C09, RNF-S03, RNF-S04, RNF-P07 |
| Dados guardados | Supabase (PostgreSQL com regras de acesso por linha) ou, no modo local, o browser. As 13 tabelas do modelo lógico, com as regras RI01 a RI22. Fila no telemóvel quando não há ligação. | RF-34, RI01 a RI22, RNF-F01, RNF-S05, RNF-P02 |
| IA | Perfil do entrevistador e guião, pergunta de seguimento adaptada à resposta à P3, relatório com notas, pontos fortes e excertos. Saída JSON com esquema, validada antes de guardar. | UC-001 a UC-003, RF-30, RF-31, RNF-Q01 a RNF-Q03, RNF-S07 |
| Falhas da IA | 2 novas tentativas (1 s e 3 s); depois, perguntas base e relatório pendente, gerado mais tarde. | RF-20, RF-33, RNF-F02, RNF-F04, RNF-F05 |
| Voz | O entrevistador fala com a voz do browser; a resposta é transcrita ao vivo (ou escrita). Silêncio de 8 s, reformulação por voz ou por botão. | RF-11, RNF-A03 |
| Contacto visual | Medido no telemóvel com o MediaPipe Face Landmarker (orientação do rosto e íris). O vídeo não é mostrado, gravado nem enviado. | D2, RI11, RNF-P01 |

## 1. Correr no portátil (modo local, sem Supabase)

1. Instalar o Node.js 20 ou superior e o Ollama (https://ollama.com/download).
2. Descarregar um modelo (uma vez):
   ```powershell
   ollama pull qwen2.5:3b
   ```
   Sem placa gráfica, o `qwen2.5:3b` gera o entrevistador em cerca de 30 a 60 segundos. Com placa gráfica, o `qwen2.5:7b` ou o `gemma3:4b` escrevem melhor português (escolher com `$env:OLLAMA_MODELO = "qwen2.5:7b"`).
3. Arrancar o servidor:
   ```powershell
   cd mvp
   node servidor-local.mjs
   ```
4. Abrir http://localhost:8080 no Chrome ou no Edge. As contas e os dados ficam neste browser.

Se o Ollama não estiver a correr, a aplicação mostra os estados de IA indisponível e permite treinar com perguntas base (é o cenário de erro da apresentação).

### Testes de usabilidade com telemóveis

O microfone e a câmara só funcionam em HTTPS. Para os participantes usarem o próprio telemóvel, criar um túnel gratuito para o portátil (Cloudflare, sem conta):

```powershell
cloudflared tunnel --url http://localhost:8080
```

O comando mostra um endereço `https://...trycloudflare.com` para abrir no telemóvel. O endereço muda sempre que o túnel arranca. Desligar o túnel no fim de cada sessão.

## 2. Publicar (link aberto para o relatório final)

Arquitetura: site estático no Netlify; conta e dados no Supabase; a Edge Function `ia` do Supabase verifica a sessão e os limites de uso e reencaminha os pedidos para o servidor do grupo (portátil com Ollama, por um túnel). Com o portátil desligado, o site continua a funcionar com perguntas base e relatórios pendentes.

### 2.1 Supabase (plano gratuito)
1. Criar o projeto numa região da União Europeia (RNF-P05).
2. SQL Editor: colar e correr `supabase/schema.sql`.
3. Authentication > Sign In / Providers > Email: ativo. "Confirm email" pode ficar ligado (a aplicação mostra "Confirma o teu e-mail") ou desligado para os testes.
4. Authentication > URL Configuration: em "Site URL", o endereço do Netlify (necessário para a ligação de recuperação da palavra-passe).
5. Publicar a função (com a CLI do Supabase, a partir da pasta `mvp`):
   ```powershell
   npx supabase login
   npx supabase link --project-ref <ref-do-projeto>
   npx supabase functions deploy ia
   ```
6. Segredos da função (Edge Functions > Secrets, ou `npx supabase secrets set ...`):
   - `GETREAL_IA` = `servidor`
   - `IA_URL` = endereço do túnel do portátil (`https://...trycloudflare.com`)
   - `IA_TOKEN` = uma palavra secreta escolhida pelo grupo
7. No portátil, arrancar o servidor com a mesma palavra secreta e o túnel:
   ```powershell
   $env:GETREAL_IA_TOKEN = "a-mesma-palavra-secreta"; node servidor-local.mjs
   ```
   ```powershell
   cloudflared tunnel --url http://localhost:8080
   ```
   Como o endereço do túnel muda, atualizar o segredo `IA_URL` antes de cada sessão (ou criar um túnel com nome fixo numa conta Cloudflare gratuita).

### 2.2 Aplicação
1. Em `js/config.js`, preencher `supabaseUrl` e `supabaseAnonKey` (Project Settings > API). A chave "anon" é pública por definição.
2. Netlify: novo site a partir do repositório GitHub, com Base directory `mvp`, Build command vazio e Publish directory `mvp`. O `netlify.toml` acrescenta cabeçalhos de segurança e esconde `testes/` e `supabase/`.

## 3. Painel do facilitador

Abrir com `?painel=1`. Permite simular respostas, provocar falhas (IA, voz, microfone, ligação, base de dados) e copiar o registo de eventos para o registo de problemas. Outros parâmetros: `?rapido=1` (esperas curtas), `?auto=1` (respostas simuladas), `?semvoz=1` (sem voz do browser).

## 4. Testes

| Teste | Comando | Resultado (25 nov 2026) |
|---|---|---|
| Esquema da base de dados (PostgreSQL em memória, PGlite) | `npm install` e `node testes/teste_schema.mjs` | 25 de 25 |
| Núcleo da IA (cliente falso e Ollama de imitação) | `node testes/teste_ia_nucleo.mjs` | 27 de 27 |
| Ponta a ponta no browser (4 fases) | `node servidor-local.mjs --ia-teste --porta 8081`, abrir `http://localhost:8081/?rapido=1&semvoz=1` e correr `testes/e2e_browser.js` na consola (instruções no ficheiro) | 56 de 56 |

`testes/e2e.mjs` faz o mesmo com Playwright, mas neste computador o Chrome lançado pela linha de comandos não abre ligações; correr noutro computador.

## 5. Desvios ao desenho e limitações (para o relatório)

- **Guião gerado de uma vez.** O desenho previa gerar cada pergunta (gerarPergunta). Para reduzir a espera com um modelo local, o perfil e o guião são gerados numa só chamada; só o seguimento à P3 é gerado a partir da resposta.
- **Latência (RNF-D02).** Com um modelo local sem placa gráfica, o seguimento demora vários segundos e o perfil até um minuto: o RNF-D02 (mediana de 2,5 s) não é cumprido nesse caso. Mede-se com o campo `latenciaMs` guardado em cada pergunta.
- **interpretarResposta** é feito no telemóvel, com uma lista de expressões ("pode repetir", "não percebi"...), e há também o botão "Reformular pergunta".
- **Avatar simulado.** Desenho simples com animação da boca e voz do browser (o enunciado aceita IA simulada justificada; um avatar fotorrealista teria custo e latência incompatíveis com um MVP gratuito).
- **Reconhecimento de voz.** Usa o reconhecimento do browser. No Chrome, o áudio pode ser enviado ao serviço da Google para transcrição (não é guardado pelo GetReal AI), o que contradiz em parte o "no teu telemóvel" da decisão D2. Opções em análise pelo grupo: ver `docs/registo_ia.md`.
- **Contacto visual** é uma estimativa (orientação do rosto e posição das íris), não um medidor de olhar calibrado.
- **Modelos pequenos** podem escrever frases do português do Brasil ou falhar o formato; a validação recusa respostas fora do esquema e a aplicação usa então o modo de recurso.
- **Alternativa paga (opcional):** `GETREAL_IA=anthropic` com `ANTHROPIC_API_KEY` usa o SDK da Anthropic (`npm install` na pasta `mvp`).
