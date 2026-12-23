// Mail worker for the ported site. Replaces the Hatch agent-task dispatch:
// polls email_deliveries for status='queued' rows and sends them through the
// Gmail API as the brand account, attaching the bundled final Dec 2 concept
// summary (assets/sheet.pdf) whenever the row's attachSheet flag is 1, and
// the paid full Guide PDF (assets/guide.pdf, Guide v8 — Dec 22, 2026)
// whenever the row's attachGuide flag is 1. The Guide file lives ONLY in
// server-side assets/ — it is never copied into public/, so no public URL
// serves it; it reaches buyers solely as this email attachment.
//
// Customer-facing kinds (CUSTOMER_FACING_KINDS in server-src/actions.ts) go
// out in the professional format: multipart/related wrapping a
// multipart/alternative (text/plain = the stored body verbatim, text/html =
// buildEmailHtml with the logo inline via Content-ID) plus the logo image
// part; attachSheet wraps that in multipart/mixed with the PDF last. If the
// logo file is missing, a customer-facing delivery FAILS loudly instead of
// going out bare. Internal owner notifications stay plain text, as before.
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
import { buildEmailHtml, CUSTOMER_FACING_KINDS, LOGO_CID } from "./server-src/actions";

const INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS ?? 15000);
const SHEET_PDF = process.env.SHEET_PDF_PATH ?? join(import.meta.dir, "assets", "sheet.pdf");
const GUIDE_PDF = process.env.GUIDE_PDF_PATH ?? join(import.meta.dir, "assets", "guide.pdf");
const GUIDE_FILENAME = "The Complete SAT Math Concepts & Formulas Guide.pdf";
const LOGO_FILE = process.env.EMAIL_LOGO_PATH ?? join(import.meta.dir, "assets", "outscore-logo.png");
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

const B_ALT = "----outscore-alt-9c41";
const B_REL = "----outscore-related-9c41";
const B_MIX = "----outscore-mixed-9c41";
const B_LEGACY = "----outscore-boundary-7f3a";

function sheetPdfPart(boundary: string): string[] {
  if (!existsSync(SHEET_PDF)) throw new Error(`sheet file missing: ${SHEET_PDF}`);
  const pdfB64 = readFileSync(SHEET_PDF).toString("base64").replace(/(.{76})/g, "$1\r\n");
  return [
    `--${boundary}`,
    'Content-Type: application/pdf; name="sat-concept-summary-outscoremath.pdf"',
    "Content-Transfer-Encoding: base64",
    'Content-Disposition: attachment; filename="sat-concept-summary-outscoremath.pdf"',
    "",
    pdfB64,
  ];
}

/* The multipart/related content of a customer-facing email: first a
   multipart/alternative (text/plain verbatim, then the text/html built by
   buildEmailHtml), then the logo image as an inline Content-ID part. The
   logo travels as bytes in the message — never a remote URL, never a data
   URI. Throws when the logo file is missing so the delivery fails instead
   of going out bare. */
function relatedParts(body: string): string[] {
  if (!existsSync(LOGO_FILE)) throw new Error(`logo file missing: ${LOGO_FILE}`);
  const logoB64 = readFileSync(LOGO_FILE).toString("base64").replace(/(.{76})/g, "$1\r\n");
  return [
    `--${B_REL}`,
    `Content-Type: multipart/alternative; boundary="${B_ALT}"`,
    "",
    `--${B_ALT}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
    "",
    `--${B_ALT}`,
    'Content-Type: text/html; charset="UTF-8"',
    "",
    buildEmailHtml(body),
    "",
    `--${B_ALT}--`,
    "",
    `--${B_REL}`,
    "Content-Type: image/png",
    "Content-Transfer-Encoding: base64",
    `Content-ID: <${LOGO_CID}>`,
    'Content-Disposition: inline; filename="outscore-logo.png"',
    "",
    logoB64,
    `--${B_REL}--`,
    "",
  ];
}

function guidePdfPart(boundary: string): string[] {
  if (!existsSync(GUIDE_PDF)) throw new Error(`guide file missing: ${GUIDE_PDF}`);
  const pdfB64 = readFileSync(GUIDE_PDF).toString("base64").replace(/(.{76})/g, "$1\r\n");
  return [
    `--${boundary}`,
    `Content-Type: application/pdf; name="${GUIDE_FILENAME}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${GUIDE_FILENAME}"`,
    "",
    pdfB64,
  ];
}

export function buildMime(to: string, subject: string, body: string, attach: boolean, kind: string, attachGuide = false): string {
  const head = [
    `From: OutScore Math Academy <${FROM}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
  ];
  if (!CUSTOMER_FACING_KINDS.has(kind)) {
    // Internal owner notifications: plain text, exactly as before. (They
    // never carry either attachment; attachGuide rows are always the
    // customer-facing guide_delivery kind.)
    if (!attach) {
      return [...head, 'Content-Type: text/plain; charset="UTF-8"', "", body].join("\r\n");
    }
    return [
      ...head,
      `Content-Type: multipart/mixed; boundary="${B_LEGACY}"`,
      "",
      `--${B_LEGACY}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "",
      body,
      "",
      ...sheetPdfPart(B_LEGACY),
      `--${B_LEGACY}--`,
      "",
    ].join("\r\n");
  }
  // Customer-facing: the professional HTML format.
  const related = relatedParts(body);
  if (!attach && !attachGuide) {
    return [...head, `Content-Type: multipart/related; boundary="${B_REL}"`, "", ...related].join("\r\n");
  }
  const parts = [
    ...head,
    `Content-Type: multipart/mixed; boundary="${B_MIX}"`,
    "",
    `--${B_MIX}`,
    `Content-Type: multipart/related; boundary="${B_REL}"`,
    "",
    ...related,
  ];
  if (attach) parts.push(...sheetPdfPart(B_MIX));
  if (attachGuide) parts.push(...guidePdfPart(B_MIX));
  parts.push(`--${B_MIX}--`, "");
  return parts.join("\r\n");
}

async function sendOne(db: ReturnType<typeof import("./db").openDb>["db"], row: typeof schema.emailDeliveries.$inferSelect, token: string) {
  const raw = buildMime(row.recipient, row.subject, row.body, row.attachSheet === 1, row.kind, row.attachGuide === 1);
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
