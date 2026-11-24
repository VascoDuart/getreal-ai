// GetReal AI - Edge Function "ia" (Supabase). Recebe { operacao, dados } da aplicação e chama o Serviço LLM.
// A chave da API fica só aqui, como segredo do Supabase (RNF-S06). Só aceita pedidos com sessão iniciada:
// o Supabase verifica o token antes de executar a função, e registar_uso_ia aplica os limites por conta (RNF-S08).
import Anthropic from "npm:@anthropic-ai/sdk";
import { CORS, tratarPedido } from "../_shared/ia_nucleo.js";

const cliente = new Anthropic({
  apiKey: Deno.env.get("ANTHROPIC_API_KEY"),
  maxRetries: 0, // as novas tentativas são feitas pela aplicação (RNF-F04: 2 tentativas, com 1 s e 3 s)
  timeout: 60_000,
});

function json(estado: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status: estado,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { ok: false, erro: "metodo" });

  let pedido: { operacao?: string; dados?: unknown };
  try {
    pedido = await req.json();
  } catch {
    return json(400, { ok: false, erro: "pedido-invalido" });
  }

  // Limites por conta: a função SQL corre com o token de quem fez o pedido
  const uso = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/registar_uso_ia`, {
    method: "POST",
    headers: {
      apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      Authorization: req.headers.get("Authorization") ?? "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_operacao: String(pedido?.operacao ?? "") }),
  });
  if (!uso.ok) return json(401, { ok: false, erro: "sem-sessao" });
  if ((await uso.json()) !== true) return json(429, { ok: false, erro: "limite" });

  const r = await tratarPedido(cliente, pedido, { modelo: Deno.env.get("GETREAL_MODELO") });
  return json(r.estado, r.corpo);
});
