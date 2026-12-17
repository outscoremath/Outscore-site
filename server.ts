// OutScoreMath site — standalone port of the Hatch Space artifact
// (outscore-math-academy-website). Serves the static site
// (public/, synced from client/dist) and reproduces the action
// contract the client speaks: POST ./actions with a JSON body
// { action, args } -> {data} on success, {error} on failure. Actions
// come from the site's own server/src/actions.ts, synced verbatim
// from Hatch, plus the dashboard actions in
// server/src/dashboard-actions.ts; no logic is rewritten here.
//
// Differences from the Hatch runtime, by design:
// - ctx.agent.spawnTask is a log-only shim: the Hatch artifact
//   never used agent tasks for this site; the mail worker's job
//   (worker.ts polls the email_deliveries table and sends mail) is
//   separate from the agent-task dispatch model.
// - ctx.invalidateQueries is a no-op: the hosted site does not use
//   the Hatch runtime's query-invalidation pushes. Forms still write
//   through actions and re-read state, so visitor UX is unaffected;
//   owner dashboard data is refetched on demand.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { openDb } from "./db";
import { Actions } from "./server-src/actions";
import { DashboardActions } from "./server-src/dashboard-actions";
import { CheckoutActions, handleStripeWebhook } from "./server-src/checkout-actions";
import { startMailWorker } from "./worker";

const PORT = Number(process.env.PORT ?? 8787);
const PUBLIC_DIR = join(import.meta.dir, "public");

const { db } = openDb();

const ctx = {
  slug: "outscoremath-academy-website",
  invocationId: "port",
  spaceDir: import.meta.dir,
  db: () => db,
  agent: {
    spawnTask: async (prompt: string) => {
      console.log("[spawnTask shim] dispatch requested — mail worker polls email_deliveries; no agent dispatch in the port. Prompt head:", String(prompt).split("\n")[0]);
      return { ok: true };
    },
  },
  invalidateQueries: () => {},
};

async function handleAction(req: Request): Promise<Response> {
  const payload = await req.json();
  // Clients dispatch by action name, and the published action names are
  // camelCase (createAccount, trackPageView). The Hatch runtime
  // dispatches action names case-insensitively, so the dispatch table
  // below matches on the lowercased name too. (The site's own published
  // action names are all camelCase.)
  const name = String(payload.action ?? "").trim();
  const table = { ...Actions, ...DashboardActions, ...CheckoutActions } as Record<string, { request: { parse: (v: unknown) => unknown }; handler: (c: unknown, a: never) => Promise<unknown> }>;
  const def = table[Object.keys(table).find((k) => k.toLowerCase() === name.toLowerCase()) ?? ""];
  if (!def) {
    return Response.json({ error: `unknown action: ${name}` }, { status: 404 });
  }
  let args: unknown;
  try {
    args = def.request.parse(payload.args ?? {});
  } catch (e) {
    return Response.json({ error: `request validation failed: ${(e as Error).message}` }, { status: 400 });
  }
  try {
    const data = await def.handler(ctx, args as never);
    return Response.json({ data });
  } catch (e) {
    console.error(`[actions] ${name} failed:`, e);
    return Response.json({ error: (e as Error).message ?? "action failed" }, { status: 500 });
  }
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    if (req.method === "POST" && url.pathname === "/api/stripe-webhook") {
      // Stripe webhook: raw body, signature verified inside the handler.
      // Returns 503 until the Stripe secrets are set.
      return handleStripeWebhook(req, db);
    }
    if (req.method === "POST" && (url.pathname === "/actions" || url.pathname.endsWith("/actions"))) {
      return handleAction(req);
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }
    const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const filePath = join(PUBLIC_DIR, rel);
    if (existsSync(filePath) && !filePath.endsWith("/")) {
      return new Response(Bun.file(filePath));
    }
    // SPA fallback: every page route is the single-page site.
    return new Response(Bun.file(join(PUBLIC_DIR, "index.html")));
  },
});

console.log(`[port] OutScoreMath site listening on http://localhost:${server.port} (db: ${process.env.DB_PATH ?? "data/site.db"})`);
startMailWorker(db);
