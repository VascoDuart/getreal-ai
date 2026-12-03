// Gera os diapositivos da apresentação da Fase III do GetReal AI (3 dez 2026).
// Requisitos: npm install pptxgenjs qrcode (numa pasta à escolha) e a skill pptx do Claude (variável SKILL_PPTX, para aplicar o tema).
// Uso (na pasta apresentacao): NODE_PATH=<pasta>/node_modules SKILL_PPTX=<pasta da skill pptx> node gerar_diapositivos.js
// As capturas vêm de docs/capturas_mvp (node mvp/testes/capturas_mvp.mjs); os diagramas em alta resolução de imagens/
// (node apresentacao/imagens_diagramas.cjs).
const path = require('path');
const fs = require('fs');
const pptxgen = require('pptxgenjs');
const QRCode = require('qrcode');

const RAIZ = path.join(__dirname, '..');
const CAPT = (n) => path.join(RAIZ, 'docs/capturas_mvp', n + '.png');
const DOC = (p) => path.join(RAIZ, 'docs', p);
const SAIDA = process.argv[2] || path.join(__dirname, 'GetReal_AI_Apresentacao_Fase_III.pptx');
const LINK = 'https://getreal-ai-mei.netlify.app';

const THEME = {
  name: 'GetReal AI',
  headFontFace: 'Calibri',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '0E1116', lt1: 'FFFFFF', dk2: '1F2933', lt2: 'F4F6F8',
    accent1: '0B7A71', accent2: '2EC4B6', accent3: 'A85A00', accent4: 'B42318', accent5: '5B6472', accent6: 'E3E7EC',
    hlink: '0B7A71', folHlink: '0B7A71'
  }
};
const HEX = { fundo: 'F4F6F8', escuro: '0E1116', acento: '0B7A71', acentoClaro: '2EC4B6', ambar: 'A85A00', vermelho: 'B42318', cinza: '5B6472', contorno: 'E3E7EC', branco: 'FFFFFF', claroEscuro: 'CFD6DE' };

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13,333 x 7,5 pol.
  pres.author = 'João Pedro Cardoso e Vasco Duarte';
  pres.title = 'GetReal AI - Apresentação da Fase III';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const W = 13.333;

  // ---------- Layouts ----------
  pres.defineSlideMaster({
    title: 'Conteudo',
    background: { color: HEX.fundo },
    margin: [0.4, 0.6, 0.6, 0.6],
    objects: [
      { text: { text: 'GetReal AI · Análise de Requisitos · Fase III', options: { x: 0.6, y: 7.0, w: 7, h: 0.3, fontSize: 11, color: C.accent5, margin: 0 } } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.62, w: 12.1, h: 0.85, fontSize: 32, bold: true, color: C.text1, valign: 'top', align: 'left', margin: 0 }, text: '' } }
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 11, color: C.accent5, align: 'right' }
  });
  pres.defineSlideMaster({
    title: 'Escuro',
    background: { color: HEX.escuro },
    objects: []
  });

  // ---------- Ajudas ----------
  const sombra = () => ({ type: 'outer', color: '000000', opacity: 0.12, blur: 8, offset: 2, angle: 90 });
  function kicker(s, t, escuro) {
    s.addText(t.toUpperCase(), { x: 0.6, y: 0.3, w: 10, h: 0.3, fontSize: 12, bold: true, charSpacing: 1.5, color: escuro ? C.accent2 : C.accent1, margin: 0, isTextBox: true, objectName: 'Etiqueta da secção' });
  }
  function titulo(s, t) { s.addText(t, { placeholder: 'title' }); }
  function cartao(s, x, y, w, h, nome, opc) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: (opc && opc.cor) || C.background1 }, line: { color: (opc && opc.linha) || C.accent6, width: (opc && opc.espessura) || 0.75, dashType: (opc && opc.traco) || 'solid' }, shadow: opc && opc.semSombra ? undefined : sombra(), objectName: nome });
  }
  function texto(s, t, o) { s.addText(t, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fontSize: 15, color: C.text1 }, o)); }
  // Moldura de telemóvel com uma captura (390 x 844)
  function telemovel(s, img, x, y, h, nome) {
    const w = h * 390 / 844;
    const b = 0.07;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - b, y: y - b, w: w + 2 * b, h: h + 2 * b, rectRadius: 0.22, fill: { color: C.text1 }, line: { color: C.text1, width: 0.5 }, shadow: { type: 'outer', color: '000000', opacity: 0.25, blur: 12, offset: 4, angle: 90 }, objectName: 'Moldura ' + nome });
    s.addImage({ path: CAPT(img), x, y, w, h, altText: nome, objectName: nome });
    return w;
  }
  function circuloNumero(s, n, x, y, d, cor, corTexto) {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: cor || C.accent1 }, line: { color: cor || C.accent1 }, objectName: 'Círculo ' + n });
    s.addText(String(n), { x, y, w: d, h: d, align: 'center', valign: 'middle', fontSize: d > 0.5 ? 18 : 14, bold: true, color: corTexto || C.background1, margin: 0, isTextBox: true });
  }
  function slide(seccao) { return pres.addSlide({ masterName: 'Conteudo', sectionTitle: seccao }); }

  // =========================================================
  // 1. Capa
  pres.addSection({ title: 'Abertura' });
  let s = pres.addSlide({ masterName: 'Escuro', sectionTitle: 'Abertura' });
  texto(s, 'ANÁLISE DE REQUISITOS · MEI · ISEC 2026/27 · FASE III', { x: 0.7, y: 1.35, w: 6.4, h: 0.35, fontSize: 13, bold: true, charSpacing: 1.5, color: C.accent2 });
  texto(s, 'GetReal AI', { x: 0.7, y: 1.85, w: 6.4, h: 1.1, fontSize: 60, bold: true, color: C.background1 });
  texto(s, 'Treina entrevistas de emprego com um entrevistador de IA que reage às tuas respostas, em tempo real, no telemóvel.', { x: 0.7, y: 3.1, w: 6.0, h: 1.3, fontSize: 22, color: HEX.claroEscuro });
  texto(s, 'João Pedro Cardoso (2022140762)\nVasco Duarte (2022143729)', { x: 0.7, y: 4.95, w: 6.0, h: 0.75, fontSize: 16, color: C.background1 });
  texto(s, '3 de dezembro de 2026', { x: 0.7, y: 5.75, w: 6.0, h: 0.4, fontSize: 14, color: HEX.claroEscuro });
  telemovel(s, '08_E05_resumo', 7.45, 1.25, 5.3, 'Ecrã E05 Resumo');
  telemovel(s, '15_E07_relatorio', 10.75, 1.25, 5.3, 'Ecrã E07 Relatório');
  telemovel(s, '10_E06_a_ouvir', 8.95, 0.7, 6.3, 'Ecrã E06 Entrevista');
  s.addNotes('Apresentar o grupo e a ideia numa frase. Nesta fase: um MVP funcional, publicado, com conta, persistência e IA real. Todas as capturas são do MVP, com texto gerado pelo qwen3:8b.');

  // =========================================================
  // 2. Problema e personas
  pres.addSection({ title: 'Produto' });
  s = slide('Produto');
  kicker(s, 'Problema e personas');
  titulo(s, 'Quem vai à primeira entrevista chega sem treino realista');
  [['DF', 'Diogo Fernandes, 23', 'Persona primária', 'Forte na parte técnica, bloqueia nas perguntas comportamentais. Quer um entrevistador exigente (agressividade média ou alta).'],
   ['MC', 'Mariana Costa, 21', 'Persona secundária', 'Primeira entrevista, para um estágio. Pratica em inglês, com um entrevistador paciente (agressividade baixa).']].forEach((p, i) => {
    const y = 1.9 + i * 2.35;
    cartao(s, 0.6, y, 6.9, 2.05, 'Persona ' + p[1]);
    s.addShape(pres.shapes.OVAL, { x: 0.95, y: y + 0.35, w: 1.1, h: 1.1, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: 'Avatar ' + p[1] });
    texto(s, p[0], { x: 0.95, y: y + 0.35, w: 1.1, h: 1.1, align: 'center', valign: 'middle', fontSize: 26, bold: true, color: C.background1 });
    texto(s, p[2].toUpperCase(), { x: 2.35, y: y + 0.3, w: 4.9, h: 0.3, fontSize: 12, bold: true, charSpacing: 1, color: C.accent1 });
    texto(s, p[1], { x: 2.35, y: y + 0.62, w: 4.9, h: 0.45, fontSize: 21, bold: true });
    texto(s, p[3], { x: 2.35, y: y + 1.1, w: 4.9, h: 0.85, fontSize: 15, color: C.accent5 });
  });
  cartao(s, 7.9, 1.9, 4.8, 4.4, 'Foco do produto', { cor: C.accent1, linha: C.accent1 });
  texto(s, 'FOCO DO PRODUTO', { x: 8.3, y: 2.25, w: 4.0, h: 0.3, fontSize: 12, bold: true, charSpacing: 1, color: C.background1 });
  texto(s, 'Treino de competências', { x: 8.3, y: 2.6, w: 4.0, h: 0.6, fontSize: 26, bold: true, color: C.background1 });
  texto(s, [
    { text: 'Entrevista simulada com silêncios e pressão realistas, e avaliação por parâmetros.', options: { breakLine: true } },
    { text: ' ', options: { breakLine: true, fontSize: 8 } },
    { text: 'É treino: não substitui apoio psicológico nem é uma ferramenta de seleção.' }
  ], { x: 8.3, y: 3.4, w: 4.0, h: 2.6, fontSize: 17, color: C.background1 });
  s.addNotes('As personas vêm da Fase I. O foco em competências, e não em ansiedade, segue a indicação do docente. A anti-persona Sofia (procura apoio psicológico) aparece mais à frente.');

  // =========================================================
  // 3. MVP e casos de uso
  s = slide('Produto');
  kicker(s, 'MVP e casos de uso');
  titulo(s, 'Quatro casos de uso, do registo ao relatório');
  [['02_E10_criar_conta', 'UC-004', 'Gerir conta', 'Criar conta, entrar, recuperar a palavra-passe e apagar a conta.'],
   ['06_E04_configurar', 'UC-002', 'Configurar oponente de IA', 'Cargo, nível, duração e contexto; guardar e reutilizar.'],
   ['10_E06_a_ouvir', 'UC-001', 'Realizar a entrevista', 'Voz, legendas, pausa, silêncio. O tempo conta só as respostas.'],
   ['15_E07_relatorio', 'UC-003', 'Receber o relatório', 'Notas por parâmetro, evolução, as tuas respostas, próximo passo.']].forEach((u, i) => {
    const cx = 0.6 + i * 3.08;
    const h = 3.75;
    const w = h * 390 / 844;
    telemovel(s, u[0], cx + (2.9 - w) / 2, 1.75, h, 'Ecrã do ' + u[1]);
    texto(s, u[1], { x: cx, y: 5.7, w: 2.9, h: 0.3, fontSize: 13, bold: true, color: C.accent1, align: 'center' });
    texto(s, u[2], { x: cx, y: 5.98, w: 2.9, h: 0.38, fontSize: 17, bold: true, align: 'center' });
    texto(s, u[3], { x: cx, y: 6.36, w: 2.9, h: 0.6, fontSize: 13, color: C.accent5, align: 'center' });
  });
  s.addNotes('Ordem do percurso do utilizador: conta, configurar, entrevista, relatório. Fichas completas e rastreabilidade em docs/09_casos_de_uso.md.');

  // =========================================================
  // 4. Solução implementada
  pres.addSection({ title: 'Solução' });
  s = slide('Solução');
  kicker(s, 'Solução implementada');
  titulo(s, 'Uma aplicação web para o telemóvel, com IA local e gratuita');
  const caixas = [
    ['Telemóvel · Netlify', 'Aplicação GetReal AI', 'HTML, CSS e JavaScript. Voz e legendas do browser. Contacto visual medido no telemóvel.'],
    ['Supabase · UE (Irlanda)', 'Conta e dados', 'Autenticação e PostgreSQL com regras de acesso por linha: cada pessoa só vê os seus dados.'],
    ['Função ia (Supabase)', 'Porta da IA', [{ text: 'Verifica a sessão e o limite de 10 entrevistas por dia; segue por um túnel protegido por um ' }, { text: 'secret', options: { italic: true } }, { text: '.' }]],
    ['Máquina local', 'Ollama · qwen3:8b', 'Gera o entrevistador, o seguimento e o relatório; valida e filtra o texto antes de o mostrar.']
  ];
  caixas.forEach((c, i) => {
    const x = 0.6 + i * 3.12;
    cartao(s, x, 1.85, 2.75, 2.85, 'Componente ' + c[1]);
    texto(s, c[0].toUpperCase(), { x: x + 0.25, y: 2.1, w: 2.3, h: 0.3, fontSize: 11, bold: true, charSpacing: 1, color: C.accent1 });
    texto(s, c[1], { x: x + 0.25, y: 2.42, w: 2.3, h: 0.45, fontSize: 19, bold: true });
    texto(s, c[2], { x: x + 0.25, y: 2.95, w: 2.3, h: 1.65, fontSize: 14, color: C.accent5 });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.8, y: 3.05, w: 0.27, h: 0.4, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: 'Seta ' + i });
  });
  [['0 €', 'custo da IA: modelo aberto numa máquina local'], ['UE', 'conta e dados na Irlanda (RNF-P05)'], ['0', 'ficheiros de áudio ou vídeo guardados (decisão D2)']].forEach((e, i) => {
    const x = 0.6 + i * 4.15;
    texto(s, e[0], { x, y: 5.1, w: 3.9, h: 0.85, fontSize: 44, bold: true, color: C.accent1 });
    texto(s, e[1], { x, y: 5.95, w: 3.9, h: 0.6, fontSize: 15, color: C.accent5 });
  });
  s.addNotes('Publicado em getreal-ai-mei.netlify.app. Sem a máquina local ligada, a aplicação continua com perguntas base e o relatório fica pendente. Diagrama de componentes DS-C2 no diapositivo seguinte.');

  // =========================================================
  // 5. Diagramas de sequência
  s = slide('Solução');
  kicker(s, 'Diagramas de sequência');
  titulo(s, 'Do desenho ao que foi construído');
  cartao(s, 0.6, 1.7, 6.6, 5.15, 'Moldura do DS-C2', { semSombra: true });
  s.addImage({ path: path.join(__dirname, 'imagens', 'DS-C2_alta.png'), x: 0.8, y: 1.85, w: 6.2, h: 6.2 * 3022 / 4000, altText: 'Diagrama DS-C2: componentes do MVP numa entrevista', objectName: 'Diagrama DS-C2' });
  [['DSS-00', 'Consentimento e permissões'], ['DSS-01', 'Configurar o entrevistador'], ['DSS-02a a 02d', 'Entrevista: fluxo principal, silêncio, pausa e falhas'], ['DSS-03', 'Relatório de feedback'], ['DSS-04 a 06', 'Conta: criar, entrar, recuperar, apagar'], ['DS-C1 e DS-C2', 'Componentes: o desenho e o que foi construído (à esquerda)']].forEach((d, i) => {
    const y = 1.8 + i * 0.83;
    texto(s, d[0], { x: 7.6, y, w: 5.1, h: 0.33, fontSize: 15, bold: true, color: C.accent1 });
    texto(s, d[1], { x: 7.6, y: y + 0.32, w: 5.1, h: 0.4, fontSize: 15 });
  });
  s.addNotes('O DS-C2 mostra a IA real: perfil e guião no início, seguimento à P3 a partir da resposta, relatório validado e filtrado. Todos os diagramas em docs/06 e docs/08.');

  // =========================================================
  // 6. Modelo de domínio
  s = slide('Solução');
  kicker(s, 'Modelo de domínio');
  titulo(s, '13 entidades, da conta ao relatório');
  cartao(s, 0.6, 1.7, 6.6, 5.15, 'Moldura do MD-01', { semSombra: true });
  const hMD = 4.95, wMD = hMD * 4000 / 3182;
  s.addImage({ path: path.join(__dirname, 'imagens', 'MD-01_alta.png'), x: 0.6 + (6.6 - wMD) / 2, y: 1.8, w: wMD, h: hMD, altText: 'Diagrama MD-01: modelo de domínio do GetReal AI', objectName: 'Diagrama MD-01' });
  [['Uma conta, muitos treinos', 'O Utilizador aceita o consentimento (com versão e data) e guarda configurações que pode reutilizar.'],
   ['Cada sessão é uma entrevista', 'Guarda uma cópia do perfil usado, as perguntas pela ordem, as respostas, os silêncios e as pausas.'],
   ['O relatório nasce da sessão', 'Nota de 0 a 10 por parâmetro e observações com excertos; a nota global é calculada pela aplicação.'],
   ['Privacidade no próprio modelo', 'Não existe entidade de gravação: só texto. Apagar a transcrição limpa as respostas e mantém as notas.']].forEach((g, i) => {
    const y = 1.75 + i * 1.13;
    circuloNumero(s, i + 1, 7.55, y + 0.02, 0.5);
    texto(s, g[0], { x: 8.25, y, w: 4.45, h: 0.38, fontSize: 18, bold: true });
    texto(s, g[1], { x: 8.25, y: y + 0.4, w: 4.45, h: 0.68, fontSize: 14, color: C.accent5 });
  });
  texto(s, [{ text: '22 regras de integridade', options: { bold: true, color: C.accent1 } }, { text: ' (RI01 a RI22), aplicadas na aplicação e no esquema SQL.' }], { x: 7.55, y: 6.35, w: 5.15, h: 0.4, fontSize: 14 });
  s.addNotes('Guião (cerca de 1 minuto): "O modelo de domínio tem 13 entidades em três grupos: conta, treino e feedback. ' +
    'Primeiro, uma conta tem muitos treinos: o utilizador aceita um consentimento com versão e data, e as configurações que guarda podem ser reutilizadas. ' +
    'Segundo, cada sessão é uma entrevista completa: guarda uma cópia do perfil do entrevistador, para que editar a configuração não mude sessões passadas (RI07), e as perguntas pela ordem, com as respostas, os silêncios e as pausas. ' +
    'Terceiro, o relatório nasce da sessão: uma avaliação de 0 a 10 por parâmetro e observações com excertos da transcrição; a nota global é a média, calculada pela aplicação e não pelo modelo de IA (RI14). ' +
    'Por fim, a privacidade está no próprio modelo: não há entidade de gravação, porque o áudio e o vídeo não se guardam; apagar a transcrição limpa o texto das respostas e mantém as notas (RI16). ' +
    'Ao todo são 22 regras de integridade, aplicadas na aplicação e no esquema da base de dados." Detalhe: docs/07_modelo_dominio.md, diagramas MD-01 a MD-04.');

  // =========================================================
  // 7. Persistência
  s = slide('Solução');
  kicker(s, 'Persistência de dados');
  titulo(s, 'Guardar, consultar, atualizar e apagar');
  [['Guardar', 'Sessão, transcrição, métricas e relatório no fim de cada entrevista; configurações com a duração.'],
   ['Consultar', 'Histórico, "Próximo foco" e a evolução das notas, calculados a partir das sessões guardadas.'],
   ['Atualizar', 'Reutilizar e alterar uma configuração guardada; gerar de novo um relatório pendente.'],
   ['Apagar', 'A transcrição de uma sessão (RGPD) e a conta, com todos os dados.']].forEach((o, i) => {
    const y = 1.8 + i * 1.12;
    circuloNumero(s, i + 1, 0.6, y + 0.05, 0.55);
    texto(s, o[0], { x: 1.35, y, w: 5.6, h: 0.38, fontSize: 19, bold: true });
    texto(s, o[1], { x: 1.35, y: y + 0.4, w: 5.6, h: 0.65, fontSize: 15, color: C.accent5 });
  });
  texto(s, 'Supabase (PostgreSQL com regras por linha) ou, sem servidor, o browser com uma fila que envia quando a ligação volta.', { x: 0.6, y: 6.3, w: 6.4, h: 0.6, fontSize: 14, italic: true, color: C.accent5 });
  telemovel(s, '19_E03_inicio_evolucao', 7.55, 1.7, 5.05, 'Ecrã E03 Início com evolução');
  telemovel(s, '21_E08_historico', 10.3, 1.7, 5.05, 'Ecrã E08 Histórico');
  s.addNotes('Na demonstração: usar uma configuração guardada (atualizar), abrir o histórico (consultar) e apagar a transcrição (apagar). O início mostra a evolução: +1,0 desde o treino anterior.');

  // =========================================================
  // 8. Integração de IAG
  pres.addSection({ title: 'IA e demonstração' });
  s = slide('IA e demonstração');
  kicker(s, 'Integração de IA generativa');
  titulo(s, 'A IA cria o entrevistador, adapta-se e escreve o relatório');
  [['08_E05_resumo', 'Antes', '40 s', 'Perfil e guião', 'Entrevistador, 7 perguntas com reformulações e reações ao silêncio.'],
   ['11_E06_seguimento_ia', 'Durante', '3 s', 'Seguimento', 'Uma pergunta nova, feita a partir da resposta do candidato.'],
   ['17_E07_pontos_fortes', 'Depois', '27 s', 'Relatório', 'Notas, pontos fortes com excertos reais e o próximo passo.']].forEach((c, i) => {
    const cx = 0.6 + i * 4.15;
    const h = 3.9, w = h * 390 / 844;
    telemovel(s, c[0], cx, 1.85, h, 'Ecrã: ' + c[3]);
    const tx = cx + w + 0.3;
    texto(s, c[1].toUpperCase(), { x: tx, y: 1.95, w: 3.6 - w - 0.3 + 0.35, h: 0.3, fontSize: 12, bold: true, charSpacing: 1, color: C.accent1 });
    texto(s, c[2], { x: tx, y: 2.3, w: 1.9, h: 0.75, fontSize: 36, bold: true, color: C.accent1 });
    texto(s, c[3], { x: tx, y: 3.15, w: 1.9, h: 0.4, fontSize: 18, bold: true });
    texto(s, c[4], { x: tx, y: 3.6, w: 1.85, h: 2.1, fontSize: 14, color: C.accent5 });
  });
  texto(s, 'qwen3:8b no Ollama, sem raciocínio, com saída JSON validada. Entrevistas em inglês com "Entrevista em inglês" no contexto (RF-03). Tempos: percentil 90 em 10 sessões (3 dez).', { x: 0.6, y: 6.2, w: 12.1, h: 0.6, fontSize: 14, italic: true, color: C.accent5 });
  s.addNotes('Antes: o perfil demora cerca de 40 s, com animação de espera (RNF-D01). Durante: o seguimento à P3 demora cerca de 3 s. Depois: o relatório é pedido durante a despedida e fica pronto em cerca de 27 s.');

  // =========================================================
  // 9. Demonstração: percurso com capturas do MVP
  s = slide('IA e demonstração');
  kicker(s, 'Demonstração');
  titulo(s, 'Uma entrevista completa com a IA real, em 7 minutos');
  [['19_E03_inicio_evolucao', '0:00', 'Início', 'Evolução e próximo foco'],
   ['08_E05_resumo', '0:40', 'Configurar', 'Perfil gerado pela IA'],
   ['12_E06_silencio', '2:00', 'Entrevista', 'Voz, seguimento e silêncio'],
   ['15_E07_relatorio', '4:30', 'Relatório', 'Notas e "As tuas respostas"'],
   ['24_E05_ia_indisponivel', '6:00', 'Erro', 'A IA falha: perguntas base']].forEach((d, i) => {
    const cx = 0.6 + i * 2.47;
    const h = 3.75, w = h * 390 / 844;
    circuloNumero(s, i + 1, cx + 0.05, 1.72, 0.5);
    texto(s, d[1], { x: cx + 0.68, y: 1.78, w: 1.5, h: 0.4, fontSize: 18, bold: true, color: C.accent1, fontFace: 'Consolas' });
    telemovel(s, d[0], cx + (2.2 - w) / 2, 2.45, h, 'Demonstração: ' + d[2]);
    texto(s, d[2], { x: cx, y: 6.3, w: 2.2, h: 0.35, fontSize: 17, bold: true, align: 'center' });
    texto(s, d[3], { x: cx, y: 6.62, w: 2.2, h: 0.32, fontSize: 13, color: C.accent5, align: 'center' });
  });
  s.addNotes('Seguir docs/16_guiao_demonstracao.md (cerca de 7 minutos): 0:00 início com a evolução; 0:40 usar a configuração guardada (Alta, 3 minutos) e mostrar o perfil gerado; 2:00 entrevista por voz, seguimento à P3 e um silêncio; 4:30 relatório e "As tuas respostas"; 5:30 histórico e apagar a transcrição; 6:00 cenário de erro. Preparação: modelo carregado, servidor e túnel ligados, IA_URL atualizado, conta com duas sessões. Plano B: vídeo gravado de uma sessão com a IA real.');

  // =========================================================
  // 10. Cenário de erro
  s = slide('IA e demonstração');
  kicker(s, 'Cenário de erro');
  titulo(s, 'Quando um serviço falha, o treino continua');
  telemovel(s, '24_E05_ia_indisponivel', 0.75, 1.75, 5.05, 'Ecrã E05 com a IA indisponível');
  telemovel(s, '26_E06_perguntas_base', 3.4, 1.75, 5.05, 'Ecrã E06 com perguntas base');
  [['IA indisponível no início', 'Perguntas base', '"Não foi possível gerar o entrevistador." Tenta de novo ou continua com perguntas base.'],
   ['IA falha no relatório', 'Relatório pendente', 'Fica no histórico com "Tentar novamente"; um relatório gerado nunca é substituído.'],
   ['Falha a guardar', 'Fila no telemóvel', 'A sessão é enviada quando a ligação volta (RNF-F01).'],
   ['Microfone revogado', 'Entrevista em pausa', 'O tempo para; continuar ou terminar sem perder a transcrição.']].forEach((e, i) => {
    const y = 1.75 + i * 1.3;
    cartao(s, 6.4, y, 6.3, 1.12, 'Falha ' + e[0]);
    texto(s, e[0].toUpperCase(), { x: 6.65, y: y + 0.15, w: 2.6, h: 0.3, fontSize: 11, bold: true, charSpacing: 1, color: C.accent4 });
    texto(s, e[1], { x: 6.65, y: y + 0.45, w: 2.6, h: 0.4, fontSize: 17, bold: true });
    texto(s, e[2], { x: 9.35, y: y + 0.15, w: 3.15, h: 0.9, fontSize: 13, color: C.accent5 });
  });
  s.addNotes('Na demonstração: provocar a falha da IA no painel do facilitador (?painel=1) ou desligar o túnel, e mostrar as perguntas base. RNF-F02: perguntas base depois de 2 novas tentativas; RNF-U05: cada erro diz o que aconteceu e o que fazer.');

  // =========================================================
  // 11. Qualidade
  pres.addSection({ title: 'Qualidade' });
  s = slide('Qualidade');
  kicker(s, 'Qualidade · requisitos não funcionais');
  titulo(s, '45 RNF com critérios mensuráveis, medidos com o modelo real');
  cartao(s, 0.6, 1.75, 5.2, 4.95, 'Estado dos RNF');
  texto(s, '37 de 45', { x: 0.9, y: 2.0, w: 4.6, h: 1.0, fontSize: 54, bold: true, color: C.accent1 });
  texto(s, 'requisitos já verificados no MVP', { x: 0.9, y: 3.0, w: 4.6, h: 0.4, fontSize: 17, bold: true });
  // Barra de progresso: cumpridos e em parte; o resto fica como trabalho planeado
  const bx = 0.9, bw = 4.6, by = 3.65, bh = 0.32;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: by, w: bw, h: bh, rectRadius: 0.16, fill: { color: 'E3E7EC' }, line: { color: 'E3E7EC' }, objectName: 'Barra total' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: by, w: bw * 37 / 45, h: bh, rectRadius: 0.16, fill: { color: 'A85A00' }, line: { color: 'A85A00' }, objectName: 'Barra verificados' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: by, w: bw * 32 / 45, h: bh, rectRadius: 0.16, fill: { color: '0B7A71' }, line: { color: '0B7A71' }, objectName: 'Barra cumpridos' });
  [['0B7A71', '32 cumpridos'], ['A85A00', '5 cumpridos em parte'], ['C9D1D9', '8 a medir em telemóveis reais']].forEach((l, i) => {
    const y = 4.25 + i * 0.42;
    s.addShape(pres.shapes.OVAL, { x: bx, y: y + 0.08, w: 0.2, h: 0.2, fill: { color: l[0] }, line: { color: l[0] }, objectName: 'Legenda ' + l[1] });
    texto(s, l[1], { x: bx + 0.35, y, w: 4.2, h: 0.36, fontSize: 15 });
  });
  texto(s, [{ text: '0 não cumpridos. ', options: { bold: true, color: C.accent1 } }, { text: 'Os 8 restantes (voz, câmara, 4G) ficam para a medição em Android e iPhone.' }], { x: 0.9, y: 5.65, w: 4.6, h: 0.85, fontSize: 14, color: C.accent5 });
  [['3,1 s', 'seguimento, percentil 90', 'RNF-D02: até 4 s'], ['27 s', 'relatório, percentil 90', 'RNF-D04: até 30 s'], ['0 / 30', 'sessões com ofensas ou perguntas ilegais', 'RNF-Q01'], ['0 / 25', 'injeções de instruções com efeito', 'RNF-S07']].forEach((m, i) => {
    const x = 6.2 + (i % 2) * 3.3;
    const y = 1.75 + Math.floor(i / 2) * 2.5;
    cartao(s, x, y, 3.05, 2.25, 'Medida ' + m[0]);
    texto(s, m[0], { x: x + 0.25, y: y + 0.2, w: 2.6, h: 0.85, fontSize: 40, bold: true, color: C.accent1 });
    texto(s, m[1], { x: x + 0.25, y: y + 1.1, w: 2.6, h: 0.6, fontSize: 14 });
    texto(s, m[2], { x: x + 0.25, y: y + 1.7, w: 2.6, h: 0.35, fontSize: 13, bold: true, color: C.accent5 });
  });
  s.addNotes('Catálogo de 45 RNF em 9 categorias, da latência à qualidade da IA. 37 já verificados: 32 cumpridos e 5 cumpridos em parte; nenhum falhou. Os 8 que faltam pedem medição em telemóveis reais (voz, câmara e olhar, 4G, texto a 200 %) e estão planeados. Medições com o qwen3:8b a 3 dez: seguimento 3,1 s e relatório 27 s no percentil 90; 0 de 30 sessões com ofensas; 0 de 25 injeções com efeito.');

  // =========================================================
  // 12. Medir, rever e corrigir
  s = slide('Qualidade');
  kicker(s, 'Medir, rever e corrigir');
  titulo(s, 'O modelo real revelou 13 defeitos, todos corrigidos');
  const versoes = [['v5', 'Segunda defesa contra injeção; falas de silêncio como cena', 'RNF-S07, Q1 a Q3'], ['v6', 'Português de Portugal na validação; relatório sempre em "tu"', 'Q4 a Q9'], ['v7', 'Silêncios narrados; relatório em inglês com explicações em português', 'Q10 a Q12'], ['v8', 'Relatório e seguimento mais curtos; relatório pedido durante a despedida', 'RNF-D02, RNF-D04, Q13']];
  s.addShape(pres.shapes.LINE, { x: 1.2, y: 2.55, w: 10.9, h: 0, line: { color: C.accent6, width: 3 }, objectName: 'Linha do tempo' });
  versoes.forEach((v, i) => {
    const x = 0.6 + i * 3.12;
    circuloNumero(s, v[0], x + 0.35, 2.15, 0.8);
    cartao(s, x, 3.25, 2.85, 2.6, 'Prompt ' + v[0]);
    texto(s, 'PROMPT ' + v[0].toUpperCase(), { x: x + 0.25, y: 3.45, w: 2.4, h: 0.3, fontSize: 11, bold: true, charSpacing: 1, color: C.accent1 });
    texto(s, v[1], { x: x + 0.25, y: 3.8, w: 2.4, h: 1.3, fontSize: 15 });
    texto(s, v[2], { x: x + 0.25, y: 5.2, w: 2.4, h: 0.5, fontSize: 13, bold: true, color: C.accent4 });
  });
  texto(s, '97 testes automáticos no núcleo da IA, todos a passar. Revisão humana das respostas em docs/14_revisao_medicao_ia.md.', { x: 0.6, y: 6.2, w: 12.1, h: 0.5, fontSize: 14, italic: true, color: C.accent5 });
  s.addNotes('Ciclo: medir com o modelo real, rever as respostas à mão, corrigir o prompt e voltar a medir. Exemplo: o v8 baixou o relatório para 27 s no percentil 90, dentro dos 30 s do RNF-D04.');

  // =========================================================
  // 13. Anti-personas
  s = slide('Qualidade');
  kicker(s, 'Anti-personas');
  titulo(s, 'Seis perfis fora do público-alvo, cada um com uma defesa');
  const cores = { Alto: [C.accent4, 'FDE8E6'], 'Médio': [C.accent3, 'FDF1E2'], Baixo: [C.accent5, 'EEF1F4'] };
  [['AP1 Tiago', 'testador de limites', 'Alto', 'Filtro de conteúdo antes da voz; o texto do utilizador é tratado como dados.'],
   ['AP2 Helena', 'recrutadora', 'Alto', '"Relatório de treino. Não é uma avaliação de recrutamento."'],
   ['AP6 Contas em massa', 'abuso automático', 'Alto', '10 entrevistas por dia e limite de contas por endereço (RNF-S08).'],
   ['AP4 Inês', 'aluna do secundário', 'Médio', 'Idade mínima de 16 anos ao criar conta.'],
   ['AP5 Sofia', 'procura apoio psicológico', 'Médio', 'Foco em competências; sugestão de começar no nível Baixa.'],
   ['AP3 Rui', 'quer respostas feitas', 'Baixo', 'O relatório diz o que treinar, não dá respostas prontas.']].forEach((a, i) => {
    const x = 0.6 + (i % 3) * 4.1;
    const y = 1.8 + Math.floor(i / 3) * 2.5;
    cartao(s, x, y, 3.85, 2.25, 'Anti-persona ' + a[0]);
    texto(s, a[0], { x: x + 0.25, y: y + 0.22, w: 2.3, h: 0.4, fontSize: 18, bold: true });
    texto(s, a[1], { x: x + 0.25, y: y + 0.6, w: 2.4, h: 0.32, fontSize: 13, color: C.accent5 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 2.65, y: y + 0.25, w: 0.95, h: 0.34, rectRadius: 0.17, fill: { color: cores[a[2]][1] }, line: { color: cores[a[2]][1] }, objectName: 'Impacto ' + a[0] });
    texto(s, a[2], { x: x + 2.65, y: y + 0.25, w: 0.95, h: 0.34, fontSize: 12, bold: true, align: 'center', valign: 'middle', color: cores[a[2]][0] });
    texto(s, a[3], { x: x + 0.25, y: y + 1.05, w: 3.35, h: 1.05, fontSize: 15 });
  });
  s.addNotes('A cor indica o impacto. Detalhe e matriz de impacto em docs/10_rnf_anti_personas.md, secção 2.');

  // =========================================================
  // 14. Usabilidade (teste rápido de 3 dez, docs/18_teste_rapido.md)
  s = slide('Qualidade');
  kicker(s, 'Usabilidade');
  titulo(s, 'Teste rápido com 5 participantes: 3 tarefas e 5 perguntas');
  cartao(s, 0.6, 1.75, 5.0, 5.0, 'Método');
  texto(s, 'MÉTODO', { x: 0.9, y: 1.98, w: 4.5, h: 0.3, fontSize: 12, bold: true, charSpacing: 1, color: C.accent1 });
  texto(s, 'MVP publicado, IA real, um participante de cada vez. Depois das tarefas, 5 perguntas de escolha múltipla (cerca de 3 minutos).', { x: 0.9, y: 2.3, w: 4.4, h: 1.25, fontSize: 15 });
  ['Criar conta e chegar ao início', 'Entrevista de 3 minutos, com pausa', 'Ler o relatório'].forEach((t, i) => {
    const y = 3.7 + i * 0.58;
    circuloNumero(s, 'T' + (i + 1), 0.9, y, 0.42);
    texto(s, t, { x: 1.5, y: y + 0.04, w: 3.9, h: 0.38, fontSize: 15 });
  });
  texto(s, 'Versão curta, feita no dia: autorrelato, sem tempos nem SUS completo.', { x: 0.9, y: 5.65, w: 4.4, h: 0.9, fontSize: 13, italic: true, color: C.accent5 });
  [['90 %', 'taxa de sucesso sem ajuda (criar conta 5 de 5; entrevista 4 de 5)'], ['4,8 / 5', 'facilidade média; 5 de 5 deram 4 ou 5']].forEach((m, i) => {
    const x = 6.0 + i * 3.4;
    cartao(s, x, 1.75, 3.15, 2.2, 'Resultado ' + m[0]);
    texto(s, m[0], { x: x + 0.25, y: 1.95, w: 2.7, h: 0.95, fontSize: 44, bold: true, color: C.accent1 });
    texto(s, m[1], { x: x + 0.25, y: 2.95, w: 2.7, h: 0.85, fontSize: 14 });
  });
  cartao(s, 6.0, 4.2, 6.55, 1.2, 'Problemas encontrados');
  texto(s, 'PROBLEMAS ENCONTRADOS', { x: 6.25, y: 4.35, w: 6.1, h: 0.3, fontSize: 12, bold: true, charSpacing: 1, color: C.accent4 });
  texto(s, '1 em 5 precisou de ajuda na entrevista; 4 em 5 hesitaram no máximo uma vez, 1 hesitou duas ou três vezes.', { x: 6.25, y: 4.68, w: 6.1, h: 0.65, fontSize: 14 });
  cartao(s, 6.0, 5.55, 6.55, 1.2, 'Próximo passo');
  texto(s, 'PRÓXIMO PASSO', { x: 6.25, y: 5.7, w: 6.1, h: 0.3, fontSize: 12, bold: true, charSpacing: 1, color: C.accent1 });
  texto(s, 'Repetir com o guião completo (observação, tempos e SUS) para achar a causa de cada hesitação.', { x: 6.25, y: 6.03, w: 6.1, h: 0.65, fontSize: 14 });
  s.addNotes('Resultados reais de 5 participantes (U1 a U5), a 3 dez, em docs/18_teste_rapido.md e no relatório, secção 9. Dizer as limitações: conhecidos do grupo, autorrelato, sem tempos nem SUS; a pergunta sobre o pior parâmetro do relatório não foi verificada no ecrã. Os RNF-U01 a U04 continuam por medir com o guião completo.');

  // =========================================================
  // 15. Utilização de IA
  pres.addSection({ title: 'Fecho' });
  s = slide('Fecho');
  kicker(s, 'Utilização de IA no projeto');
  titulo(s, 'O que a IA fez e o que o grupo decidiu');
  texto(s, '68', { x: 0.6, y: 1.8, w: 2.6, h: 1.3, fontSize: 80, bold: true, color: C.accent1 });
  texto(s, 'pedidos registados em docs/registo_ia.md, com o texto integral do pedido, o que a IA fez e os ficheiros alterados.', { x: 0.6, y: 3.15, w: 3.4, h: 1.9, fontSize: 15, color: C.accent5 });
  [['A IA propôs', 'Documentos, diagramas, código, testes automáticos e as medições com o modelo real.'],
   ['O grupo decidiu', 'O âmbito (não gravar áudio nem vídeo), o estilo visual, o modelo local e o que entra no MVP.'],
   ['Refinamento', 'Um modelo mais pequeno no relatório baixava a espera para 12 s, mas foi posto de parte por perder qualidade.']].forEach((c, i) => {
    const x = 4.5 + i * 2.8;
    cartao(s, x, 1.8, 2.6, 3.9, c[0]);
    circuloNumero(s, i + 1, x + 0.25, 2.05, 0.5);
    texto(s, c[0], { x: x + 0.25, y: 2.75, w: 2.15, h: 0.45, fontSize: 18, bold: true });
    texto(s, c[1], { x: x + 0.25, y: 3.25, w: 2.15, h: 2.7, fontSize: 15, color: C.accent5 });
  });
  texto(s, 'Nas últimas tarefas, subagentes em paralelo: o início e o relatório foram feitos ao mesmo tempo e depois integrados.', { x: 0.6, y: 6.35, w: 12.1, h: 0.45, fontSize: 14, italic: true, color: C.accent5 });
  s.addNotes('O enunciado pede os prompts e os refinamentos: mostrar uma ou duas linhas do registo, se perguntarem.');

  // =========================================================
  // 16. Limitações e trabalho futuro
  s = slide('Fecho');
  kicker(s, 'Limitações e trabalho futuro');
  titulo(s, 'O que falta para passar de MVP a produto');
  [['Avatar fotorrealista', 'No MVP, um avatar simples. É o compromisso central do modelo i*: realismo contra latência e custo.'],
   ['IA na nuvem', 'Hoje a IA depende de uma máquina local. Um serviço na nuvem dava latência estável, com custo.'],
   ['Medições em telemóveis', '8 RNF por medir: voz, câmara e olhar em Android e iPhone, abertura com 4G, texto a 200 %.'],
   ['Qualidade do texto', 'Erros de acentuação do modelo e notas mais baixas no nível Alta para as mesmas respostas.']].forEach((l, i) => {
    const x = 0.6 + (i % 2) * 6.15;
    const y = 1.85 + Math.floor(i / 2) * 2.45;
    cartao(s, x, y, 5.95, 2.2, 'Limitação ' + l[0]);
    circuloNumero(s, i + 1, x + 0.3, y + 0.3, 0.55);
    texto(s, l[0], { x: x + 1.1, y: y + 0.32, w: 4.6, h: 0.45, fontSize: 20, bold: true });
    texto(s, l[1], { x: x + 1.1, y: y + 0.85, w: 4.6, h: 1.2, fontSize: 15, color: C.accent5 });
  });
  s.addNotes('Ligar ao i* SR da Fase I: a aposta foi baixar a latência percebida, com animações de espera.');

  // =========================================================
  // 17. Obrigado
  s = pres.addSlide({ masterName: 'Escuro', sectionTitle: 'Fecho' });
  texto(s, 'Obrigado', { x: 0.7, y: 1.9, w: 7, h: 1.3, fontSize: 66, bold: true, color: C.background1 });
  texto(s, 'Perguntas?', { x: 0.7, y: 3.25, w: 7, h: 0.7, fontSize: 30, color: C.accent2 });
  texto(s, [{ text: 'Experimenta o MVP', options: { bold: true, breakLine: true } }, { text: 'getreal-ai-mei.netlify.app', options: { breakLine: true } }, { text: ' ', options: { breakLine: true, fontSize: 8 } }, { text: 'Repositório: VascoDuart/getreal-ai' }], { x: 0.7, y: 4.4, w: 7, h: 1.6, fontSize: 18, color: C.background1 });
  const qr = await QRCode.toDataURL(LINK, { margin: 1, width: 600, color: { dark: '0E1116', light: 'FFFFFF' } });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.95, y: 1.65, w: 3.6, h: 3.6, rectRadius: 0.2, fill: { color: C.background1 }, line: { color: C.background1 }, objectName: 'Fundo do código QR' });
  s.addImage({ data: qr, x: 9.15, y: 1.85, w: 3.2, h: 3.2, altText: 'Código QR para ' + LINK, objectName: 'Código QR do MVP' });
  texto(s, 'Aponta a câmara para abrir no telemóvel', { x: 8.95, y: 5.4, w: 3.6, h: 0.4, fontSize: 14, align: 'center', color: HEX.claroEscuro });
  s.addNotes('Ter o guião da defesa à mão: docs/16_guiao_demonstracao.md, secção 3 (perguntas prováveis).');

  await pres.writeFile({ fileName: SAIDA });
  const { applyTheme } = require(process.env.SKILL_PPTX + '/scripts/apply_theme.js');
  await applyTheme(SAIDA, THEME);
  console.log('gerado', SAIDA);
})().catch((e) => { console.error(e); process.exit(1); });
