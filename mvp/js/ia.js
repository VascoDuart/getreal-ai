/*
 * GetReal AI - cliente do Serviço LLM no MVP
 * Chama a função de IA (Edge Function "ia" no Supabase, ou /api/ia no servidor local com Ollama) e converte as respostas
 * no formato que o motor da entrevista usa. Com ia: 'simulada' (js/config.js), usa o conteúdo pré-definido.
 * Novas tentativas (RNF-F04): 2, com espera de 1 s e de 3 s. Depois disso, a aplicação usa o modo de recurso.
 */
window.IA = (function () {
  'use strict';

  const CFG = window.GETREAL_CONFIG || {};
  const C = window.CONTEUDO;
  const ESPERAS = [1000, 3000];
  const NOMES_PARAM = { contacto: 'contacto visual', clareza: 'clareza', estrutura: 'estrutura das respostas', seguimentos: 'resposta a seguimentos' };

  const estado = {
    falha: 'normal'     // falhas simuladas pelo painel do facilitador: 'normal', 'uma', 'persistente'
  };

  function erro(codigo, detalhe) { const e = new Error(detalhe || codigo); e.codigo = codigo; return e; }
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function endereco() {
    if (CFG.supabaseUrl && CFG.supabaseAnonKey) return CFG.supabaseUrl.replace(/\/+$/, '') + '/functions/v1/ia';
    return 'api/ia';
  }

  async function umPedido(operacao, dados, timeout) {
    if (estado.falha === 'persistente') throw erro('ia-indisponivel', 'falha simulada');
    if (estado.falha === 'uma') { estado.falha = 'normal'; throw erro('ia-indisponivel', 'falha simulada'); }
    const cab = { 'Content-Type': 'application/json' };
    if (CFG.supabaseUrl && CFG.supabaseAnonKey) {
      const t = await window.DADOS.token();
      cab.apikey = CFG.supabaseAnonKey;
      if (t) cab.Authorization = 'Bearer ' + t;
    }
    const ctl = new AbortController();
    const temp = setTimeout(function () { ctl.abort(); }, timeout);
    let r;
    try {
      r = await fetch(endereco(), { method: 'POST', headers: cab, body: JSON.stringify({ operacao: operacao, dados: dados }), signal: ctl.signal });
    } catch (e) {
      throw erro('ia-indisponivel', e.name === 'AbortError' ? 'tempo esgotado' : 'sem ligação');
    } finally {
      clearTimeout(temp);
    }
    let corpo = null;
    try { corpo = await r.json(); } catch (e) { /* resposta sem JSON */ }
    if (r.ok && corpo && corpo.ok) return corpo;
    if (r.status === 429) throw erro('limite');
    if (r.status === 400 || r.status === 401) throw erro('pedido-invalido', corpo && corpo.detalhe);
    throw erro('ia-indisponivel', (corpo && (corpo.detalhe || corpo.erro)) || ('erro ' + r.status));
  }

  /**
   * Pedido com novas tentativas. opcoes.aoTentarDeNovo(n) é chamado antes de cada nova tentativa;
   * opcoes.tentativas = 1 desliga as novas tentativas (por exemplo no seguimento, que tem alternativa imediata).
   */
  async function pedir(operacao, dados, opcoes) {
    opcoes = opcoes || {};
    const max = opcoes.tentativas || 3;
    let ultimo;
    for (let i = 0; i < max; i++) {
      if (i > 0) {
        if (opcoes.aoTentarDeNovo) opcoes.aoTentarDeNovo(i);
        await esperar(ESPERAS[i - 1] || 3000);
      }
      try {
        return await umPedido(operacao, dados, opcoes.timeout || 150000);
      } catch (e) {
        ultimo = e;
        if (e.codigo === 'limite' || e.codigo === 'pedido-invalido') break;
      }
    }
    throw ultimo;
  }

  /* ---------------------------------------------------------------------
   * Conversões para o formato do motor da entrevista
   * ------------------------------------------------------------------- */
  const ORDEM = ['P1', 'P2', 'P3', 'P3.1', 'P4', 'P5', 'P6', 'P7'];

  function perfilDeIA(r) {
    const g = r.guiao;
    const itens = { abertura: { texto: g.abertura } };
    const ordem = [];
    g.perguntas.forEach(function (q, i) {
      const k = 'P' + (i + 1);
      itens[k] = { texto: q.texto, reform: q.reformulacao, origem: 'gerado por IA' };
      ordem.push(k);
      if (k === 'P3') { itens['P3.1'] = { texto: g.seguimento.texto, reform: g.seguimento.reformulacao, tipo: 'seguimento', origem: 'gerado por IA' }; ordem.push('P3.1'); }
    });
    itens['8'] = { texto: g.fecho.texto, reform: g.fecho.reformulacao };
    itens['9'] = { texto: g.despedida };
    return {
      nome: r.perfil.nome, funcao: r.perfil.funcao, empresa: r.perfil.empresa, estilo: r.perfil.estilo,
      foco: r.perfil.foco, reacaoSilencio: r.perfil.reacaoSilencio, origem: 'gerado por IA',
      guiao: { tecnico: !!r.perfil.tecnico, base: false, idioma: r.idioma === 'en' ? 'en' : 'pt', itens: itens, ordem: ordem, silencio: [r.silencio.primeiro, r.silencio.segundo] }
    };
  }

  function perfilPreDefinido(cfg, base) {
    const p = base ? C.perfilBase(cfg) : C.gerarPerfil(cfg);
    const en = C.emIngles(cfg);
    const g = en ? C.guiaoIngles(cfg, p) : C.guiao(cfg, p);
    Object.keys(g.itens).forEach(function (k) { g.itens[k].origem = 'pré-definido'; });
    g.itens['P3.1'].tipo = 'seguimento';
    const partes = p.papel.split(', ');
    return {
      nome: p.nome, funcao: partes[0], empresa: partes[1] || (base ? '-' : 'GetReal AI'), estilo: p.estilo, foco: p.foco,
      reacaoSilencio: p.silencio, origem: 'pré-definido',
      guiao: {
        tecnico: p.tecnico, base: !!base, itens: g.itens, ordem: g.ordem,
        idioma: en ? 'en' : 'pt',
        silencio: base ? (en ? [C.silencioBaseIngles, C.silencioBaseIngles] : [C.silencioBase, C.silencioBase]) : (en ? C.silencioIngles : C.silencio)[cfg.nivel].slice()
      }
    };
  }

  function relatorioPreDefinido(olharMedido) {
    const r = C.novoRelatorio(!olharMedido);
    return {
      parametros: r.parametros.filter(function (p) { return p.avaliado; })
        .map(function (p) { return { parametro: NOMES_PARAM[p.id], nota: p.nota, explicacao: p.explicacao }; }),
      // Os excertos pré-definidos não existem nas respostas reais: não se citam (RNF-Q02)
      observacoes: r.pontosFortes.map(function (pf) { return { tipo: 'ponto forte', texto: pf.texto.replace(/:$/, '.'), excerto: '' }; })
        .concat(r.areas.map(function (a) { return { tipo: 'a melhorar', texto: a, excerto: '' }; })),
      proximoPasso: r.proximo
    };
  }

  /* ---------------------------------------------------------------------
   * Operações
   * ------------------------------------------------------------------- */
  const simulada = CFG.ia === 'simulada';

  async function gerarPerfil(cfg, opcoes) {
    if (simulada) {
      await esperar(900);
      if (estado.falha !== 'normal') { if (estado.falha === 'uma') estado.falha = 'normal'; throw erro('ia-indisponivel', 'falha simulada'); }
      return { perfil: perfilPreDefinido(cfg, false), latenciaMs: 900 };
    }
    const r = await pedir('perfil', { cargo: cfg.cargo, nivel: cfg.nivel, contexto: cfg.contexto || '', foco: cfg.foco || '', idioma: C.emIngles(cfg) ? 'en' : 'pt' }, opcoes);
    return { perfil: perfilDeIA(r.resultado), latenciaMs: r.latenciaMs, modelo: r.modelo };
  }

  async function gerarSeguimento(dados, opcoes) {
    if (simulada) throw erro('ia-indisponivel', 'modo simulado: usa o seguimento do guião');
    const r = await pedir('seguimento', dados, opcoes);
    return { texto: r.resultado.texto, reform: r.resultado.reformulacao, latenciaMs: r.latenciaMs };
  }

  async function gerarRelatorio(dados, opcoes) {
    if (simulada) {
      await esperar(1500);
      if (estado.falha !== 'normal') { if (estado.falha === 'uma') estado.falha = 'normal'; throw erro('ia-indisponivel', 'falha simulada'); }
      return { resultado: relatorioPreDefinido(dados.olharMedido), modelo: 'pré-definido (IA simulada)', versaoPrompt: '-' };
    }
    const r = await pedir('relatorio', dados, opcoes);
    return { resultado: r.resultado, modelo: r.modelo, versaoPrompt: r.versaoPrompt };
  }

  return {
    estado: estado,
    simulada: simulada,
    gerarPerfil: gerarPerfil,
    gerarSeguimento: gerarSeguimento,
    gerarRelatorio: gerarRelatorio,
    perfilPreDefinido: perfilPreDefinido,
    NOMES_PARAM: NOMES_PARAM
  };
})();
