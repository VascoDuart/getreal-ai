/*
 * GetReal AI - configuração do MVP
 *
 * Modo local (por omissão): contas e dados guardados no browser (localStorage) e IA pelo servidor local
 *   (node servidor-local.mjs, com ANTHROPIC_API_KEY). Serve para desenvolver e para testes sem internet.
 *
 * Modo Supabase: preencher supabaseUrl e supabaseAnonKey com os valores do projeto
 *   (Supabase > Project Settings > API). A chave "anon" é pública por definição: o acesso aos dados
 *   é protegido pelas regras de acesso por linha (supabase/schema.sql). A chave da IA nunca vai aqui.
 *
 * ia: 'servidor' usa o Serviço LLM real (Edge Function no modo Supabase, /api/ia no modo local);
 *     'simulada' usa o conteúdo pré-definido de js/conteudo.js (como no protótipo da Meta 2).
 */
window.GETREAL_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  ia: 'servidor'
};
