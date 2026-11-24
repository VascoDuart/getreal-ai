/*
 * GetReal AI - camada de dados do MVP (persistência e conta)
 * Dois modos com a mesma interface (window.DADOS):
 *   - Supabase: Serviço de autenticação + base de dados PostgreSQL com regras de acesso por linha (supabase/schema.sql);
 *   - local: contas e dados no localStorage deste browser (desenvolvimento e testes sem servidor).
 * Formato dos dados: o mesmo JSON que a função SQL carregar_dados() devolve (docs/07_modelo_dominio.md, secção 5.1).
 * Fila no telemóvel (RNF-F01): se não for possível guardar uma sessão ou um relatório, o pedido fica numa fila
 * local e é reenviado quando a ligação volta.
 */
window.DADOS = (function () {
  'use strict';

  const CFG = window.GETREAL_CONFIG || {};
  const VERSAO_CONSENTIMENTO = 'v3-2026-11 (sem gravação; voz transcrita pelo serviço do browser, decisão D2 revista)';
  const MAX_TENTATIVAS = 5;              // RNF-S03
  const BLOQUEIO_MS = 5 * 60 * 1000;

  function erro(codigo, detalhe) {
    const e = new Error(detalhe || codigo);
    e.codigo = codigo;
    return e;
  }
  function ler(k, def) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function escrever(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }
  function copia(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- Bloqueio depois de tentativas falhadas (RNF-S03) ---------- */
  function estadoTentativas(email) {
    const t = ler('getreal.tentativas', {});
    return t[email.toLowerCase()] || { n: 0, ate: 0 };
  }
  function registarFalha(email) {
    const t = ler('getreal.tentativas', {});
    const k = email.toLowerCase();
    const atual = t[k] || { n: 0, ate: 0 };
    atual.n += 1;
    if (atual.n >= MAX_TENTATIVAS) { atual.ate = Date.now() + BLOQUEIO_MS; atual.n = 0; }
    t[k] = atual;
    escrever('getreal.tentativas', t);
  }
  function limparFalhas(email) {
    const t = ler('getreal.tentativas', {});
    delete t[email.toLowerCase()];
    escrever('getreal.tentativas', t);
  }

  /* ======================================================================
   * Modo local (localStorage)
   * ==================================================================== */
  async function resumo(pw, sal) {
    const txt = sal + ':' + pw;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fnv' + (h >>> 0).toString(16);
  }
  function chaveDados(id) { return 'getreal.dados.' + id; }

  const local = {
    modo: 'local',
    conta: null,
    async iniciar() {
      const id = ler('getreal.sessaoIniciada', null);
      const contas = ler('getreal.contas', {});
      const c = Object.values(contas).find(function (x) { return x.id === id; });
      this.conta = c ? { id: c.id, email: c.email, criadaEm: c.criadaEm } : null;
      return this.conta;
    },
    async criarConta(email, pw) {
      const contas = ler('getreal.contas', {});
      const k = email.toLowerCase();
      if (contas[k]) throw erro('email-registado');
      const sal = uuid();
      const c = { id: uuid(), email: email, sal: sal, resumo: await resumo(pw, sal), criadaEm: new Date().toISOString() };
      contas[k] = c;
      escrever('getreal.contas', contas);
      escrever(chaveDados(c.id), { consentimentos: [], configuracoes: [], sessoes: [] });
      escrever('getreal.sessaoIniciada', c.id);
      this.conta = { id: c.id, email: c.email, criadaEm: c.criadaEm };
      return this.conta;
    },
    async entrar(email, pw) {
      const c = ler('getreal.contas', {})[email.toLowerCase()];
      if (!c || c.resumo !== await resumo(pw, c.sal)) throw erro('credenciais');
      escrever('getreal.sessaoIniciada', c.id);
      this.conta = { id: c.id, email: c.email, criadaEm: c.criadaEm };
      return this.conta;
    },
    async recuperar() { /* sem envio de e-mail no modo local; a mensagem é a mesma (RNF-S04) */ },
    async definirPalavraPasse() { throw erro('indisponivel'); },
    async sair() { localStorage.removeItem('getreal.sessaoIniciada'); this.conta = null; },
    async apagarConta(pw) {
      const contas = ler('getreal.contas', {});
      const k = this.conta.email.toLowerCase();
      const c = contas[k];
      if (!c || c.resumo !== await resumo(pw, c.sal)) throw erro('credenciais');
      delete contas[k];
      escrever('getreal.contas', contas);
      localStorage.removeItem(chaveDados(c.id));
      localStorage.removeItem('getreal.fila.' + c.id);
      localStorage.removeItem('getreal.sessaoIniciada');
      this.conta = null;
    },
    _d() { return ler(chaveDados(this.conta.id), { consentimentos: [], configuracoes: [], sessoes: [] }); },
    _g(d) { escrever(chaveDados(this.conta.id), d); },
    async carregar() {
      const d = this._d();
      const ativo = d.consentimentos.filter(function (c) { return !c.dataRevogacao; }).pop();
      return {
        conta: { email: this.conta.email, dataCriacao: this.conta.criadaEm },
        consentimento: ativo ? { versao: ativo.versao, dataAceitacao: ativo.dataAceitacao } : null,
        configuracoes: d.configuracoes.filter(function (c) { return c.guardada; }),
        sessoes: d.sessoes.slice().sort(function (a, b) { return a.dataInicio < b.dataInicio ? 1 : -1; })
      };
    },
    async aceitarConsentimento(versao) {
      const d = this._d();
      d.consentimentos.push({ versao: versao, dataAceitacao: new Date().toISOString(), dataRevogacao: null });
      this._g(d);
    },
    async retirarConsentimento() {
      const d = this._d();
      d.consentimentos.forEach(function (c) { if (!c.dataRevogacao) c.dataRevogacao = new Date().toISOString(); });
      this._g(d);
    },
    async guardarConfig(cfg) {
      const d = this._d();
      const c = copia(cfg);
      c.id = c.id || uuid();
      const i = d.configuracoes.findIndex(function (x) { return x.id === c.id; });
      if (i >= 0) d.configuracoes[i] = c; else d.configuracoes.unshift(c);
      this._g(d);
      return c.id;
    },
    async guardarSessao(s) {
      const d = this._d();
      if (d.sessoes.some(function (x) { return x.id === s.id; })) return s.id;   // idempotente, como na base de dados
      const c = copia(s);
      if (c.configuracao && !c.configuracao.guardada) { /* RI18: fica só ligada à sessão */ }
      d.sessoes.push(c);
      this._g(d);
      return s.id;
    },
    async guardarRelatorio(id, rel) {
      const d = this._d();
      const s = d.sessoes.find(function (x) { return x.id === id; });
      if (!s) throw erro('nao-encontrada');
      if (s.relatorio && s.relatorio.estado === 'gerado') return;              // RI15
      if (s.transcricaoApagadaEm && rel.estado === 'gerado') throw erro('transcricao-apagada');   // RI17
      s.relatorio = copia(rel);
      this._g(d);
    },
    async apagarTranscricao(id) {
      const d = this._d();
      const s = d.sessoes.find(function (x) { return x.id === id; });
      if (!s || s.transcricaoApagadaEm) return;
      s.transcricaoApagadaEm = new Date().toISOString();                       // RI16
      (s.perguntas || []).forEach(function (p) { p.textoReformulado = null; if (p.resposta) p.resposta.texto = null; });
      if (s.relatorio) {
        (s.relatorio.observacoes || []).forEach(function (o) { o.excerto = null; });
        if (s.relatorio.estado === 'pendente') s.relatorio.estado = 'sem respostas';   // RI17
      }
      this._g(d);
    },
    async token() { return null; }
  };

  /* ======================================================================
   * Modo Supabase
   * ==================================================================== */
  function carregarScript(src) {
    return new Promise(function (ok, falha) {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = function () { falha(erro('ligacao', 'não foi possível carregar ' + src)); };
      document.head.appendChild(s);
    });
  }
  function mapearErroAuth(e) {
    const m = ((e && (e.message || e.msg)) || '').toLowerCase();
    if (/invalid login|invalid credentials/.test(m)) return erro('credenciais');
    if (/already registered|already exists|user_already_exists/.test(m)) return erro('email-registado');
    if (/not confirmed/.test(m)) return erro('confirmar-email');
    if (/password/.test(m) && /(short|least|weak)/.test(m)) return erro('palavra-passe-fraca');
    if (/rate limit|too many/.test(m)) return erro('tentativas');
    return erro('ligacao', m);
  }
  async function rpc(cli, nome, args) {
    const r = await cli.rpc(nome, args);
    if (r.error) throw erro('ligacao', r.error.message);
    return r.data;
  }

  const supa = {
    modo: 'supabase',
    conta: null,
    cli: null,
    aoRecuperar: null,
    async iniciar() {
      if (!window.supabase) await carregarScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js');
      this.cli = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }   // RF-C03
      });
      const self = this;
      this.cli.auth.onAuthStateChange(function (evento) {
        if (evento === 'PASSWORD_RECOVERY' && self.aoRecuperar) self.aoRecuperar();
      });
      const r = await this.cli.auth.getSession();
      const u = r.data && r.data.session && r.data.session.user;
      this.conta = u ? { id: u.id, email: u.email, criadaEm: u.created_at } : null;
      return this.conta;
    },
    async criarConta(email, pw) {
      const r = await this.cli.auth.signUp({ email: email, password: pw });
      if (r.error) throw mapearErroAuth(r.error);
      const u = r.data.user;
      // Com a confirmação de e-mail ligada, o Supabase devolve um utilizador sem identidades se o e-mail já existe
      if (u && Array.isArray(u.identities) && u.identities.length === 0) throw erro('email-registado');
      if (!r.data.session) throw erro('confirmar-email');
      this.conta = { id: u.id, email: u.email, criadaEm: u.created_at };
      return this.conta;
    },
    async entrar(email, pw) {
      const r = await this.cli.auth.signInWithPassword({ email: email, password: pw });
      if (r.error) throw mapearErroAuth(r.error);
      const u = r.data.user;
      this.conta = { id: u.id, email: u.email, criadaEm: u.created_at };
      return this.conta;
    },
    async recuperar(email) {
      const r = await this.cli.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      if (r.error && /fetch|network/i.test(r.error.message || '')) throw erro('ligacao');
      // Outros erros não se mostram: a mensagem é a mesma para e-mails com e sem conta (RNF-S04)
    },
    async definirPalavraPasse(pw) {
      const r = await this.cli.auth.updateUser({ password: pw });
      if (r.error) throw mapearErroAuth(r.error);
    },
    async sair() { await this.cli.auth.signOut(); this.conta = null; },
    async apagarConta(pw) {
      const r = await this.cli.auth.signInWithPassword({ email: this.conta.email, password: pw });
      if (r.error) throw mapearErroAuth(r.error);
      await rpc(this.cli, 'apagar_conta');
      await this.cli.auth.signOut({ scope: 'local' });
      localStorage.removeItem('getreal.fila.' + this.conta.id);
      this.conta = null;
    },
    async carregar() { return rpc(this.cli, 'carregar_dados'); },
    async aceitarConsentimento(versao) {
      const r = await this.cli.from('consentimento').insert({ versao_texto: versao });
      if (r.error) throw erro('ligacao', r.error.message);
    },
    async retirarConsentimento() {
      const r = await this.cli.from('consentimento').update({ data_revogacao: new Date().toISOString() }).is('data_revogacao', null);
      if (r.error) throw erro('ligacao', r.error.message);
    },
    async guardarConfig(cfg) { return rpc(this.cli, 'guardar_configuracao', { dados: cfg }); },
    async guardarSessao(s) { return rpc(this.cli, 'guardar_sessao', { dados: s }); },
    async guardarRelatorio(id, rel) { return rpc(this.cli, 'guardar_relatorio', { p_sessao: id, dados: rel }); },
    async apagarTranscricao(id) { return rpc(this.cli, 'apagar_transcricao', { p_sessao: id }); },
    async token() {
      const r = await this.cli.auth.getSession();
      return r.data && r.data.session ? r.data.session.access_token : null;
    }
  };

  const B = CFG.supabaseUrl && CFG.supabaseAnonKey ? supa : local;

  /* ======================================================================
   * Fila de envios pendentes (RNF-F01)
   * ==================================================================== */
  function chaveFila() { return 'getreal.fila.' + (B.conta ? B.conta.id : 'anonimo'); }
  function fila() { return ler(chaveFila(), []); }
  function porNaFila(item) { const f = fila(); f.push(item); escrever(chaveFila(), f); }
  let aSincronizar = false;
  async function sincronizar() {
    if (aSincronizar || !B.conta) return 0;
    aSincronizar = true;
    let enviados = 0;
    try {
      let f = fila();
      while (f.length) {
        const it = f[0];
        if (api.falhar.guardar) break;
        if (it.tipo === 'sessao') await B.guardarSessao(it.dados);
        else if (it.tipo === 'relatorio') await B.guardarRelatorio(it.id, it.dados);
        f.shift();
        escrever(chaveFila(), f);
        enviados += 1;
      }
    } catch (e) {
      /* continua na fila; tenta de novo mais tarde */
    } finally {
      aSincronizar = false;
    }
    return enviados;
  }
  window.addEventListener('online', function () { sincronizar(); });

  async function comFila(item, envio) {
    if (fila().length) { porNaFila(item); sincronizar(); throw erro('fila'); }
    try {
      if (api.falhar.guardar) throw erro('ligacao', 'falha simulada');
      return await envio();
    } catch (e) {
      if (e.codigo === 'nao-encontrada' || e.codigo === 'transcricao-apagada') throw e;
      porNaFila(item);
      throw erro('fila');
    }
  }

  /* ======================================================================
   * Interface pública
   * ==================================================================== */
  const api = {
    modo: B.modo,
    VERSAO_CONSENTIMENTO: VERSAO_CONSENTIMENTO,
    falhar: { guardar: false, carregar: false },       // falhas simuladas (painel do facilitador)
    uuid: uuid,
    conta: function () { return B.conta; },
    iniciar: async function () {
      const c = await B.iniciar();
      if (c) sincronizar();
      return c;
    },
    criarConta: async function (email, pw) {
      try { return await B.criarConta(email, pw); } catch (e) { throw e.codigo ? e : erro('ligacao', e.message); }
    },
    entrar: async function (email, pw) {
      const t = estadoTentativas(email);
      if (t.ate > Date.now()) throw erro('tentativas');
      try {
        const c = await B.entrar(email, pw);
        limparFalhas(email);
        sincronizar();
        return c;
      } catch (e) {
        if (e.codigo === 'credenciais') {
          registarFalha(email);
          if (estadoTentativas(email).ate > Date.now()) throw erro('tentativas');
        }
        throw e.codigo ? e : erro('ligacao', e.message);
      }
    },
    recuperar: function (email) { return B.recuperar(email); },
    definirPalavraPasse: function (pw) { return B.definirPalavraPasse(pw); },
    aoRecuperar: function (fn) { B.aoRecuperar = fn; },
    sair: function () { return B.sair(); },
    apagarConta: async function (pw) {
      if (api.falhar.guardar) throw erro('ligacao', 'falha simulada');
      try { return await B.apagarConta(pw); } catch (e) { throw e.codigo ? e : erro('ligacao', e.message); }
    },
    carregar: async function () {
      if (api.falhar.carregar) throw erro('ligacao', 'falha simulada');
      const d = await B.carregar();
      // As sessões que ainda estão na fila aparecem no histórico (RNF-F01)
      const ids = new Set(d.sessoes.map(function (s) { return s.id; }));
      fila().forEach(function (it) {
        if (it.tipo === 'sessao' && !ids.has(it.dados.id)) { const s = copia(it.dados); s.porSincronizar = true; d.sessoes.unshift(s); }
        if (it.tipo === 'relatorio') {
          const s = d.sessoes.find(function (x) { return x.id === it.id; });
          if (s && (!s.relatorio || s.relatorio.estado !== 'gerado')) { s.relatorio = copia(it.dados); s.porSincronizar = true; }
        }
      });
      return d;
    },
    aceitarConsentimento: function () { return B.aceitarConsentimento(VERSAO_CONSENTIMENTO); },
    retirarConsentimento: function () { return B.retirarConsentimento(); },
    guardarConfig: async function (cfg) {
      if (api.falhar.guardar) throw erro('ligacao', 'falha simulada');
      return B.guardarConfig(cfg);
    },
    guardarSessao: function (s) { return comFila({ tipo: 'sessao', dados: copia(s) }, function () { return B.guardarSessao(s); }); },
    guardarRelatorio: function (id, rel) { return comFila({ tipo: 'relatorio', id: id, dados: copia(rel) }, function () { return B.guardarRelatorio(id, rel); }); },
    apagarTranscricao: async function (id) {
      if (api.falhar.guardar) throw erro('ligacao', 'falha simulada');
      // RI16 também nos envios que ainda estão na fila do telemóvel
      const f = fila();
      let naFila = false;
      f.forEach(function (it) {
        if (it.tipo === 'sessao' && it.dados.id === id) {
          naFila = true;
          it.dados.transcricaoApagadaEm = new Date().toISOString();
          (it.dados.perguntas || []).forEach(function (p) { p.textoReformulado = null; if (p.resposta) p.resposta.texto = null; });
          if (it.dados.relatorio && it.dados.relatorio.estado === 'pendente') it.dados.relatorio.estado = 'sem respostas';
        }
        if (it.tipo === 'relatorio' && it.id === id) (it.dados.observacoes || []).forEach(function (o) { o.excerto = null; });
      });
      escrever(chaveFila(), f);
      await sincronizar();
      if (naFila && fila().some(function (it) { return it.tipo === 'sessao' && it.dados.id === id; })) return;
      return B.apagarTranscricao(id);
    },
    pendentes: function () { return fila().length; },
    sincronizar: sincronizar,
    token: function () { return B.token(); }
  };
  return api;
})();
