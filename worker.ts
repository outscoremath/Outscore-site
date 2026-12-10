// Mail worker for the ported site. Replaces the Hatch agent-task dispatch:
// polls email_deliveries for status='queued' rows and sends them through the
// Gmail API as the brand account, attaching the bundled final Dec 2 concept
// summary (assets/sheet.pdf) whenever the row's attachSheet flag is 1.
//
// Transport credentials come from the environment (set on the host, never
// in code): GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN — an
// OAuth grant for outscoremath@gmail.com that Manar approves once (see
// README). GMAIL_FROM defaults to outscoremath@gmail.com.
//
// SAFETY: with no credentials configured the worker sends NOTHING and marks
// NOTHING — rows simply stay queued and the worker logs once. It only ever
// sends rows the site itself queued, verbatim (subject/body untouched).
import { eq } from "drizzle-orm";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as schema from "./server-src/schema";

const INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS ?? 15000);
const SHEET_PDF = process.env.SHEET_PDF_PATH ?? join(import.meta.dir, "assets", "sheet.pdf");
const FROM = process.env.GMAIL_FROM ?? "outscoremath@gmail.com";

function transportConfigured(): boolean {
  return Boolean(process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET && process.env.GMAIL_REFRESH_TOKEN);
}

async function accessToken(): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GMAIL_CLIENT_ID ?? "",
      client_secret: process.env.GMAIL_CLIENT_SECRET ?? "",
      refresh_token: process.env.GMAIL_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`OAuth token exchange failed: ${res.status} ${await res.text()}`);
  const body = (await res.json()) as { access_token: string };
  return body.access_token;
}

function buildMime(to: string, subject: string, body: string, attach: boolean): string {
  const boundary = "----outscore-boundary-7f3a";
  const head = [
    `From: OutScore Math Academy <${FROM}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
  ];
  if (!attach) {
    return [...head, 'Content-Type: text/plain; charset="UTF-8"', "", body].join("\r\n");
  }
  if (!existsSync(SHEET_PDF)) throw new Error(`sheet file missing: ${SHEET_PDF}`);
  const pdfB64 = readFileSync(SHEET_PDF).toString("base64").replace(/(.{76})/g, "$1\r\n");
  return [
    ...head,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
    "",
    `--${boundary}`,
    'Content-Type: application/pdf; name="sat-concept-summary-outscoremath.pdf"',
    "Content-Transfer-Encoding: base64",
    'Content-Disposition: attachment; filename="sat-concept-summary-outscoremath.pdf"',
    "",
    pdfB64,
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

async function sendOne(db: ReturnType<typeof import("./db").openDb>["db"], row: typeof schema.emailDeliveries.$inferSelect, token: string) {
  const raw = buildMime(row.recipient, row.subject, row.body, row.attachSheet === 1);
  const encoded = Buffer.from(raw).toString("base64url");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ raw: encoded }),
  });
  if (!res.ok) throw new Error(`Gmail send failed: ${res.status} ${await res.text()}`);
}

export function startMailWorker(db: ReturnType<typeof import("./db").openDb>["db"]): void {
  if (!transportConfigured()) {
    console.log(
      "[mail-worker] transport NOT configured (GMAIL_CLIENT_ID / GMAIL_CLIENT_SECRET / GMAIL_REFRESH_TOKEN unset) — sending nothing; queued deliveries stay queued.",
    );
    return;
  }
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const rows = await db.select().from(schema.emailDeliveries);
      const queued = rows.filter((r) => r.status === "queued").sort((a, b) => a.id - b.id);
      if (queued.length === 0) return;
      const token = await accessToken();
      for (const row of queued) {
        try {
          await sendOne(db, row, token);
          await db
            .update(schema.emailDeliveries)
            .set({ status: "sent", sentAt: new Date(), error: null })
            .where(eq(schema.emailDeliveries.id, row.id));
          console.log(`[mail-worker] sent delivery #${row.id} (${row.kind}) to ${row.recipient}`);
        } catch (e) {
          const msg = (e as Error).message.slice(0, 500);
          await db
            .update(schema.emailDeliveries)
            .set({ status: "failed", error: msg })
            .where(eq(schema.emailDeliveries.id, row.id));
          console.error(`[mail-worker] delivery #${row.id} failed: ${msg}`);
        }
      }
    } catch (e) {
      console.error("[mail-worker] tick failed:", e);
    } finally {
      running = false;
    }
  };
  void tick();
  setInterval(tick, INTERVAL_MS);
  console.log(`[mail-worker] polling every ${INTERVAL_MS}ms as ${FROM}`);
}

// Standalone entry (bun run worker.ts) — the server starts it in-process;
// this is only for isolated testing against a scratch DB.
if (import.meta.main) {
  const { openDb } = await import("./db");
  const { db } = openDb();
  startMailWorker(db);
}
