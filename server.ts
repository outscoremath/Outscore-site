// OutScoreMath site — standalone port of the Hatch Space artifact
// (outscore-math-academy-website). Serves the artifact's own built client
// (public/, synced from client/dist) and reproduces the space-sdk actions
// contract the client speaks: POST ./actions {action, args, actionCallId}
// -> {data} on success, {error} on failure. Action logic is the artifact's
// own server/src/actions.ts, synced verbatim into server-src/ by sync.sh —
// no logic is rewritten here.
//
// Differences from the Hatch runtime, by design:
// - ctx.agent.spawnTask is a log-only shim: email dispatch is the mail
//   worker's job (worker.ts polls the email_deliveries queue), replacing
//   the agent-task dispatch model.
// - ctx.invalidateQueries is a no-op: the hosted page cannot receive the
//   runtime's query-invalidation pushes. Forms show their own confirmation
//   state, so visitor UX is unaffected; owner views refetch on load.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { openDb } from "./db";
import { Actions } from "./server-src/actions"; import { DashboardActions } from "./server-src/dashboard-actions";
import { startMailWorker } from "./worker";

const PORT = Number(process.env.PORT ?? 8787);
const PUBLIC_DIR = join(import.meta.dir, "public");

const { db } = openDb();

const ctx = {
  slug: "outscore-math-academy-website",
  invocationId: "port",
  spaceDir: import.meta.dir,
  db: () => db,
  agent: {
    spawnTask: async (prompt: string) => {
      console.log(
        "[spawnTask shim] dispatch requested — mail worker polls email_deliveries; no agent dispatch in the port. Prompt head:",
        String(prompt).split("\n")[0],
      );
      return { ok: true };
    },
  },
  invalidateQueries: () => {},
};

async function handleAction(req: Request): Promise<Response> {
  let payload: { action?: string; args?: unknown };
  try {
    payload = (await req.json()) as { action?: string; args?: unknown };
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const name = payload.action ?? "";
  // The Hatch runtime dispatches action names case-insensitively (the
  // site's published action names are lowercase; the module keys are
  // camelCase) — reproduce that here.
  const table = { ...Actions, ...DashboardActions } as Record<string, { request: { parse: (v: unknown) => unknown }; handler: (c: unknown, a: never) => Promise<unknown> }>;
  const def = table[Object.keys(table).find((k) => k.toLowerCase() === name.toLowerCase()) ?? ""];
  if (!def) return Response.json({ error: `unknown action: ${name}` }, { status: 404 });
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
