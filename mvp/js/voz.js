/*
 * GetReal AI - voz no MVP (decisão D2 revista a 25 nov 2026: o GetReal AI não recebe nem guarda áudio)
 *   - fala do entrevistador: síntese de voz do browser (speechSynthesis), em pt-PT quando existir;
 *   - resposta do candidato: reconhecimento de voz do browser (SpeechRecognition), em pt-PT.
 * Se o browser não tiver reconhecimento de voz (por exemplo Firefox), a entrevista aceita respostas escritas.
 * O reconhecimento de voz do browser envia o áudio ao serviço do fabricante (Google no Chrome, Apple no Safari) só para
 * transcrever; o grupo aceitou esta opção (decisão D2 revista). Quando o browser oferece reconhecimento no dispositivo, usa-o.
 */
window.VOZ = (function () {
  'use strict';

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const temTTS = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  let vozPt = null;
  let vozEn = null;

  function escolherVoz() {
    if (!temTTS) return;
    const vozes = speechSynthesis.getVoices();
    vozPt = vozes.find(function (v) { return v.lang === 'pt-PT'; }) ||
      vozes.find(function (v) { return /^pt[-_]PT/i.test(v.lang); }) ||
      vozes.find(function (v) { return /^pt/i.test(v.lang); }) || null;
    vozEn = vozes.find(function (v) { return v.lang === 'en-GB'; }) ||
      vozes.find(function (v) { return /^en[-_]GB/i.test(v.lang); }) ||
      vozes.find(function (v) { return /^en/i.test(v.lang); }) || null;
  }
  if (temTTS) {
    escolherVoz();
    speechSynthesis.addEventListener('voiceschanged', escolherVoz);
  }
  // Reconhecimento no próprio dispositivo, quando o browser o oferece (Chrome recente): o áudio não sai do telemóvel
  let noDispositivo = false;
  if (Rec && typeof Rec.available === 'function') {
    try {
      Promise.resolve(Rec.available({ langs: ['pt-PT'], processLocally: true }))
        .then(function (r) { noDispositivo = r === 'available'; api.noDispositivo = noDispositivo; })
        .catch(function () { /* sem reconhecimento local */ });
    } catch (e) { /* API diferente: fica o reconhecimento do browser */ }
  }

  const api = {
    tts: temTTS,
    stt: !!Rec,
    noDispositivo: false,
    ligada: true,                 // o painel pode desligar a voz (testes automáticos)

    /* Fala o texto. aoFim(erro) é chamado uma vez, quando a fala acaba ou falha. Devolve false se não há voz. */
    /* idioma: 'pt' (por omissão) ou 'en' (entrevista em inglês, RF-03) */
    falar: function (texto, aoFim, idioma) {
      if (!temTTS || !api.ligada) return false;
      speechSynthesis.cancel();
      // Escolhe a voz na lista atual antes de cada fala: a lista pode estar vazia quando a página abre, e o Safari
      // ignora objetos de voz de uma lista anterior (lê então com a voz por omissão, no Mac inglesa).
      escolherVoz();
      const u = new SpeechSynthesisUtterance(texto);
      const voz = idioma === 'en' ? vozEn : vozPt;
      u.lang = voz ? voz.lang : (idioma === 'en' ? 'en-GB' : 'pt-PT');
      if (voz) u.voice = voz;
      api.vozUsada = (voz ? voz.name + ' (' + voz.lang + ')' : 'nenhuma voz ' + u.lang + ': voz do browser por omissão') +
        ', ' + speechSynthesis.getVoices().length + ' vozes no browser';
      u.rate = 1;
      let feito = false;
      function fim(e) { if (!feito) { feito = true; aoFim && aoFim(e || null); } }
      u.onend = function () { fim(); };
      u.onerror = function (ev) { fim(ev.error === 'interrupted' || ev.error === 'canceled' ? 'interrompida' : (ev.error || 'erro')); };
      speechSynthesis.speak(u);
      return true;
    },
    calar: function () { if (temTTS) speechSynthesis.cancel(); },

    /*
     * Ouve a resposta. Eventos:
     *   aoParcial(texto)   texto reconhecido até agora (final + provisório)
     *   aoErro(codigo)     'sem-permissao', 'sem-servico' ou outro erro do browser
     * Devolve { parar(), texto() } ou null se não há reconhecimento de voz.
     */
    ouvir: function (ev) {
      if (!Rec || !api.ligada) return null;
      const rec = new Rec();
      rec.lang = ev.idioma === 'en' ? 'en-GB' : 'pt-PT';
      rec.continuous = true;
      rec.interimResults = true;
      if (noDispositivo && ev.idioma !== 'en') rec.processLocally = true;
      let ativo = true;
      let finais = [];
      let provisorio = '';
      rec.onresult = function (e) {
        provisorio = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript.trim();
          if (e.results[i].isFinal) { if (t) finais.push(t); } else provisorio += (provisorio ? ' ' : '') + t;
        }
        ev.aoParcial && ev.aoParcial(texto());
      };
      rec.onerror = function (e) {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { ativo = false; ev.aoErro && ev.aoErro('sem-permissao'); return; }
        if (e.error === 'network') { ativo = false; ev.aoErro && ev.aoErro('sem-servico'); return; }
        ev.aoErro && ev.aoErro(e.error);
      };
      // O Chrome termina o reconhecimento depois de algum silêncio: recomeça enquanto estiver a ouvir
      rec.onend = function () {
        if (!ativo) return;
        if (provisorio) { finais.push(provisorio); provisorio = ''; }
        try { rec.start(); } catch (e) { /* já arrancou */ }
      };
      function texto() { return (finais.join(' ') + (provisorio ? ' ' + provisorio : '')).replace(/\s+/g, ' ').trim(); }
      try { rec.start(); } catch (e) { ev.aoErro && ev.aoErro('erro'); return null; }
      return {
        parar: function () { ativo = false; try { rec.stop(); } catch (e) { /* já parado */ } },
        texto: texto
      };
    }
  };
  return api;
})();
