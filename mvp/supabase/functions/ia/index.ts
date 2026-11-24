// GetReal AI - Edge Function "ia" (Supabase). Recebe { operacao, dados } da aplicação e chama o modelo.
// Só aceita pedidos com sessão iniciada (o Supabase verifica o token antes de executar a função) e
// registar_uso_ia aplica os limites por conta (RNF-S08).
//
// Modo do modelo (segredo GETREAL_IA):
//   servidor (por omissão, gratuito): reencaminha para o servidor local do grupo (servidor-local.mjs com Ollama),
//     exposto por um túnel HTTPS. Segredos: IA_URL (endereço do túnel) e IA_TOKEN (igual a GETREAL_IA_TOKEN no computador do João).
//     Com esse computador desligado, a aplicação usa as perguntas base e deixa o relatório pendente.
//   ollama: chama diretamente um Ollama acessível pela internet (segredos OLLAMA_URL e OLLAMA_MODELO).
//   anthropic (opcional, pago): segredos ANTHROPIC_API_KEY e GETREAL_MODELO.
import { CORS, clienteAnthropic, clienteOllama, tratarPedido } from "../_shared/ia_nucleo.js";

const modo = Deno.env.get("GETREAL_IA") ?? "servidor";

function json(estado: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status: estado,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}

// deno-lint-ignore no-explicit-any
let cliente: any = null;
async function obterCliente() {
  if (cliente) return cliente;
  if (modo === "anthropic") {
    const Anthropic = (await import("npm:@anthropic-ai/sdk")).default;
    cliente = clienteAnthropic(
      new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY"), maxRetries: 0, timeout: 60_000 }),
      Deno.env.get("GETREAL_MODELO"),
    );
  } else {
    cliente = clienteOllama(Deno.env.get("OLLAMA_URL"), Deno.env.get("OLLAMA_MODELO"));
  }
  return cliente;
}

// Modo "servidor": reencaminha o pedido para o servidor local do grupo
async function reencaminhar(corpo: string): Promise<Response> {
  const base = (Deno.env.get("IA_URL") ?? "").replace(/\/+$/, "");
  if (!base) return json(503, { ok: false, erro: "ia-nao-configurada" });
  try {
    const r = await fetch(base + "/api/ia", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-getreal-token": Deno.env.get("IA_TOKEN") ?? "" },
      body: corpo,
      signal: AbortSignal.timeout(140_000),
    });
    return json(r.status, await r.json());
  } catch {
    return json(502, { ok: false, erro: "ia-indisponivel", detalhe: "servidor de IA do grupo desligado" });
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { ok: false, erro: "metodo" });

  const texto = await req.text();
  let pedido: { operacao?: string; dados?: unknown };
  try {
    pedido = JSON.parse(texto);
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

  if (modo === "servidor") return await reencaminhar(texto);
  const r = await tratarPedido(await obterCliente(), pedido);
  return json(r.estado, r.corpo);
});
