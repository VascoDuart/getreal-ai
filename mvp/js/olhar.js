/*
 * GetReal AI - medição do contacto visual no telemóvel (decisão D2)
 * Usa a câmara frontal e o MediaPipe Face Landmarker, no browser, para estimar se a pessoa está virada para a câmara
 * e com os olhos ao centro. Só fica um número: a percentagem do tempo de cada resposta a olhar para a câmara.
 * O vídeo nunca é mostrado, gravado nem enviado (RNF-P01). Se algo falhar (sem câmara, sem modelo, browser antigo),
 * a sessão continua e o relatório não avalia o contacto visual (RI11).
 * Limitação: é uma estimativa a partir da orientação do rosto e da posição das íris, não um medidor de olhar calibrado.
 */
window.OLHAR = (function () {
  'use strict';

  const VERSAO = '0.10.14';
  const BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VERSAO;
  const MODELO = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const INTERVALO_MS = 200;

  let detetor = null;
  let video = null;
  let fluxo = null;
  let temporizador = null;
  let contagem = null;          // { total, olhar } da resposta em curso
  let estado = 'desligado';     // desligado, a carregar, ligado, falhou

  function aOlhar(r) {
    if (!r || !r.faceLandmarks || !r.faceLandmarks.length) return false;
    const l = r.faceLandmarks[0];
    // Rosto virado para a câmara: ponta do nariz (1) ao centro, entre as maçãs do rosto (234 e 454)
    const esq = l[234], dir = l[454], nariz = l[1];
    const larg = Math.abs(dir.x - esq.x);
    if (larg < 0.05) return false;
    const desvioH = Math.abs((nariz.x - (esq.x + dir.x) / 2) / larg);
    // Inclinação vertical: nariz entre a testa (10) e o queixo (152)
    const testa = l[10], queixo = l[152];
    const alt = Math.abs(queixo.y - testa.y);
    const posV = alt > 0 ? (nariz.y - testa.y) / alt : 0.5;
    if (desvioH > 0.18 || posV < 0.38 || posV > 0.72) return false;
    // Íris ao centro do olho (468 e 473, com os cantos 33-133 e 362-263), quando o modelo as devolve
    if (l.length > 473) {
      const r1 = (l[468].x - l[33].x) / ((l[133].x - l[33].x) || 1);
      const r2 = (l[473].x - l[362].x) / ((l[263].x - l[362].x) || 1);
      const media = (r1 + r2) / 2;
      if (media < 0.3 || media > 0.7) return false;
    }
    return true;
  }

  function amostrar() {
    if (!detetor || !video || video.readyState < 2 || !contagem) return;
    try {
      const r = detetor.detectForVideo(video, performance.now());
      contagem.total += 1;
      if (aOlhar(r)) contagem.olhar += 1;
    } catch (e) { /* ignora uma amostra falhada */ }
  }

  const api = {
    estado: function () { return estado; },
    disponivel: function () { return estado === 'ligado'; },

    /* Liga a câmara e carrega o modelo. Resolve true se a medição ficou disponível. */
    iniciar: async function () {
      if (estado === 'ligado') return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { estado = 'falhou'; return false; }
      estado = 'a carregar';
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false });
        video = document.createElement('video');
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px';
        video.srcObject = fluxo;
        document.body.appendChild(video);
        await video.play();
        const vision = await import(BASE + '/vision_bundle.mjs');
        const ficheiros = await vision.FilesetResolver.forVisionTasks(BASE + '/wasm');
        detetor = await vision.FaceLandmarker.createFromOptions(ficheiros, {
          baseOptions: { modelAssetPath: MODELO, delegate: 'GPU' },
          runningMode: 'VIDEO', numFaces: 1
        });
        temporizador = setInterval(amostrar, INTERVALO_MS);
        estado = 'ligado';
        return true;
      } catch (e) {
        api.parar();
        estado = 'falhou';
        return false;
      }
    },
    inicioResposta: function () { contagem = { total: 0, olhar: 0 }; },
    /* Devolve a percentagem (0 a 100) da resposta que acabou, ou null se não houve medição */
    fimResposta: function () {
      const c = contagem;
      contagem = null;
      if (estado !== 'ligado' || !c || c.total < 3) return null;
      return Math.round((c.olhar / c.total) * 100);
    },
    pausar: function () { contagem = contagem ? contagem : null; if (temporizador) { clearInterval(temporizador); temporizador = null; } },
    retomar: function () { if (estado === 'ligado' && !temporizador) temporizador = setInterval(amostrar, INTERVALO_MS); },
    /* Desliga a câmara: nada fica guardado */
    parar: function () {
      if (temporizador) { clearInterval(temporizador); temporizador = null; }
      if (fluxo) { fluxo.getTracks().forEach(function (t) { t.stop(); }); fluxo = null; }
      if (video) { video.srcObject = null; video.remove(); video = null; }
      if (detetor && detetor.close) { try { detetor.close(); } catch (e) { /* já fechado */ } }
      detetor = null;
      contagem = null;
      if (estado !== 'falhou') estado = 'desligado';
    }
  };
  return api;
})();
