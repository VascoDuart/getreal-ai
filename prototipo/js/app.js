/*
 * GetReal AI - Protótipo de baixa fidelidade (Aula 07)
 * Navegação (docs/02_navegacao.md), estados (docs/03_interacoes_estados.md, Parte B)
 * e simulação da IA generativa com conteúdo pré-definido (js/conteudo.js). Sem backend.
 */
(function () {
  'use strict';

  const C = window.CONTEUDO;
  const $tel = document.getElementById('telefone');

  /* ======================================================================
   * Ícones (traço simples, nomes da biblioteca Lucide)
   * ==================================================================== */
  const ICONES = {
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'bookmark': '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
    'shield-alert': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    'mic-off': '<line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/>',
    'video': '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    'video-off': '<path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="m2 2 20 20"/>',
    'loader': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    'cloud-off': '<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'wifi-off': '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    'log-out': '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><line x1="6" y1="12" x2="15" y2="12"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    'pause': '<line x1="9" y1="5" x2="9" y2="19"/><line x1="15" y1="5" x2="15" y2="19"/>',
    'timer': '<circle cx="12" cy="13" r="8"/><line x1="12" y1="13" x2="12" y2="9"/><line x1="10" y1="2" x2="14" y2="2"/>',
    'file-question': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 10.3c.2-.4.5-.8.9-1a2.1 2.1 0 0 1 2.6.4c.3.4.5.8.5 1.3 0 1.3-2 2-2 2"/><path d="M12 17h.01"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    'message': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'user': '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    'circle': '<circle cx="12" cy="12" r="9"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>'
  };
  function ic(nome, tam, classe) {
    tam = tam || 20;
    if (nome === 'play') {
      return '<svg class="ic ' + (classe || '') + '" width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
    }
    return '<svg class="ic ' + (classe || '') + '" width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[nome] + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* Avatar do mockup v2: formas planas simples (sem fotografia) */
  function avatarSVG(mini) {
    const vb = mini ? '93 40 180 180' : '0 0 366 420';
    const tam = mini ? 'width="56" height="56"' : 'width="366" height="420"';
    return '<svg class="avatar" ' + tam + ' viewBox="' + vb + '" role="img" aria-label="Avatar do entrevistador, do peito para cima">' +
      '<path d="M28 420 C 36 330, 96 292, 183 286 C 270 292, 330 330, 338 420 Z" fill="#2B3A52"/>' +
      '<path d="M140 286 L 183 340 L 226 286 Z" fill="#E9EEF5"/>' +
      '<path d="M173 306 L 183 322 L 193 306 L 189 384 L 183 392 L 177 384 Z" fill="#2E8F86"/>' +
      '<rect x="158" y="230" width="50" height="66" rx="20" fill="#C99A7A"/>' +
      '<g class="cabeca">' +
      '<ellipse cx="183" cy="150" rx="84" ry="102" fill="#D9AC8A"/>' +
      '<path d="M99 140 C 95 58, 146 36, 186 38 C 236 40, 272 72, 267 140 C 257 100, 235 80, 186 78 C 140 78, 111 98, 99 140 Z" fill="#2C2420"/>' +
      '<ellipse cx="153" cy="156" rx="8" ry="9" fill="#2C2420"/>' +
      '<ellipse cx="213" cy="156" rx="8" ry="9" fill="#2C2420"/>' +
      '<path d="M137 136 q 16 -9 32 0" stroke="#2C2420" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M197 136 q 16 -9 32 0" stroke="#2C2420" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<path class="boca" d="M164 208 q 19 10 38 0" stroke="#8E5A48" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '</g></svg>';
  }

  /* ======================================================================
   * Estado
   * ==================================================================== */
  const P = {
    llm: 'normal', semLigacao: false, falhaExport: false, falhaGuardar: false, falhaHistorico: false,
    silencioAuto: false, rapido: false, fluxo: null,
    respostasAuto: true
  };
  function f(ms) { return P.rapido ? Math.round(ms * 0.15) : ms; }

  function novoForm() {
    return { cargo: '', nivel: 'Média', contexto: '', guardar: true, erroCargo: false, vemDeResumo: false };
  }
  function novoEstado() {
    return {
      ecra: 'E01', pilha: [], anim: 'substituir',
      consentMarcado: false, e01: 'normal', saberMais: false,
      perm: { mic: 'pedir', cam: 'pedir' }, e02: 'normal', so: null,
      configs: [], sessoes: [],
      form: novoForm(), e04Erro: null, sugestoesAbertas: false,
      config: null, perfil: null, perfilEstado: null, modoBase: false,
      ent: null, rel: null,
      dialogo: null, folha: null, toast: null
    };
  }
  let S = novoEstado();
  let seq = 0;
  function novoId(p) { seq += 1; return p + Date.now().toString(36) + seq; }

  function dataPt(d) { return d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function hoje() { return dataPt(new Date()); }
  function diasAtras(n) { const d = new Date(); d.setDate(d.getDate() - n); return dataPt(d); }
  function mmss(seg) {
    seg = Math.max(0, Math.ceil(seg));
    return String(Math.floor(seg / 60)).padStart(2, '0') + ':' + String(seg % 60).padStart(2, '0');
  }
  function notaTxt(n) { return n.toFixed(1).replace('.', ','); }
  function notaGlobal(rel) {
    const av = rel.parametros.filter(function (p) { return p.avaliado; });
    return av.reduce(function (s, p) { return s + p.nota; }, 0) / av.length;
  }

  /* ---------- Registo de eventos ---------- */
  const registo = [];
  function log(msg) {
    const t = new Date().toLocaleTimeString('pt-PT');
    registo.push(t + '  [' + S.ecra + '] ' + msg);
    const el = document.getElementById('pRegisto');
    if (el) {
      el.textContent = registo.slice(-80).reverse().join('\n');
    }
  }

  /* ---------- Dados de demonstração ---------- */
  function cfgDiogo() {
    const c = { id: 'C1', cargo: 'Programador júnior', nivel: 'Alta', contexto: 'Foco em perguntas comportamentais' };
    c.perfil = C.gerarPerfil(c);
    return c;
  }
  function cfgMariana() {
    const c = { id: 'C2', cargo: 'Estágio em marketing', nivel: 'Baixa', contexto: 'Primeira entrevista' };
    c.perfil = C.gerarPerfil(c);
    return c;
  }
  function sessaoS1() {
    return {
      id: 'S1', data: hoje(), cargo: 'Programador júnior', nivel: 'Alta', contexto: 'Foco em perguntas comportamentais', duracao: '05:00', estado: 'ok',
      apagado: false, semCamera: false, respostas: 7, passo: 3, relatorio: C.novoRelatorio(false)
    };
  }
  function dadosDemo() {
    S = novoEstado();
    S.consentMarcado = true;
    S.perm = { mic: 'ok', cam: 'ok' };
    S.configs = [cfgDiogo(), cfgMariana()];
    S.sessoes = [
      { id: 'S2', data: diasAtras(2), cargo: 'Programador júnior', nivel: 'Média', duracao: '05:00', estado: 'ok',
        apagado: true, semCamera: false, respostas: 6, passo: 3, relatorio: C.relatorioSoNotas([5, 6, 6, 6]) },
      { id: 'S3', data: diasAtras(5), cargo: 'Programador júnior', nivel: 'Média', duracao: '04:12', estado: 'pendente',
        apagado: false, semCamera: false, respostas: 5, passo: 0, relatorio: null }
    ];
  }
  function usarConfigDiogo() {
    const c = S.configs[0];
    S.config = { cargo: c.cargo, nivel: c.nivel, contexto: c.contexto, guardar: true, idGuardada: c.id };
    S.perfil = c.perfil;
    S.perfilEstado = 'ok';
    S.modoBase = false;
  }

  /* ======================================================================
   * Navegação
   * ==================================================================== */
  function ir(ecra, tipo) {
    tipo = tipo || 'avancar';
    if (tipo === 'avancar') S.pilha.push(S.ecra);
    else if (tipo === 'substituir') S.pilha = [];
    S.anim = tipo;
    S.ecra = ecra;
    S.sugestoesAbertas = false;
    S.folha = null;
    log('Abre ' + ecra);
    render();
  }
  function voltar() {
    const ant = S.pilha.pop() || 'E03';
    S.anim = 'voltar';
    S.ecra = ant;
    S.folha = null;
    log('Voltar para ' + ant);
    render();
  }
  function mostrarAviso(texto) {
    S.toast = texto;
    log('Aviso: ' + texto);
    render();
    const atual = texto;
    setTimeout(function () {
      if (S.toast === atual) {
        S.toast = null;
        const el = $tel.querySelector('.toast');
        if (el) el.remove();
      }
    }, 3000);
  }

  /* ======================================================================
   * Componentes
   * ==================================================================== */
  function cab(titulo, comVoltar, extra) {
    return '<div class="cab">' +
      (comVoltar ? '<button class="btn-voltar" data-a="voltar" aria-label="Voltar">' + ic('arrow-left') + '</button>' : '') +
      (titulo ? '<h1>' + titulo + '</h1>' : '') + '<span class="espaco"></span>' + (extra || '') + '</div>';
  }
  function estadoCheio(o) {
    return '<div class="estado" data-estado="' + (o.id || '') + '">' +
      '<div class="ic-grande">' + ic(o.icone, 30, o.rodar ? 'rodar' : '') + '</div>' +
      '<h2>' + o.titulo + '</h2>' + (o.texto ? '<p class="sec">' + o.texto + '</p>' : '') +
      (o.extra || '') +
      (o.acoes && o.acoes.length ? '<div class="acoes">' + o.acoes.map(function (a) {
        return '<button class="btn ' + a[2] + '" data-a="' + a[1] + '">' + a[0] + '</button>';
      }).join('') + '</div>' : '') + '</div>';
  }
  function faixa(tipo, icone, titulo, texto, acoes) {
    return '<div class="faixa ' + tipo + '" role="status">' + ic(icone, 20) +
      '<div class="corpo"><div><strong>' + titulo + '</strong>' + (texto ? ' ' + texto : '') + '</div>' +
      (acoes ? '<div class="acoes">' + acoes + '</div>' : '') + '</div></div>';
  }

  /* ======================================================================
   * Ecrãs
   * ==================================================================== */
  const TELAS = {};

  /* ---------- E01 Consentimento ---------- */
  TELAS.E01 = function () {
    if (S.e01 === 'saiu') {
      return estadoCheio({ icone: 'log-out', titulo: 'Saíste da aplicação.', texto: 'Simulação: a aplicação foi fechada.',
        acoes: [['Abrir de novo', 'abrirDeNovo', 'prim']] });
    }
    if (S.e01 === 'recusado') {
      return estadoCheio({ id: 'consentimento-recusado', icone: 'shield-alert', titulo: 'Sem consentimento não é possível treinar.',
        texto: 'A entrevista precisa de gravar a tua voz e imagem para gerar o relatório. Podes aceitar quando quiseres.',
        acoes: [['Rever consentimento', 'reverConsentimento', 'prim'], ['Sair', 'sair', 'sec']] });
    }
    return '<div class="conteudo" style="padding-top:40px">' +
      '<div class="marca">GetReal AI</div>' +
      '<h1 class="titulo">Antes de começar</h1>' +
      '<p class="sec">Para treinares com o entrevistador, a aplicação grava a tua voz e imagem durante a entrevista.</p>' +
      '<ul class="lista-info">' +
      '<li>' + ic('mic') + '<div><strong>O que gravamos</strong><span>A tua voz e imagem, só durante a entrevista.</span></div></li>' +
      '<li>' + ic('file-text') + '<div><strong>Para quê</strong><span>Gerar as legendas e o relatório de feedback. As respostas são analisadas por um serviço de IA.</span></div></li>' +
      '<li>' + ic('trash-2') + '<div><strong>Durante quanto tempo</strong><span>Até as apagares. Podes apagar a gravação e a transcrição em cada relatório.</span></div></li>' +
      '</ul>' +
      '<button class="btn-texto" data-a="saberMais">' + (S.saberMais ? 'Mostrar menos' : 'Saber mais') + '</button>' +
      (S.saberMais ? '<p class="sec peq">A gravação é tratada de acordo com o RGPD. Não é usada para outros fins nem vendida. Só os serviços de IA que geram o entrevistador e o relatório a processam. Podes retirar o consentimento quando quiseres.</p>' : '') +
      '</div>' +
      '<div class="rodape">' +
      '<label class="check"><input type="checkbox" data-a="marcarConsent" ' + (S.consentMarcado ? 'checked' : '') + '><span>Aceito a gravação e a análise das minhas entrevistas.</span></label>' +
      '<button class="btn prim" data-a="aceitarConsent" ' + (S.consentMarcado ? '' : 'disabled') + '>Continuar</button>' +
      '<button class="btn-texto centro" data-a="recusarConsent">Agora não</button>' +
      '</div>';
  };

  /* ---------- E02 Permissões ---------- */
  function chipPerm(v) {
    if (v === 'ok') return '<span class="chip acento">' + ic('check', 14) + 'Permitido</span>';
    if (v === 'recusado') return '<span class="chip aviso">Recusado</span>';
    return '<span class="chip">Por pedir</span>';
  }
  TELAS.E02 = function () {
    const volta = S.pilha.length > 0;
    if (S.e02 === 'micRecusado') {
      return cab('', volta) + estadoCheio({ id: 'microfone-recusado', icone: 'mic-off', titulo: 'Sem acesso ao microfone.',
        texto: 'Precisas do microfone para responder ao entrevistador. Ativa-o nas definições do telemóvel.',
        acoes: [['Abrir definições', 'abrirDefinicoes', 'prim'], ['Agora não', 'agoraNaoMic', 'sec']] });
    }
    if (S.e02 === 'camRecusada') {
      return cab('', volta) + estadoCheio({ id: 'camara-recusada', icone: 'video-off', titulo: 'Sem acesso à câmara.',
        texto: 'Podes treinar na mesma, mas o contacto visual não entra no relatório.',
        acoes: [['Abrir definições', 'abrirDefinicoes', 'prim'], ['Continuar sem câmara', 'semCamara', 'sec']] });
    }
    return cab('Câmara e microfone', volta) +
      '<div class="conteudo">' +
      '<p class="sec">Precisamos de dois acessos para a entrevista. Só são usados enquanto treinas.</p>' +
      '<div class="cartao"><div class="estado-perm"><div class="ic-perm">' + ic('mic') + '</div><div class="txt"><strong>Microfone</strong><span class="sec peq">Para responderes ao entrevistador por voz.</span></div>' + chipPerm(S.perm.mic) + '</div></div>' +
      '<div class="cartao"><div class="estado-perm"><div class="ic-perm">' + ic('video') + '</div><div class="txt"><strong>Câmara</strong><span class="sec peq">Para avaliar o contacto visual no relatório. A tua imagem não aparece no ecrã da entrevista.</span></div>' + chipPerm(S.perm.cam) + '</div></div>' +
      '</div>' +
      '<div class="rodape"><button class="btn prim" data-a="pedirPermissoes">Permitir acesso</button></div>';
  };

  /* ---------- E03 Início (proposta C: próximo passo) ---------- */
  function ultimaSessaoAvaliada() {
    return S.sessoes.find(function (s) { return s.estado === 'ok' && s.relatorio; });
  }
  /* Próximo foco: parâmetro avaliado com a nota mais baixa; em empate, segue a ordem de C.ordemFocos */
  function focoDe(rel) {
    const av = rel.parametros.filter(function (p) { return p.avaliado; });
    const min = Math.min.apply(null, av.map(function (p) { return p.nota; }));
    return av.filter(function (p) { return p.nota === min; })
      .sort(function (a, b) { return C.ordemFocos.indexOf(a.id) - C.ordemFocos.indexOf(b.id); })[0];
  }
  TELAS.E03 = function () {
    let h = cab('', false, '<button class="btn-voltar" data-a="abrirHistorico" aria-label="Histórico">' + ic('history') + '</button>');
    h = h.replace('<span class="espaco">', '<span class="marca">GetReal AI</span><span class="espaco">');
    h += '<div class="conteudo inicio">';
    if (S.perm.mic !== 'ok') {
      h += faixa('aviso', 'mic-off', 'Ativa o microfone para começar.', '', '<button class="btn-peq" data-a="ativarMic">Ativar</button>');
    }
    const s = ultimaSessaoAvaliada();
    if (s) {
      const g = notaGlobal(s.relatorio);
      const p = focoDe(s.relatorio);
      h += '<button class="cartao ultimo-treino" data-a="abrirSessao" data-arg="' + s.id + '" data-estado="ultimo-treino" aria-label="Abrir o relatório do último treino">' +
        '<span class="anel" style="--p:' + Math.round(g * 10) + '"><span>' + notaTxt(g) + '</span></span>' +
        '<span class="txt"><strong>Último treino</strong><span class="sec peq">' + s.data + ' · ' + s.nivel + '</span></span>' +
        ic('chevron-right', 20) + '</button>';
      h += '<div class="cartao foco" data-estado="proximo-foco"><span class="rotulo">Próximo foco</span>' +
        '<p class="foco-txt">' + C.focos[p.id] + '</p>' +
        '<span class="sec peq">' + p.nome + ' · ' + p.nota + ' / 10</span>' +
        '<button class="btn prim" data-a="treinarFoco" data-arg="' + s.id + '">Treinar este ponto</button></div>';
    } else {
      h += '<div class="boas-vindas" data-estado="sem-relatorio"><h1 class="titulo">Pronto para treinar?</h1>' +
        '<p class="sec">Faz a primeira entrevista. No fim, o relatório diz-te o que treinar a seguir.</p>' +
        '<ol class="passos-inicio">' +
        '<li><span class="num">1</span>' + ic('user', 18) + '<span>Escolhe o cargo e o estilo do entrevistador</span></li>' +
        '<li><span class="num">2</span>' + ic('mic', 18) + '<span>Responde em voz alta durante 5 minutos</span></li>' +
        '<li><span class="num">3</span>' + ic('file-text', 18) + '<span>Recebe as notas e o próximo foco</span></li>' +
        '</ol></div>';
    }
    h += '<div class="espaco-flex"></div>';
    h += '<button class="btn ' + (s ? 'sec' : 'prim') + '" data-a="novaEntrevista">' + ic('plus', 20) + 'Nova entrevista</button>';
    if (S.configs.length) {
      const n = S.configs.length;
      h += '<button class="btn-texto centro" data-a="verConfigs">' + n + (n === 1 ? ' configuração guardada' : ' configurações guardadas') + ic('chevron-right', 16) + '</button>';
    } else if (!s) {
      h += '<p class="sec peq centrado" data-estado="sem-configuracoes">As configurações que guardares aparecem aqui.</p>';
    }
    h += '</div>';
    return h;
  };

  /* ---------- E04 Configurar oponente ---------- */
  function semAcentos(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function htmlSugestoes() {
    if (!S.sugestoesAbertas) return '';
    const txt = S.form.cargo.trim();
    const lista = C.sugestoesCargo.filter(function (s) {
      return !txt || (semAcentos(s).indexOf(semAcentos(txt)) >= 0 && semAcentos(s) !== semAcentos(txt));
    });
    const exata = C.sugestoesCargo.some(function (s) { return semAcentos(s) === semAcentos(txt); });
    if (exata && !lista.length) return '';
    if (!lista.length) {
      return '<div class="sugestoes"><div class="vazio" data-estado="sem-sugestoes">' + ic('search', 18) +
        '<span>Sem sugestões para "' + esc(txt) + '". Podes usar este cargo na mesma.</span></div></div>';
    }
    return '<div class="sugestoes">' + lista.map(function (s) {
      return '<button data-a="escolherSugestao" data-arg="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('') + '</div>';
  }
  TELAS.E04 = function () {
    const fm = S.form;
    let h = cab('Configurar entrevistador', true) + '<div class="conteudo">';
    if (S.e04Erro === 'guardar') {
      h += faixa('erro', 'alert-triangle', 'Não foi possível guardar a configuração.', 'A entrevista funciona na mesma.',
        '<button class="btn-peq" data-a="continuarConfig">Tentar novamente</button><button class="btn-peq prim" data-a="continuarSemGuardar">Continuar sem guardar</button>');
    }
    h += '<div class="campo"><label for="campoCargo">Cargo</label>' +
      '<input id="campoCargo" class="entrada' + (fm.erroCargo ? ' erro' : '') + '" data-input="cargo" autocomplete="off" placeholder="Ex.: Programador júnior" value="' + esc(fm.cargo) + '">' +
      (fm.erroCargo ? '<p class="msg-erro" id="erroCargo" data-estado="cargo-em-falta">' + ic('alert-circle', 16) + 'Indica o cargo para continuar.</p>' : '') +
      '<div id="sugestoes">' + htmlSugestoes() + '</div></div>';
    h += '<div class="campo"><span class="legenda-campo">Nível de agressividade</span><div class="segmentos" role="radiogroup">' +
      ['Baixa', 'Média', 'Alta'].map(function (n) {
        return '<button role="radio" aria-checked="' + (fm.nivel === n) + '" class="' + (fm.nivel === n ? 'ativo' : '') + '" data-a="nivel" data-arg="' + n + '">' + n + '</button>';
      }).join('') + '</div><p class="sec peq">' + C.niveis[fm.nivel].descricao + '</p></div>';
    h += '<div class="campo"><label for="campoContexto">Contexto (opcional)</label>' +
      '<textarea id="campoContexto" class="entrada" rows="3" data-input="contexto" placeholder="Ex.: Foco em perguntas comportamentais">' + esc(fm.contexto) + '</textarea>' +
      '<div class="chips">' + C.chipsContexto.map(function (c) {
        return '<button class="chip" data-a="chipContexto" data-arg="' + esc(c) + '">' + ic('plus', 14) + esc(c) + '</button>';
      }).join('') + '</div></div>';
    h += '<label class="check"><input type="checkbox" data-a="guardarConfig" ' + (fm.guardar ? 'checked' : '') + '><span>Guardar configuração para reutilizar</span></label>';
    h += '</div><div class="rodape"><button class="btn prim" data-a="continuarConfig">Continuar</button></div>';
    return h;
  };

  /* ---------- E05 Resumo antes de iniciar ---------- */
  TELAS.E05 = function () {
    const c = S.config;
    let h = cab('Resumo', true) + '<div class="conteudo">';
    h += '<div class="cartao"><div class="cartao-top"><span class="rotulo">A tua entrevista</span>' +
      '<button class="btn-texto" data-a="editarConfig">' + ic('pencil', 16) + 'Editar</button></div><dl>' +
      '<div class="linha-dado"><dt>Cargo</dt><dd>' + esc(c.cargo) + '</dd></div>' +
      '<div class="linha-dado"><dt>Agressividade</dt><dd>' + c.nivel + '</dd></div>' +
      '<div class="linha-dado"><dt>Contexto</dt><dd>' + (c.contexto ? esc(c.contexto) : '<span class="sec">Sem contexto</span>') + '</dd></div>' +
      (c.foco ? '<div class="linha-dado" data-estado="foco-da-sessao"><dt>Foco</dt><dd>' + esc(c.foco) + '</dd></div>' : '') +
      '<div class="linha-dado"><dt>Duração</dt><dd>5 minutos</dd></div></dl></div>';

    h += '<div class="cartao"><span class="rotulo">O teu entrevistador</span>';
    if (S.perfilEstado === 'carregar') {
      h += '<div data-estado="perfil-a-carregar" style="display:flex;flex-direction:column;gap:10px">' +
        '<div class="perfil-top"><div class="mini-avatar"></div><div style="flex:1;display:flex;flex-direction:column;gap:8px"><div class="esq" style="width:60%"></div><div class="esq" style="width:85%"></div></div></div>' +
        '<div class="esq"></div><div class="esq" style="width:80%"></div>' +
        '<p class="sec" style="display:flex;gap:8px;align-items:center">' + ic('loader', 18, 'rodar') + 'A preparar o teu entrevistador...</p></div>';
    } else if (S.perfilEstado === 'falha') {
      h += '<div data-estado="perfil-indisponivel" style="display:flex;flex-direction:column;gap:10px">' +
        '<div style="display:flex;gap:10px;align-items:flex-start">' + ic('cloud-off', 22) +
        '<div><strong>Não foi possível gerar o entrevistador.</strong><p class="sec peq" style="margin-top:4px">O serviço de IA não está a responder. Podes tentar de novo ou usar perguntas base para o cargo, sem seguimentos personalizados.</p></div></div>' +
        '<div class="chips"><button class="btn-peq" data-a="tentarPerfil">' + ic('refresh-cw', 16) + 'Tentar novamente</button>' +
        '<button class="btn-peq" data-a="usarPerguntasBase">Usar perguntas base</button></div></div>';
    } else if (S.perfil) {
      const p = S.perfil;
      h += '<div class="perfil-top">' + (p.base ? '<div class="mini-avatar base">' + ic('user', 26) + '</div>' : '<div class="mini-avatar">' + avatarSVG(true) + '</div>') +
        '<div><strong>' + esc(p.nome) + '</strong><span class="sec peq">' + esc(p.papel) + '</span></div></div><dl>' +
        '<div class="linha-dado"><dt>Estilo</dt><dd>' + p.estilo + '</dd></div>' +
        '<div class="linha-dado"><dt>Foco</dt><dd>' + p.foco + '</dd></div>' +
        '<div class="linha-dado"><dt>Perante o silêncio</dt><dd>' + p.silencio + '</dd></div>' +
        '<div class="linha-dado"><dt>Duração</dt><dd>' + p.duracao + '</dd></div></dl>';
    }
    h += '</div>';
    h += '<h2 class="sub">Antes de começar</h2><ul class="lembretes">' +
      '<li>' + ic('eye', 18) + 'Olha para o entrevistador: está junto à câmara.</li>' +
      '<li>' + ic('pause', 18) + 'Podes pausar a qualquer momento.</li>' +
      '<li>' + ic('message', 18) + 'Se não perceberes uma pergunta, pede ao entrevistador para a reformular.</li>' +
      '<li>' + ic('clock', 18) + 'Se ficares em silêncio muito tempo, o entrevistador reage.</li></ul>';
    h += '</div><div class="rodape"><button class="btn prim" data-a="iniciarEntrevista" ' + (S.perfilEstado === 'ok' ? '' : 'disabled') + '>Iniciar entrevista</button></div>';
    return h;
  };

  /* ---------- E06 Entrevista (mockup v2) ---------- */
  function parada(e) {
    return e.pausa || e.micRevogado || P.semLigacao || e.faixa === 'avatar' || !!S.dialogo || S.so === 'definicoes';
  }
  function estadoEntrevista(e) {
    if (e.micRevogado || e.pausa || P.semLigacao) return { txt: 'Em pausa', ponto: 'cinza' };
    if (e.fase === 'ligar') return { txt: 'A ligar', ponto: 'cinza' };
    const quem = e.modoBase ? 'Perguntas base' : 'Entrevistador';
    if (e.modoLegendas) {
      if (e.fase === 'ouvir' || e.fase === 'resposta') return { txt: 'Modo legendas · a ouvir', ponto: 'pulsar' };
      return { txt: 'Modo legendas', ponto: 'cinza' };
    }
    if (e.fase === 'falar') return { txt: quem + ' · a falar', ponto: '' };
    if (e.fase === 'ouvir' || e.fase === 'resposta') return { txt: quem + ' · a ouvir', ponto: 'pulsar' };
    if (e.fase === 'pensar' || e.fase === 'repetir' || e.fase === 'repetirFalhou') return { txt: quem + ' · a pensar', ponto: 'pulsar' };
    return { txt: quem, ponto: 'cinza' };
  }
  function textoLegenda(e) {
    if (e.fase === 'resposta') {
      const pr = e.resposta.split(/\s+/);
      const nr = Math.max(1, Math.ceil(pr.length * Math.min(1, e.faseT / e.faseDur)));
      return pr.slice(0, nr).join(' ');
    }
    if (!e.item || e.fase === 'ligar' || e.fase === 'pensar' || e.fase === 'repetir' || e.fase === 'repetirFalhou') return null;
    if (e.fase === 'falar' && e.faseDur > 0) {
      const pal = e.item.texto.split(/\s+/);
      const n = Math.max(1, Math.ceil(pal.length * Math.min(1, e.faseT / e.faseDur)));
      return pal.slice(0, n).join(' ');
    }
    return e.item.texto;
  }
  TELAS.E06 = function () {
    const e = S.ent;
    const est = estadoEntrevista(e);
    const classes = ['ent-avatar'];
    if (e.modoLegendas) classes.push('estatico');
    else if (!parada(e) && e.fase === 'falar') classes.push('a-falar');
    else if (!parada(e) && (e.fase === 'pensar' || e.fase === 'repetir')) classes.push('a-pensar');

    let h = '<div class="ent">';
    h += '<div class="' + classes.join(' ') + '">' + avatarSVG(false) +
      '<div class="pilula pil-tempo">' + ic('timer', 14) + '<span class="tempo-txt" id="tempo">' + mmss(e.restante) + '</span></div>' +
      '<div class="pilula pil-estado"><span class="ponto ' + est.ponto + '" id="pontoEstado"></span><span class="estado-txt" id="estadoEnt">' + est.txt + '</span></div>';

    if (e.micRevogado) {
      h += '<div class="sobrepor" data-estado="microfone-revogado">' + ic('mic-off', 44) + '<strong>Perdemos o acesso ao microfone.</strong><span>A entrevista está em pausa.</span>' +
        '<button class="btn-peq prim" data-a="abrirDefinicoes">Abrir definições</button></div>';
    } else if (e.pausa) {
      h += '<div class="sobrepor" data-estado="pausa">' + ic('pause', 44) + '<strong>Entrevista em pausa</strong><span>O tempo e a gravação estão parados</span></div>';
    } else if (e.fase === 'ligar') {
      h += '<div class="sobrepor" data-estado="a-ligar">' + ic('loader', 40, 'rodar') + '<strong>A ligar ao entrevistador...</strong></div>';
    }

    if (P.semLigacao) {
      h += '<div class="faixa-ent" data-estado="sem-ligacao">' + ic('wifi-off', 20) + '<div class="corpo"><div><strong>Sem ligação. A entrevista está em pausa.</strong> Retomamos quando a ligação voltar.</div></div></div>';
    } else if (e.faixa === 'avatar') {
      h += '<div class="faixa-ent" data-estado="avatar-indisponivel">' + ic('video-off', 20) + '<div class="corpo"><div><strong>O vídeo e a voz do entrevistador não estão disponíveis.</strong> A entrevista continua em modo legendas: lê as perguntas e responde por voz.</div>' +
        '<div class="acoes"><button class="btn-peq prim" data-a="modoLegendas">Continuar em modo legendas</button><button class="btn-peq perigo" data-a="pedirTerminar">Terminar</button></div></div></div>';
    } else if (e.fase === 'repetir') {
      h += '<div class="faixa-ent" data-estado="llm-a-tentar">' + ic('refresh-cw', 20, 'rodar') + '<div class="corpo"><div><strong>O entrevistador não está a responder.</strong> A tentar de novo...</div></div></div>';
    }
    h += '</div>';

    const leg = textoLegenda(e);
    let rot = e.item && e.item.rotulo === 'DICA' && leg !== null ? 'DICA' : 'LEGENDAS';
    if (e.fase === 'resposta') rot = 'RESPOSTA';
    const nomeRot = { DICA: 'Dica', LEGENDAS: 'Legendas', RESPOSTA: C.rotuloResposta }[rot];
    h += '<div class="ent-legendas' + (rot === 'DICA' ? ' dica' : '') + (rot === 'RESPOSTA' ? ' resposta' : '') + '" data-estado="' + (rot === 'RESPOSTA' ? 'resposta-simulada' : 'legendas') + '"><span class="rotulo" id="rotulo">' + nomeRot + '</span>' +
      (leg === null ? '<p class="espera" id="legenda">...</p>' : '<p id="legenda">' + esc(leg) + '</p>') + '</div>';
    h += '<div class="ent-dica">' + ic('eye', 18) + '<span>Mantém o olhar no entrevistador: o contacto visual conta para o relatório final.</span></div>';
    h += '<div class="ent-espaco"></div>';
    const pausaOff = e.fase === 'ligar' || e.micRevogado || P.semLigacao || e.faixa === 'avatar';
    h += '<div class="ent-botoes">' +
      '<button class="btn-pausa" data-a="alternarPausa" aria-pressed="' + e.pausa + '" ' + (pausaOff ? 'disabled' : '') + '>' +
      (e.pausa ? ic('play', 20) + 'Continuar' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">' + ICONES.pause + '</svg>Pausar') + '</button>' +
      '<button class="btn-terminar" data-a="pedirTerminar">' + ic('log-out', 18) + 'Terminar</button></div>';
    h += '</div>';
    return h;
  };

  /* ---------- E07 Relatório de feedback ---------- */
  function sessaoAtual() {
    return S.rel && S.sessoes.find(function (s) { return s.id === S.rel.sessaoId; });
  }
  TELAS.E07 = function () {
    const s = sessaoAtual();
    const doHistorico = S.rel.origem === 'historico';
    let h = cab(s.estado === 'ok' ? 'Relatório da entrevista' : '', doHistorico);

    if (s.estado === 'gerar') {
      const passos = ['Transcrição', 'Contacto visual', 'Respostas'];
      return h + estadoCheio({ id: 'relatorio-a-gerar', icone: 'loader', rodar: true, titulo: 'A analisar a tua entrevista...',
        texto: 'Demora cerca de 20 segundos.',
        extra: '<ul class="passos">' + passos.map(function (p, i) {
          return '<li class="' + (i < s.passo ? 'feito' : '') + '">' + (i < s.passo ? ic('check', 18) : (i === s.passo ? ic('loader', 18, 'rodar') : ic('circle', 18))) + p + '</li>';
        }).join('') + '</ul>',
        acoes: [['Ir para o início', 'irInicio', 'sec']] });
    }
    if (s.estado === 'vazio') {
      return h + estadoCheio({ id: 'relatorio-sem-respostas', icone: 'file-question', titulo: 'Não há respostas suficientes para avaliar.',
        texto: 'A entrevista terminou antes da primeira resposta completa.',
        acoes: [['Repetir entrevista', 'repetirEntrevista', 'prim'], ['Voltar ao início', 'irInicio', 'sec']] });
    }
    if (s.estado === 'pendente') {
      return h + estadoCheio({ id: 'relatorio-indisponivel', icone: 'cloud-off', titulo: 'O relatório não pode ser gerado agora.',
        texto: 'A tua entrevista está guardada. Geramos o relatório quando o serviço voltar e avisamos-te.',
        acoes: [['Tentar novamente', 'tentarRelatorio', 'prim'], ['Ver no histórico', 'verHistorico', 'sec']] });
    }

    const r = s.relatorio;
    h += '<div class="conteudo" data-estado="relatorio">';
    if (S.rel.faixaExport) {
      h += faixa('erro', 'alert-triangle', 'Não foi possível exportar o relatório.', '', '<button class="btn-peq" data-a="tentarExport">Tentar novamente</button>');
    }
    h += '<p class="sec peq">' + esc(s.cargo) + ' · Agressividade ' + s.nivel.toLowerCase() + ' · ' + s.data + ' · ' + s.duracao + '</p>';
    h += '<div class="cartao"><span class="rotulo">Nota global</span><div class="nota-global"><strong id="notaGlobal">' + notaTxt(notaGlobal(r)) + '</strong><span>/ 10</span></div></div>';
    if (s.apagado) {
      h += faixa('info', 'trash-2', 'Gravação e transcrição apagadas.', 'Ficam só as notas do relatório.');
    }
    h += '<h2 class="sub">Notas por parâmetro</h2>';
    r.parametros.forEach(function (p) {
      const ct = p.contestacao;
      h += '<div class="cartao" data-param="' + p.id + '"><div class="param-top"><strong>' + p.nome + '</strong><span class="param-nota">';
      if (ct && ct.estado === 'ok') h += '<span class="chip ' + (ct.resultado === 'revista' ? 'acento' : '') + '">' + (ct.resultado === 'revista' ? 'Revista' : 'Mantida') + '</span>';
      h += '<b>' + (p.avaliado ? p.nota + ' / 10' : '-') + '</b></span></div>';
      h += '<div class="barra' + (p.avaliado ? '' : ' cinza') + '"><span style="width:' + (p.avaliado ? p.nota * 10 : 0) + '%"></span></div>';
      if (ct && ct.estado === 'ok' && ct.resultado === 'revista') h += '<span class="sec peq">Antes: ' + ct.notaAntes + '</span>';
      if (!s.apagado) {
        h += '<p class="sec" style="font-size:14px">' + esc(ct && ct.estado === 'ok' ? ct.texto : p.explicacao) + '</p>';
        if (ct && ct.estado === 'carregar') {
          h += '<p class="sec peq" style="display:flex;gap:8px;align-items:center" data-estado="contestacao-a-rever">' + ic('loader', 16, 'rodar') + 'A rever a avaliação...</p>';
        } else if (ct && ct.estado === 'falha') {
          h += faixa('erro', 'cloud-off', 'Não foi possível rever a nota agora.', 'A avaliação original mantém-se.', '<button class="btn-peq" data-a="contestarMaisTarde" data-arg="' + p.id + '">Tentar mais tarde</button>');
        } else if (!ct && p.avaliado) {
          h += '<button class="btn-texto" data-a="contestar" data-arg="' + p.id + '">' + ic('message', 16) + 'Contestar avaliação</button>';
        }
      }
      h += '</div>';
    });
    if (!s.apagado) {
      h += '<h2 class="sub">Pontos fortes</h2><ul class="lista">' + r.pontosFortes.map(function (pf) {
        return '<li>' + esc(pf.texto) + (pf.citacao ? '<span class="citacao">"' + esc(pf.citacao) + '"</span>' : '') + '</li>';
      }).join('') + '</ul>';
      h += '<h2 class="sub">Áreas a melhorar</h2><ul class="lista">' + r.areas.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>';
      h += '<div class="cartao"><span class="rotulo">Próximo passo sugerido</span><p style="margin:0;line-height:1.45">' + esc(r.proximo) + '</p></div>';
    }
    h += '<button class="btn sec" data-a="partilhar">' + ic('share', 18) + 'Exportar/partilhar</button>';
    if (!s.apagado) h += '<button class="btn perigo" data-a="pedirApagar" data-arg="' + s.id + '">' + ic('trash-2', 18) + 'Apagar gravação e transcrição</button>';
    h += '</div><div class="rodape"><button class="btn prim" data-a="irInicio">Voltar ao início</button></div>';
    return h;
  };

  /* ---------- E08 Histórico ---------- */
  TELAS.E08 = function () {
    let h = cab('Histórico', true);
    if (P.falhaHistorico) {
      return h + estadoCheio({ id: 'historico-erro', icone: 'alert-triangle', titulo: 'Não foi possível carregar o histórico.',
        acoes: [['Tentar novamente', 'recarregarHistorico', 'prim']] });
    }
    if (!S.sessoes.length) {
      return h + estadoCheio({ id: 'historico-vazio', icone: 'history', titulo: 'Ainda não fizeste nenhuma entrevista.',
        texto: 'As tuas sessões e relatórios aparecem aqui.', acoes: [['Nova entrevista', 'novaEntrevista', 'prim']] });
    }
    h += '<div class="conteudo">';
    S.sessoes.forEach(function (s) {
      let direita = '';
      let etiqueta = '';
      let acoes = '';
      if (s.estado === 'ok') direita = '<span class="nota-peq">' + notaTxt(notaGlobal(s.relatorio)) + ' / 10</span>';
      if (s.estado === 'gerar') direita = '<span class="sec peq">A gerar...</span>';
      if (s.estado === 'pendente') {
        etiqueta = '<span class="etiqueta">' + ic('clock', 15) + 'Relatório pendente</span>';
        acoes = '<button class="btn-peq" data-a="abrirSessao" data-arg="' + s.id + '">Tentar agora</button>';
      }
      if (s.estado === 'vazio') etiqueta = '<span class="etiqueta">' + ic('file-question', 15) + 'Sem respostas para avaliar</span>';
      if (s.estado === 'semRelatorio') direita = '<span class="sec peq">Sem relatório</span>';
      if (s.apagado) etiqueta = '<span class="etiqueta">' + ic('trash-2', 15) + 'Gravação e transcrição apagadas</span>';
      else if (s.estado !== 'gerar') acoes += '<button class="btn-peq perigo" data-a="pedirApagar" data-arg="' + s.id + '">Apagar dados</button>';
      h += '<div class="cartao item-sessao" data-a="abrirSessao" data-arg="' + s.id + '" role="button" tabindex="0">' +
        '<div class="cartao-top"><strong>' + s.data + '</strong>' + direita + '</div>' +
        '<span class="meta">' + esc(s.cargo) + ' · ' + s.nivel + ' · ' + s.duracao + '</span>' + etiqueta +
        (acoes ? '<div class="acoes">' + acoes + '</div>' : '') + '</div>';
    });
    h += '</div>';
    return h;
  };

  /* ======================================================================
   * Camadas: diálogos, folhas, pedidos do sistema, avisos
   * ==================================================================== */
  function camadas() {
    let h = '';
    const d = S.dialogo;
    if (d) {
      if (d.tipo === 'terminar') {
        h += '<div class="camada"><div class="dialogo destrutivo" role="dialog" aria-modal="true" data-estado="confirmar-terminar">' + ic('log-out', 28, 'ic-dlg') +
          '<h2>Terminar a entrevista?</h2><p class="sec">Faltam ' + mmss(S.ent.restante) + '. O relatório só avalia as respostas que deste até agora. O temporizador fica parado enquanto decides.</p>' +
          '<div class="acoes"><button class="btn sec" data-a="cancelarTerminar">Continuar entrevista</button><button class="btn perigo" data-a="confirmarTerminar">Terminar</button></div></div></div>';
      } else if (d.tipo === 'apagar') {
        h += '<div class="camada"><div class="dialogo destrutivo" role="dialog" aria-modal="true" data-estado="confirmar-apagar">' + ic('trash-2', 28, 'ic-dlg') +
          '<h2>Apagar gravação e transcrição?</h2><p class="sec">Esta ação não pode ser desfeita. Ficam só as notas do relatório, sem excertos, e deixa de ser possível contestar notas.</p>' +
          '<div class="acoes"><button class="btn sec" data-a="fecharDialogo">Cancelar</button><button class="btn perigo" data-a="confirmarApagar">Apagar</button></div></div></div>';
      } else if (d.tipo === 'llm') {
        h += '<div class="camada"><div class="dialogo" role="dialog" aria-modal="true" data-estado="llm-indisponivel">' + ic('cloud-off', 28, 'ic-dlg') +
          '<h2>Não foi possível continuar a entrevista.</h2><p class="sec">As tuas respostas até aqui estão guardadas.</p>' +
          '<div class="acoes vertical"><button class="btn prim" data-a="continuarBase">Continuar com perguntas base</button><button class="btn sec" data-a="terminarGuardar">Terminar e guardar</button></div></div></div>';
      }
    }
    const fo = S.folha;
    if (fo) {
      if (fo.tipo === 'contestar') {
        const p = sessaoAtual().relatorio.parametros.find(function (x) { return x.id === fo.param; });
        h += '<div class="camada folha-camada" data-a="fecharFolhaFundo"><div class="folha" role="dialog" aria-modal="true" data-estado="folha-contestar"><div class="pega"></div>' +
          '<h2>Contestar avaliação</h2><p class="sec">' + p.nome + ' · ' + p.nota + ' / 10</p>' +
          '<span class="sec peq">Porque discordas?</span><div class="opcoes">' +
          C.motivosContestacao.map(function (m, i) {
            return '<button class="opcao ' + (fo.motivo === i ? 'ativo' : '') + '" data-a="motivo" data-arg="' + i + '"><span class="marcador"></span>' + m + '</button>';
          }).join('') + '</div>' +
          '<div class="campo"><label for="campoComentario">Comentário (opcional)</label><textarea id="campoComentario" class="entrada" rows="2" data-input="comentario" placeholder="Ex.: Na pergunta do conflito disse que entregámos o trabalho.">' + esc(fo.comentario) + '</textarea></div>' +
          '<div class="acoes" style="display:flex;gap:10px"><button class="btn sec" data-a="fecharFolha">Cancelar</button><button class="btn prim" data-a="enviarContestacao" ' + (fo.motivo === null ? 'disabled' : '') + '>Enviar</button></div></div></div>';
      } else if (fo.tipo === 'configs') {
        h += '<div class="camada folha-camada" data-a="fecharFolhaFundo"><div class="folha" role="dialog" aria-modal="true" data-estado="folha-configuracoes"><div class="pega"></div><h2>Configurações guardadas</h2>' +
          S.configs.map(function (c) {
            return '<div class="cartao item-cfg"><div class="txt"><strong>' + esc(c.cargo) + '</strong>' +
              '<div class="chips"><span class="chip">' + c.nivel + '</span>' + (c.contexto ? '<span class="chip">' + esc(c.contexto) + '</span>' : '') + '</div>' +
              '<span class="sec peq">Entrevistador: ' + esc(c.perfil ? c.perfil.nome : '-') + '</span></div>' +
              '<button class="btn-peq prim" data-a="usarConfig" data-arg="' + c.id + '">Usar</button></div>';
          }).join('') + '<button class="btn sec" data-a="fecharFolha">Fechar</button></div></div>';
      } else if (fo.tipo === 'partilhar') {
        h += '<div class="camada folha-camada" data-a="fecharFolhaFundo"><div class="so-folha" role="dialog" aria-modal="true" data-estado="folha-partilhar">' +
          '<h2>Partilhar relatório</h2><p class="so-nota">Folha de partilha do sistema (simulada)</p>' +
          C.opcoesPartilha.map(function (o) {
            return '<button class="so-linha" style="border:0;cursor:pointer;font:inherit" data-a="exportar" data-arg="' + o.id + '">' + o.nome + '<span>' + ic('chevron-right', 18) + '</span></button>';
          }).join('') + '<button class="so-voltar" data-a="fecharFolha">Cancelar</button></div></div>';
      }
    }
    if (S.so === 'mic' || S.so === 'cam') {
      const txt = S.so === 'mic' ? 'Permitir que o GetReal AI grave áudio?' : 'Permitir que o GetReal AI tire fotografias e grave vídeo?';
      h += '<div class="camada"><div class="so" role="dialog" aria-modal="true" data-estado="pedido-sistema-' + S.so + '"><p>' + txt + '<small>Pedido do sistema operativo (simulado)</small></p>' +
        '<div class="so-botoes"><button data-a="soRecusar">Não permitir</button><button data-a="soPermitir">Permitir</button></div></div></div>';
    } else if (S.so === 'definicoes') {
      h += '<div class="camada folha-camada"><div class="so-folha" role="dialog" aria-modal="true" data-estado="definicoes-sistema"><h2>Definições &gt; GetReal AI</h2>' +
        '<p class="so-nota">Definições do telemóvel (simuladas)</p>' +
        '<div class="so-linha">Microfone<button class="interruptor ' + (S.perm.mic === 'ok' ? 'ligado' : '') + '" data-a="defAlternar" data-arg="mic" aria-label="Microfone"></button></div>' +
        '<div class="so-linha">Câmara<button class="interruptor ' + (S.perm.cam === 'ok' ? 'ligado' : '') + '" data-a="defAlternar" data-arg="cam" aria-label="Câmara"></button></div>' +
        '<button class="so-voltar" data-a="voltarDefinicoes">Voltar à aplicação</button></div></div>';
    }
    if (S.toast) h += '<div class="toast" role="status">' + ic('check', 18) + esc(S.toast) + '</div>';
    return h;
  }

  /* ======================================================================
   * Render
   * ==================================================================== */
  function render() {
    const tela = TELAS[S.ecra]();
    const anim = S.anim ? ' anim-' + S.anim : '';
    $tel.innerHTML = '<div class="ecra' + anim + '" data-ecra="' + S.ecra + '">' + tela + '</div>' + camadas();
    S.anim = null;
    atualizarPainel();
  }

  /* ======================================================================
   * Entrevista (E06): máquina de estados com relógio de 100 ms
   * ==================================================================== */
  function novaEntrevista() {
    return {
      restante: 300, fase: 'ligar', faseT: 0, faseDur: f(2000), item: null, chave: null,
      silencios: {}, reformuladas: {}, respostas: 0, pausa: false, encerramento: false,
      modoLegendas: false, modoBase: S.modoBase, faixa: null, micRevogado: false,
      pendente: null, silencioT: 0, guiao: C.guiao(S.config, S.perfil),
      resposta: null, proxResposta: null, auto: P.respostasAuto, autoRapido: false, autoT: 0
    };
  }
  function pergunta(k) {
    const g = S.ent.guiao.itens[k];
    return { tipo: k === '8' ? 'fecho' : 'pergunta', chave: k, texto: g.texto, rotulo: 'LEGENDAS' };
  }
  function itemDespedida() { return { tipo: 'despedida', texto: S.ent.guiao.itens['9'].texto, rotulo: 'LEGENDAS' }; }
  function proxima(saltarSeguimento) {
    const e = S.ent;
    const ordem = e.guiao.ordem;
    let i = ordem.indexOf(e.chave) + 1;
    while (i < ordem.length && ordem[i] === 'P3.1' && (saltarSeguimento || e.modoBase)) i++;
    if (i <= 0 || i >= ordem.length) return pergunta('8');
    return pergunta(ordem[i]);
  }
  function falar(it) {
    const e = S.ent;
    e.fase = 'falar';
    e.item = it;
    if (it.chave) e.chave = it.chave;
    e.faseT = 0;
    const pal = it.texto.split(/\s+/).length;
    e.faseDur = e.modoLegendas ? 0 : f(Math.max(1500, pal * 300));
    e.silencioT = 0;
    log('Entrevistador: ' + it.texto);
    render();
  }
  function fimFala() {
    const e = S.ent;
    const it = e.item;
    if (it.tipo === 'abertura') { falar(pergunta('P1')); return; }
    if (it.tipo === 'despedida') { terminarEntrevista('fim natural'); return; }
    if (it.depois === 'avancar') { pensarEntao(proxima(true)); return; }
    if (e.encerramento && it.tipo !== 'fecho') { pensarEntao(pergunta('8')); return; }
    e.fase = 'ouvir';
    e.silencioT = 0;
    e.autoT = 0;
    render();
  }
  function pensarEntao(it) {
    const e = S.ent;
    e.pendente = it;
    e.faseT = 0;
    if (P.llm !== 'normal' && !e.modoBase) {
      e.fase = 'repetir';
      e.faseDur = f(3000);
      log('Serviço LLM sem resposta: a tentar de novo');
    } else {
      e.fase = 'pensar';
      e.faseDur = f(1200);
    }
    render();
  }
  function descontar(dt) {
    const e = S.ent;
    e.restante = Math.max(0, e.restante - dt / 1000);
    if (e.restante === 0 && !e.encerramento) {
      e.encerramento = true;
      log('Tempo esgotado (00:00)');
    }
  }
  function tickEntrevista(dt) {
    const e = S.ent;
    if (!e || e.fase === 'fim' || e.fase === 'repetirFalhou' || parada(e)) return;
    switch (e.fase) {
      case 'ligar':
        e.faseT += dt;
        if (e.faseT >= e.faseDur) falar({ tipo: 'abertura', texto: e.guiao.itens.abertura.texto, rotulo: 'LEGENDAS' });
        break;
      case 'falar':
        e.faseT += dt;
        descontar(dt);
        if (e.faseT >= e.faseDur) fimFala();
        else {
          const el = document.getElementById('legenda');
          const t = textoLegenda(e);
          if (el && t !== null) el.textContent = t;
        }
        break;
      case 'resposta':
        e.faseT += dt;
        descontar(dt);
        if (e.faseT >= e.faseDur) {
          e.resposta = null;
          const prox = e.proxResposta;
          if (e.encerramento && prox.tipo !== 'fecho' && prox.tipo !== 'despedida') pensarEntao(pergunta('8'));
          else pensarEntao(prox);
        } else {
          const el = document.getElementById('legenda');
          const t = textoLegenda(e);
          if (el && t !== null) el.textContent = t;
        }
        break;
      case 'ouvir':
        descontar(dt);
        if (e.encerramento && e.item.tipo !== 'fecho') { pensarEntao(pergunta('8')); break; }
        if (e.auto && !P.silencioAuto) {
          e.autoT += dt;
          if (e.autoT >= f(e.autoRapido ? 900 : 2500)) { e.autoT = 0; responder(); }
          break;
        }
        if (P.silencioAuto) {
          e.silencioT += dt;
          if (e.silencioT >= 8000) { log('Silêncio de 8 s (automático)'); silencio(); }
        }
        break;
      case 'pensar':
        e.faseT += dt;
        if (e.faseT >= e.faseDur) falar(e.pendente);
        break;
      case 'repetir':
        e.faseT += dt;
        if (e.faseT >= e.faseDur) {
          if (P.llm === 'uma') { P.llm = 'normal'; log('Serviço LLM recuperou'); falar(e.pendente); }
          else if (P.llm === 'persistente') { e.fase = 'repetirFalhou'; S.dialogo = { tipo: 'llm' }; log('Serviço LLM: falha persistente'); render(); }
          else falar(e.pendente);
        }
        break;
    }
    const tEl = document.getElementById('tempo');
    if (tEl) tEl.textContent = mmss(e.restante);
  }
  function podeOuvir() {
    return S.ecra === 'E06' && S.ent && S.ent.fase === 'ouvir' && !parada(S.ent);
  }
  function responder() {
    if (!podeOuvir()) return;
    const e = S.ent;
    e.respostas += 1;
    const texto = C.respostas[e.chave] || C.respostas.P1;
    log('Utilizador respondeu (simulado): ' + texto);
    e.proxResposta = (e.item.tipo === 'fecho' || e.chave === '8') ? itemDespedida() : proxima(false);
    e.resposta = texto;
    e.fase = 'resposta';
    e.faseT = 0;
    e.faseDur = f(Math.max(2000, texto.split(/\s+/).length * 220));
    render();
  }
  function silencio() {
    if (!podeOuvir()) return;
    const e = S.ent;
    log('Silêncio prolongado');
    if (e.chave === '8') { pensarEntao(itemDespedida()); return; }
    const n = (e.silencios[e.chave] || 0) + 1;
    e.silencios[e.chave] = n;
    if (e.modoBase) {
      pensarEntao({ tipo: 'reacao', texto: C.silencioBase, rotulo: 'LEGENDAS', depois: 'avancar' });
      return;
    }
    const nivel = S.config.nivel;
    const r = C.silencio[nivel];
    pensarEntao({ tipo: 'reacao', texto: n === 1 ? r[0] : r[1], rotulo: nivel === 'Baixa' ? 'DICA' : 'LEGENDAS', depois: n >= 2 ? 'avancar' : null });
  }
  function reformular() {
    if (!podeOuvir()) return;
    const e = S.ent;
    const k = e.chave;
    log('Pedido de reformulação');
    if (!k || e.reformuladas[k]) {
      pensarEntao({ tipo: 'reacao', texto: C.recusaReformular, rotulo: 'LEGENDAS' });
      return;
    }
    e.reformuladas[k] = true;
    pensarEntao({ tipo: k === '8' ? 'fecho' : 'pergunta', chave: k, texto: e.guiao.itens[k].reform, rotulo: 'LEGENDAS' });
  }
  function terminarEntrevista(motivo) {
    const e = S.ent;
    e.fase = 'fim';
    const s = {
      id: novoId('S'), data: hoje(), cargo: S.config.cargo, nivel: S.config.nivel, contexto: S.config.contexto, duracao: mmss(300 - e.restante),
      estado: 'gerar', apagado: false, semCamera: S.perm.cam !== 'ok', respostas: e.respostas, passo: 0, relatorio: null
    };
    S.sessoes.unshift(s);
    log('Entrevista terminada (' + motivo + '), ' + e.respostas + ' respostas');
    S.rel = { sessaoId: s.id, origem: 'entrevista', faixaExport: false };
    gerarRelatorio(s);
    ir('E07', 'substituir');
  }

  /* ---------- Geração do relatório (simulada) ---------- */
  function gerarRelatorio(s) {
    s.estado = 'gerar';
    s.passo = 0;
    const passo = function () {
      s.passo += 1;
      if (s.passo < 3) {
        if (S.ecra === 'E07' && S.rel && S.rel.sessaoId === s.id) render();
        setTimeout(passo, f(1200));
        return;
      }
      if (s.respostas === 0) { s.estado = 'vazio'; log('Relatório: sem respostas para avaliar'); }
      else if (P.llm !== 'normal') {
        if (P.llm === 'uma') P.llm = 'normal';
        s.estado = 'pendente';
        log('Relatório: Serviço LLM indisponível, fica pendente');
      } else {
        s.relatorio = C.novoRelatorio(s.semCamera);
        s.estado = 'ok';
        log('Relatório gerado');
      }
      if ((S.ecra === 'E07' && S.rel && S.rel.sessaoId === s.id) || S.ecra === 'E08') render();
    };
    setTimeout(passo, f(1200));
  }

  /* ---------- Perfil do entrevistador (simulado) ---------- */
  function gerarPerfilAsync() {
    S.perfilEstado = 'carregar';
    S.perfil = null;
    const cfg = S.config;
    setTimeout(function () {
      if (S.config !== cfg) return;
      if (P.llm !== 'normal') {
        if (P.llm === 'uma') P.llm = 'normal';
        S.perfilEstado = 'falha';
        log('Serviço LLM indisponível ao gerar o perfil');
      } else {
        S.perfil = C.gerarPerfil(cfg);
        S.perfilEstado = 'ok';
        log('Perfil gerado: ' + S.perfil.nome + ' (' + cfg.nivel + ')');
        if (cfg.guardar) {
          const reg = { id: cfg.idGuardada || novoId('C'), cargo: cfg.cargo, nivel: cfg.nivel, contexto: cfg.contexto, perfil: S.perfil };
          const i = S.configs.findIndex(function (c) { return c.id === reg.id; });
          if (i >= 0) S.configs[i] = reg; else S.configs.unshift(reg);
          cfg.idGuardada = reg.id;
        }
      }
      if (S.ecra === 'E05') render();
    }, f(1500));
  }

  /* ---------- Permissões ---------- */
  function avaliarPermissoes() {
    if (S.perm.mic === 'ok' && S.perm.cam === 'ok') {
      S.e02 = 'normal';
      log('Permissões concedidas');
      ir('E03', 'substituir');
      return;
    }
    S.e02 = S.perm.mic !== 'ok' ? 'micRecusado' : 'camRecusada';
    render();
  }

  /* ======================================================================
   * Ações da interface
   * ==================================================================== */
  const A = {
    voltar: voltar,
    /* E01 */
    marcarConsent: function (el) { S.consentMarcado = el.checked; render(); },
    saberMais: function () { S.saberMais = !S.saberMais; render(); },
    aceitarConsent: function () { log('Consentimento aceite'); ir('E02'); },
    recusarConsent: function () { S.e01 = 'recusado'; log('Consentimento recusado'); render(); },
    reverConsentimento: function () { S.e01 = 'normal'; render(); },
    sair: function () { S.e01 = 'saiu'; log('Saiu da aplicação'); render(); },
    abrirDeNovo: function () { S.e01 = 'normal'; ir('E01', 'substituir'); },
    /* E02 */
    pedirPermissoes: function () {
      if (S.perm.mic !== 'ok') S.so = 'mic';
      else if (S.perm.cam !== 'ok') S.so = 'cam';
      else { avaliarPermissoes(); return; }
      render();
    },
    soPermitir: function () { respostaSO('ok'); },
    soRecusar: function () { respostaSO('recusado'); },
    abrirDefinicoes: function () { S.so = 'definicoes'; log('Abre definições do sistema'); render(); },
    defAlternar: function (el, arg) { S.perm[arg] = S.perm[arg] === 'ok' ? 'recusado' : 'ok'; render(); },
    voltarDefinicoes: function () {
      S.so = null;
      if (S.ecra === 'E06' && S.ent && S.ent.micRevogado) {
        if (S.perm.mic === 'ok') { S.ent.micRevogado = false; S.ent.pausa = true; log('Microfone reativado; entrevista em pausa'); }
        render();
      } else if (S.ecra === 'E02') avaliarPermissoes();
      else render();
    },
    agoraNaoMic: function () { ir('E03', 'substituir'); },
    semCamara: function () { log('Continua sem câmara'); ir('E03', 'substituir'); },
    /* E03 */
    abrirHistorico: function () { ir('E08'); },
    verConfigs: function () { S.folha = { tipo: 'configs' }; render(); },
    treinarFoco: function (el, id) {
      const s = S.sessoes.find(function (x) { return x.id === id; });
      const p = focoDe(s.relatorio);
      S.config = { cargo: s.cargo, nivel: s.nivel, contexto: s.contexto || '', guardar: false, idGuardada: null, foco: C.focos[p.id] };
      S.perfil = C.gerarPerfil(S.config);
      S.perfilEstado = 'ok';
      S.modoBase = false;
      log('Treinar este ponto: ' + C.focos[p.id]);
      ir('E05');
    },
    ativarMic: function () { S.e02 = S.perm.mic === 'recusado' ? 'micRecusado' : 'normal'; ir('E02'); },
    novaEntrevista: function () { S.form = novoForm(); S.e04Erro = null; ir('E04'); },
    usarConfig: function (el, id) {
      const c = S.configs.find(function (x) { return x.id === id; });
      S.config = { cargo: c.cargo, nivel: c.nivel, contexto: c.contexto, guardar: true, idGuardada: c.id };
      S.perfil = c.perfil;
      S.perfilEstado = 'ok';
      S.modoBase = false;
      log('Usa configuração guardada: ' + c.cargo + ' (' + c.nivel + ')');
      ir('E05');
    },
    /* E04 */
    escolherSugestao: function (el, s) { S.form.cargo = s; S.form.erroCargo = false; S.sugestoesAbertas = false; render(); },
    nivel: function (el, n) { S.form.nivel = n; render(); },
    chipContexto: function (el, c) {
      const atual = S.form.contexto.trim();
      if (atual.indexOf(c) < 0) S.form.contexto = atual ? atual + '; ' + c : c;
      render();
    },
    guardarConfig: function (el) { S.form.guardar = el.checked; },
    continuarConfig: function () {
      const fm = S.form;
      if (!fm.cargo.trim()) {
        fm.erroCargo = true;
        log('Erro: cargo em falta');
        render();
        const inp = document.getElementById('campoCargo');
        if (inp) inp.focus();
        return;
      }
      if (fm.guardar && P.falhaGuardar) {
        S.e04Erro = 'guardar';
        log('Erro ao guardar configuração');
        render();
        return;
      }
      prosseguirConfig();
    },
    continuarSemGuardar: function () { S.form.guardar = false; prosseguirConfig(); },
    /* E05 */
    editarConfig: function () {
      S.form = { cargo: S.config.cargo, nivel: S.config.nivel, contexto: S.config.contexto, guardar: S.config.guardar, erroCargo: false, vemDeResumo: true };
      S.e04Erro = null;
      ir('E04');
    },
    tentarPerfil: function () { log('Tentar gerar perfil de novo'); gerarPerfilAsync(); render(); },
    usarPerguntasBase: function () {
      S.perfil = C.perfilBase(S.config);
      S.perfilEstado = 'ok';
      S.modoBase = true;
      log('Usa perguntas base');
      render();
    },
    iniciarEntrevista: function () {
      if (S.perm.mic !== 'ok') { A.ativarMic(); return; }
      S.ent = novaEntrevista();
      log('Inicia entrevista: ' + S.config.cargo + ' (' + S.config.nivel + ')');
      ir('E06', 'substituir');
    },
    /* E06 */
    alternarPausa: function () {
      const e = S.ent;
      e.pausa = !e.pausa;
      log(e.pausa ? 'Pausa' : 'Retoma');
      render();
    },
    pedirTerminar: function () { S.dialogo = { tipo: 'terminar' }; log('Pede para terminar'); render(); },
    cancelarTerminar: function () { S.dialogo = null; log('Continua a entrevista'); render(); },
    confirmarTerminar: function () { S.dialogo = null; terminarEntrevista('terminada pelo utilizador'); },
    modoLegendas: function () {
      const e = S.ent;
      e.faixa = null;
      e.modoLegendas = true;
      if (e.fase === 'falar') e.faseDur = 0;
      log('Modo legendas');
      render();
    },
    continuarBase: function () {
      const e = S.ent;
      S.dialogo = null;
      e.modoBase = true;
      log('Continua com perguntas base');
      falar(e.pendente);
    },
    terminarGuardar: function () { S.dialogo = null; terminarEntrevista('falha do Serviço LLM'); },
    /* E07 */
    irInicio: function () { ir('E03', 'substituir'); },
    repetirEntrevista: function () { ir('E05'); },
    tentarRelatorio: function () { gerarRelatorio(sessaoAtual()); render(); },
    verHistorico: function () { ir('E08', 'substituir'); },
    contestar: function (el, id) { S.folha = { tipo: 'contestar', param: id, motivo: null, comentario: '' }; render(); },
    motivo: function (el, i) { S.folha.motivo = Number(i); render(); },
    fecharFolha: function () { S.folha = null; render(); },
    fecharFolhaFundo: function (el, arg, ev) { if (ev.target === el) { S.folha = null; render(); } },
    enviarContestacao: function () {
      const s = sessaoAtual();
      const fo = S.folha;
      const p = s.relatorio.parametros.find(function (x) { return x.id === fo.param; });
      p.contestacao = { estado: 'carregar' };
      log('Contesta ' + p.nome + ': ' + C.motivosContestacao[fo.motivo] + (fo.comentario ? ' - ' + fo.comentario : ''));
      S.folha = null;
      render();
      setTimeout(function () {
        if (P.llm !== 'normal') {
          if (P.llm === 'uma') P.llm = 'normal';
          p.contestacao = { estado: 'falha' };
          log('Contestação: Serviço LLM indisponível');
        } else {
          const c = C.contestacoes[p.id];
          p.contestacao = { estado: 'ok', resultado: c.resultado, notaAntes: p.nota, texto: c.texto };
          p.nota = c.nota;
          log('Contestação: nota ' + c.resultado + ' (' + c.nota + ')');
        }
        if (S.ecra === 'E07') render();
      }, f(1500));
    },
    contestarMaisTarde: function (el, id) {
      const p = sessaoAtual().relatorio.parametros.find(function (x) { return x.id === id; });
      p.contestacao = null;
      render();
    },
    partilhar: function () { S.folha = { tipo: 'partilhar' }; render(); },
    exportar: function (el, id) {
      S.folha = null;
      S.rel.ultimaExport = id;
      if (P.falhaExport) { S.rel.faixaExport = true; log('Erro na exportação'); render(); return; }
      S.rel.faixaExport = false;
      mostrarAviso(C.opcoesPartilha.find(function (o) { return o.id === id; }).aviso);
    },
    tentarExport: function () { A.exportar(null, S.rel.ultimaExport || 'pdf'); },
    pedirApagar: function (el, id) { S.dialogo = { tipo: 'apagar', sessaoId: id }; render(); },
    fecharDialogo: function () { S.dialogo = null; render(); },
    confirmarApagar: function () {
      const s = S.sessoes.find(function (x) { return x.id === S.dialogo.sessaoId; });
      S.dialogo = null;
      s.apagado = true;
      if (s.estado === 'pendente' || s.estado === 'vazio') s.estado = 'semRelatorio';
      mostrarAviso('Gravação e transcrição apagadas.');
    },
    /* E08 */
    abrirSessao: function (el, id) {
      const s = S.sessoes.find(function (x) { return x.id === id; });
      if (s.estado === 'semRelatorio') { mostrarAviso('Esta sessão não tem relatório.'); return; }
      S.rel = { sessaoId: id, origem: 'historico', faixaExport: false };
      if (s.estado === 'pendente') gerarRelatorio(s);
      ir('E07');
    },
    recarregarHistorico: function () { log('Tentar carregar histórico'); render(); }
  };
  function respostaSO(v) {
    const qual = S.so;
    S.perm[qual] = v;
    log('Pedido do sistema (' + (qual === 'mic' ? 'microfone' : 'câmara') + '): ' + (v === 'ok' ? 'permitido' : 'recusado'));
    if (qual === 'mic' && S.perm.cam !== 'ok') { S.so = 'cam'; render(); return; }
    S.so = null;
    avaliarPermissoes();
  }
  function prosseguirConfig() {
    const fm = S.form;
    S.e04Erro = null;
    const idAnterior = fm.vemDeResumo && S.config ? S.config.idGuardada : null;
    S.config = { cargo: fm.cargo.trim(), nivel: fm.nivel, contexto: fm.contexto.trim(), guardar: fm.guardar, idGuardada: idAnterior };
    S.modoBase = false;
    log('Configuração: ' + S.config.cargo + ' · ' + S.config.nivel + (S.config.contexto ? ' · ' + S.config.contexto : ''));
    gerarPerfilAsync();
    if (fm.vemDeResumo) {
      S.pilha.pop();
      S.ecra = 'E05';
      S.anim = 'voltar';
      render();
    } else ir('E05');
  }

  /* ---------- Eventos ---------- */
  $tel.addEventListener('click', function (ev) {
    const el = ev.target.closest('[data-a]');
    if (S.sugestoesAbertas && !ev.target.closest('#campoCargo') && !ev.target.closest('#sugestoes')) {
      S.sugestoesAbertas = false;
      const box = document.getElementById('sugestoes');
      if (box) box.innerHTML = '';
    }
    if (!el || el.disabled) return;
    const fn = A[el.getAttribute('data-a')];
    if (fn) fn(el, el.getAttribute('data-arg'), ev);
  });
  $tel.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('item-sessao')) {
      ev.preventDefault();
      ev.target.click();
    }
  });
  $tel.addEventListener('input', function (ev) {
    const k = ev.target.getAttribute('data-input');
    if (!k) return;
    if (k === 'comentario') { S.folha.comentario = ev.target.value; return; }
    S.form[k] = ev.target.value;
    if (k === 'cargo') {
      if (S.form.erroCargo) {
        S.form.erroCargo = false;
        ev.target.classList.remove('erro');
        const m = document.getElementById('erroCargo');
        if (m) m.remove();
      }
      S.sugestoesAbertas = true;
      document.getElementById('sugestoes').innerHTML = htmlSugestoes();
    }
  });
  $tel.addEventListener('focusin', function (ev) {
    if (ev.target.id === 'campoCargo') {
      S.sugestoesAbertas = true;
      document.getElementById('sugestoes').innerHTML = htmlSugestoes();
    }
  });

  /* ======================================================================
   * Painel de controlo
   * ==================================================================== */
  const GUIOES = {
    F1: ['Marca o consentimento e toca em "Continuar".', 'Toca em "Permitir acesso" e aceita os dois pedidos.', 'Em Início, toca em "Nova entrevista".',
      'Cargo "Programador júnior", nível Média, sem contexto; "Continuar".',
      'No resumo, "Editar": muda para Alta e acrescenta "Foco em perguntas comportamentais"; "Continuar".',
      '"Iniciar entrevista"; após cada pergunta, [Responder].', '[Avançar tempo para 00:00] e responde ao fecho.', 'Lê o relatório.'],
    F2: ['Começa em P3, com 03:01.', 'Toca em "Pausar" e depois em "Continuar".', 'Toca em "Terminar" e escolhe "Continuar entrevista".', 'Toca em "Terminar" e confirma.',
      'Variante: E06 e terminar antes da primeira resposta.'],
    F3: ['Começa em P3, nível Alta.', 'Quando estiver a ouvir: [Ficar em silêncio] duas vezes.', 'Repete F3, muda o nível para Baixa: [Ficar em silêncio] e depois [Responder].',
      'Opcional: nível Média; [Pedir reformulação] em P3 ou P5 (duas vezes).'],
    F4: ['Contesta "Estrutura das respostas" e envia.', 'Contesta "Contacto visual" e envia.', '"Exportar/partilhar".', '"Apagar gravação e transcrição" e confirma.',
      '"Voltar ao início", "Histórico" e abre a sessão de hoje.']
  };
  function repoFalhas() {
    P.llm = 'normal'; P.semLigacao = false; P.falhaExport = false; P.falhaGuardar = false; P.falhaHistorico = false;
  }
  function irEcraDemo(ecra) {
    if (ecra === 'E01') { S = novoEstado(); }
    else if (ecra === 'E02') { S = novoEstado(); S.consentMarcado = true; S.ecra = 'E02'; S.pilha = ['E01']; }
    else {
      dadosDemo();
      if (ecra === 'E04') { S.pilha = ['E03']; }
      if (ecra === 'E05') { usarConfigDiogo(); S.pilha = ['E03']; }
      if (ecra === 'E06') { usarConfigDiogo(); S.ent = novaEntrevista(); }
      if (ecra === 'E07') { S.sessoes.unshift(sessaoS1()); usarConfigDiogo(); S.rel = { sessaoId: 'S1', origem: 'entrevista', faixaExport: false }; }
      if (ecra === 'E08') { S.sessoes.unshift(sessaoS1()); S.pilha = ['E03']; }
      S.ecra = ecra;
    }
    S.anim = 'substituir';
    log('[painel] Ir para ' + ecra);
    render();
  }
  function iniciarFluxo(fl) {
    repoFalhas();
    P.fluxo = fl;
    if (fl === 'F1') irEcraDemo('E01');
    else if (fl === 'F2' || fl === 'F3') {
      dadosDemo();
      usarConfigDiogo();
      S.ent = novaEntrevista();
      S.ent.restante = 181;
      S.ent.respostas = 2;
      if (fl === 'F3') S.ent.auto = false;
      S.ecra = 'E06';
      S.anim = 'substituir';
      log('[painel] Fluxo ' + fl);
      falar(pergunta('P3'));
    } else if (fl === 'F4') irEcraDemo('E07');
    const g = document.getElementById('pGuiao');
    g.innerHTML = '<strong>' + fl + '</strong><ol>' + GUIOES[fl].map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>';
    atualizarPainel();
  }
  const PA = {
    fluxo: function (arg) { iniciarFluxo(arg); },
    ecra: function (arg) { irEcraDemo(arg); },
    responder: responder,
    simularCompleta: function () {
      if (!(S.ecra === 'E06' && S.ent && S.ent.fase !== 'fim')) {
        repoFalhas();
        dadosDemo();
        usarConfigDiogo();
        S.ent = novaEntrevista();
        S.ecra = 'E06';
        S.anim = 'substituir';
      }
      S.ent.auto = true;
      S.ent.autoRapido = true;
      log('[painel] Simular entrevista completa');
      render();
    },
    silencio: silencio,
    reformular: reformular,
    tempoZero: function () { if (S.ent && S.ecra === 'E06') { S.ent.restante = 0; log('[painel] Tempo para 00:00'); } },
    nivel: function (arg) { if (S.config) { S.config.nivel = arg; log('[painel] Nível ' + arg); atualizarPainel(); } },
    llm: function (arg) { P.llm = arg; log('[painel] Serviço LLM: ' + arg); atualizarPainel(); },
    falhaAvatar: function () {
      if (S.ecra !== 'E06' || !S.ent || S.ent.modoLegendas) return;
      S.ent.faixa = 'avatar';
      log('[painel] Falha do Serviço de avatar e voz');
      render();
    },
    revogarMic: function () {
      if (S.ecra !== 'E06' || !S.ent) return;
      S.ent.micRevogado = true;
      S.perm.mic = 'recusado';
      log('[painel] Microfone revogado');
      render();
    },
    repor: function () { repoFalhas(); P.fluxo = null; irEcraDemo('E01'); },
    demo: function () { irEcraDemo('E03'); },
    copiarRegisto: function () {
      const txt = registo.join('\n');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(function () { log('Registo copiado'); }, function () { log('Não foi possível copiar: seleciona o texto do registo'); });
      }
    },
    limparRegisto: function () { registo.length = 0; log('Registo limpo'); }
  };
  const painel = document.getElementById('painel');
  painel.addEventListener('click', function (ev) {
    const el = ev.target.closest('button[data-p]');
    if (!el || el.disabled) return;
    const fn = PA[el.getAttribute('data-p')];
    if (fn) fn(el.getAttribute('data-arg'));
  });
  painel.addEventListener('change', function (ev) {
    const k = ev.target.getAttribute('data-p');
    if (!k || ev.target.type !== 'checkbox') return;
    P[k] = ev.target.checked;
    log('[painel] ' + k + ': ' + (P[k] ? 'ligado' : 'desligado'));
    if (k === 'respostasAuto' && S.ent && S.ent.fase !== 'fim') { S.ent.auto = P.respostasAuto; S.ent.autoT = 0; }
    if (k === 'semLigacao' || k === 'falhaHistorico') render();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.target.matches('input, textarea') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'r') responder();
    else if (k === 's') PA.silencio();
    else if (k === 'f') reformular();
  });

  const NOMES_FASE = { ligar: 'a ligar', falar: 'a falar', ouvir: 'a ouvir', resposta: 'resposta simulada', pensar: 'a pensar', repetir: 'LLM a tentar de novo', repetirFalhou: 'LLM indisponível', fim: 'terminada' };
  function atualizarPainel() {
    let txt = 'Ecrã: ' + S.ecra;
    if (S.ecra === 'E06' && S.ent) {
      const e = S.ent;
      txt += ' · ' + (NOMES_FASE[e.fase] || e.fase) + (e.pausa ? ' (pausa)' : '') + '\nPergunta: ' + (e.chave || '-') + ' · Tempo: ' + mmss(e.restante) + ' · Respostas: ' + e.respostas;
    }
    if (S.config) txt += '\nConfiguração: ' + S.config.cargo + ' · ' + S.config.nivel + (S.modoBase ? ' · perguntas base' : '');
    txt += '\nRespostas automáticas: ' + (P.respostasAuto ? 'ligadas' : 'DESLIGADAS (usa R ou liga a opção)');
    document.getElementById('pEstado').textContent = txt;
    const ouvir = podeOuvir();
    painel.querySelectorAll('button.voz').forEach(function (b) {
      b.disabled = b.getAttribute('data-p') === 'tempoZero' ? !(S.ecra === 'E06' && S.ent && S.ent.fase !== 'fim') : !ouvir;
    });
    painel.querySelectorAll('#pNivel button').forEach(function (b) {
      b.disabled = !S.config;
      b.classList.toggle('ativo', !!S.config && S.config.nivel === b.getAttribute('data-arg'));
    });
    painel.querySelectorAll('#pLlm button').forEach(function (b) { b.classList.toggle('ativo', P.llm === b.getAttribute('data-arg')); });
    painel.querySelectorAll('button[data-p="fluxo"]').forEach(function (b) { b.classList.toggle('ativo', P.fluxo === b.getAttribute('data-arg')); });
    painel.querySelectorAll('button[data-p="ecra"]').forEach(function (b) { b.classList.toggle('ativo', S.ecra === b.getAttribute('data-arg')); });
    const naE06 = S.ecra === 'E06' && S.ent && S.ent.fase !== 'fim';
    const sim = painel.querySelector('[data-p="simularCompleta"]');
    sim.classList.toggle('ativo', !!(naE06 && S.ent.auto));
    painel.querySelector('[data-p="falhaAvatar"]').disabled = !naE06 || S.ent.modoLegendas;
    painel.querySelector('[data-p="revogarMic"]').disabled = !naE06 || S.ent.micRevogado;
    painel.querySelectorAll('input[type="checkbox"][data-p]').forEach(function (i) { i.checked = !!P[i.getAttribute('data-p')]; });
  }

  /* ---------- Escala do telefone para caber na janela ---------- */
  function ajustarEscala() {
    const ext = document.getElementById('molduraExt');
    const mol = document.getElementById('moldura');
    const s = Math.min(1, (window.innerHeight - 70) / 844);
    mol.style.transform = 'scale(' + s + ')';
    ext.style.width = (390 * s) + 'px';
    ext.style.height = (844 * s) + 'px';
  }
  window.addEventListener('resize', ajustarEscala);
  ajustarEscala();

  /* ---------- Relógio ---------- */
  // Usa o tempo real decorrido (e não 100 ms fixos): se o browser abrandar os temporizadores,
  // a entrevista não fica mais lenta. O limite de 1 s evita saltos depois de o separador estar parado.
  let ultimoTique = performance.now();
  setInterval(function () {
    const agora = performance.now();
    const dt = Math.min(1000, agora - ultimoTique);
    ultimoTique = agora;
    if (S.ecra === 'E06' && S.ent) {
      tickEntrevista(dt);
      if (S.ecra === 'E06') {
        const el = document.getElementById('pEstado');
        if (el && S.ent) atualizarPainel();
      }
    }
  }, 100);

  /* ---------- Arranque (parâmetros: ?fluxo=F2, ?ecra=E06, ?rapido=1) ---------- */
  const q = new URLSearchParams(location.search);
  if (q.get('rapido') === '1') P.rapido = true;
  if (q.get('manual') === '1') P.respostasAuto = false;
  if (q.get('demo') === '1') PA.simularCompleta();
  else if (q.get('fluxo') && GUIOES[q.get('fluxo')]) iniciarFluxo(q.get('fluxo'));
  else if (q.get('ecra') && TELAS[q.get('ecra')]) irEcraDemo(q.get('ecra'));
  else { log('Arranque: primeira utilização'); render(); }

  /* Acesso para testes automáticos (P5) */
  window.GETREAL = { estado: function () { return S; }, painel: P, acoes: A, painelAcoes: PA };
})();
