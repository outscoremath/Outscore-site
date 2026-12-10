// Port shim for @hatch/space-sdk — ONLY the runtime surface the site's
// server/src/actions.ts actually uses: defineAction + z. Type-only imports
// (Ctx, ActionsModule) are erased at runtime. The dispatch behavior of the
// real runtime (zod request validation, {data}/{error} envelope) is
// reproduced in ../server.ts; ctx (db / agent.spawnTask / invalidateQueries)
// is provided there too.
import { z } from "zod";

export { z };

export const ACTION_BRAND = "@hatch/space-sdk/action/v1";

export function defineAction(spec: {
  description?: string;
  request: unknown;
  response: unknown;
  handler: (ctx: unknown, args: never) => Promise<unknown>;
}) {
  return { __brand: ACTION_BRAND, ...spec };
}

export type Ctx = unknown;
export type ActionsModule = Record<string, unknown>;
