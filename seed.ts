// Seeds the port's email_deliveries with the 12 real queue rows captured
// from the live site through its own actions (getEmailStatus +
// getEmailDelivery #1–#12, Dec 2, 2026). Runs only when the table is empty.
// Leads / assessment_results are NOT seeded: no site action exposes those
// rows, and the artifact's app.db is never read directly (house rule).
import { openDb } from "./db";
import * as schema from "./server-src/schema";

const { db } = openDb();
const existing = await db.select().from(schema.emailDeliveries);
if (existing.length > 0) {
  console.log(`[seed] email_deliveries already has ${existing.length} rows — skipping.`);
  process.exit(0);
}
const rows = (await Bun.file(new URL("./seed-deliveries.json", import.meta.url)).json()) as Array<{
  id: number;
  kind: string;
  recipient: string;
  subject: string;
  body: string;
  attachSheet: number;
  status: string;
  error: string | null;
}>;
for (const r of rows) {
  await db.insert(schema.emailDeliveries).values({
    id: r.id,
    kind: r.kind,
    recipient: r.recipient,
    subject: r.subject,
    body: r.body,
    attachSheet: r.attachSheet,
    status: r.status,
    error: r.error,
  });
}
console.log(`[seed] inserted ${rows.length} email deliveries (ids ${rows[0]?.id}–${rows[rows.length - 1]?.id}).`);
