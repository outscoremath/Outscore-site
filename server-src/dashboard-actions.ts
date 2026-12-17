// server-src/dashboard-actions.ts — Dec 17, 2026 (owner dashboard, Phase 4)
//
// Owner dashboard data, in the same defineAction style as actions.ts.
// This file is NEW and lives OUTSIDE the sync: sync.sh only copies
// server/src/actions.ts and server/src/schema.ts, so dashboard code here
// survives a future artifact sync. server.ts imports DashboardActions and
// merges it into the /actions dispatch table.
//
// Actions:
//   recordAnalyticsEvent — public beacon ingest (first-party analytics).
//     No passwords or payment data are ever accepted here; visitor_id is a
//     random id stored in the visitor's own browser, and account_id is set
//     only when the visitor is signed in.
//   getOwnerDashboard — owner-only aggregates. The caller passes the email
//     of the account that signed in (the password itself is checked by the
//     existing logIn action); this action only answers when that email is
//     the owner's (outscoremath@gmail.com).

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, gte } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import * as schema from "./schema";

export const OWNER_EMAIL = "outscoremath@gmail.com";

// Mirrors migrations/0007_add_analytics_events.sql exactly. The physical
// table is created by that migration (db.ts applies it at startup); this
// Drizzle definition is only the typed handle used by the actions below.
export const analyticsEvents = sqliteTable(
  "analytics_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    visitorId: text("visitor_id").notNull(),
    sessionId: text("session_id").notNull(),
    event: text("event").notNull(),
    path: text("path").notNull().default("/"),
    label: text("label"),
    accountId: integer("account_id"),
    value: integer("value"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("analytics_events_created_at_idx").on(t.createdAt),
    index("analytics_events_event_created_at_idx").on(t.event, t.createdAt),
  ],
);

// --- Eastern-time day helpers (the owner's day is America/New_York) ---
function easternDate(ms: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));
}

function minusDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - n));
  const yy = t.getUTCFullYear();
  const mm = String(t.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(t.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

const recordAnalyticsEvent = defineAction({
  description:
    "Records one first-party analytics event (pageview, click, engagement seconds, checkout step) for the owner dashboard.",
  request: z.object({
    visitorId: z.string().min(1).max(64),
    sessionId: z.string().min(1).max(64),
    event: z.string().min(1).max(64),
    path: z.string().max(512).default("/"),
    label: z.string().max(256).optional(),
    accountId: z.number().int().positive().optional(),
    value: z.number().int().min(0).max(1000000).optional(),
  }),
  response: z.object({ ok: z.boolean() }),
  handler: async (ctx, args) => {
    const db = ctx.db();
    await db.insert(analyticsEvents).values({
      visitorId: args.visitorId,
      sessionId: args.sessionId,
      event: args.event,
      path: args.path,
      label: args.label ?? null,
      accountId: args.accountId ?? null,
      value: args.value ?? null,
      createdAt: Date.now(),
    });
    return { ok: true };
  },
});
const getOwnerDashboard = defineAction({
  description:
    "Owner-only dashboard aggregates: visits, clicks, time on site, trials and purchases, abandoned carts, the assessment funnel, leads, and mail queue status. Pass the email of the account that signed in; only the owner's email is answered.",
  request: z.object({ email: z.string().email() }),
  response: z.object({
    generatedAt: z.number(),
    mailConfigured: z.boolean(),
    mailNote: z.string(),
    visits: z.object({
      today: z.number(),
      todayUnique: z.number(),
      last7d: z.number(),
      last7dUnique: z.number(),
      last30d: z.number(),
      last30dUnique: z.number(),
      sessions30d: z.number(),
      trackingSince: z.string(),
    }),
    clicks: z.array(z.object({ label: z.string(), count: z.number() })),
    timeOnSite: z.object({
      avgSessionSeconds: z.number(),
      sessionsMeasured: z.number(),
      totalSeconds: z.number(),
    }),
    sales: z.object({
      trials: z.number(),
      purchases: z.number(),
      conversion: z.number(),
      note: z.string(),
    }),
    abandonedCarts: z.array(
      z.object({
        name: z.string(),
        email: z.string(),
        packageTitle: z.string(),
        priceLabel: z.string(),
        createdAt: z.number(),
      }),
    ),
    assessment: z.object({
      started: z.number(),
      completed: z.number(),
      completionRate: z.number(),
      resultsSent: z.number(),
      resultsQueued: z.number(),
      resultsFailed: z.number(),
      startedNotFinished: z.array(
        z.object({
          name: z.string(),
          email: z.string(),
          current: z.number(),
          updatedAt: z.number(),
        }),
      ),
      completedList: z.array(
        z.object({
          name: z.string(),
          email: z.string(),
          score: z.number(),
          createdAt: z.number(),
          resultsEmail: z.string(),
        }),
      ),
    }),
    leads: z.object({
      total: z.number(),
      waitlist: z.number(),
      sheet: z.number(),
      guide: z.number(),
      assessment: z.number(),
      join:z.number(),
      other: z.number(),
    }),
    mail: z.object({
      queued: z.number(),
      sent: z.number(),
      failed: z.number(),
      assessmentSent: z.number(),
      assessmentQueued: z.number(),
      assessmentFailed: z.number(),
    }),
  }),
  handler: async (ctx, args) => {
    if (args.email !== OWNER_EMAIL) {
      throw new Error("Owner sign-in required.");
    }
    const db = ctx.db();
    const now = Date.now();
    const todayStr = easternDate(now);
    const last7 = new Set(
      Array.from({ length: 7 }, (_, i) => minusDays(todayStr, i)),
    );
    const last30 = new Set(
      Array.from({ length: 30 }, (_, i) => minusDays(todayStr, i)),
    );

    // First-party events, last 31 days (the extra day covers the Eastern
    // date boundary). Capped so one bad client cannot blow up the read.
    const sinceMs = now - 31 * 86400000;
    const events = await db
      .select()
      .from(analyticsEvents)
      .where(gte(analyticsEvents.createdAt, sinceMs))
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(20000);

    const pageviews = events.filter((e) => e.event === "pageview");
    const inWindow = (set: Set<string>) =>
      pageviews.filter((e) => set.has(easternDate(e.createdAt)));
    const countIn = (set: Set<string>) => inWindow(set).length;
    const uniqueIn = (set: Set<string>) =>
      new Set(inWindow(set).map((e) => e.visitorId)).size;
    const todaySet = new Set([todayStr]);
    const sessions30d = new Set(
      pageviews
        .filter((e) => last30.has(easternDate(e.createdAt)))
        .map((e) => e.sessionId),
    ).size;

    const clickCounts = new Map<string, number>();
    for (const e of events) {
      if (e.event !== "click") continue;
      if (!last30.has(easternDate(e.createdAt))) continue;
      const k = (e.label || "(no label)").slice(0, 80);
      clickCounts.set(k, (clickCounts.get(k) ?? 0) + 1);
    }
    const clicks = [...clickCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([label, count]) => ({ label, count }));

    const engagement = events.filter(
      (e) => e.event === "engagement" && typeof e.value === "number",
    );
    const totalSeconds = engagement.reduce((s, e) => s + (e.value ?? 0), 0);
    const engagementSessions = new Set(engagement.map((e) => e.sessionId)).size;
    const avgSessionSeconds = engagementSessions
      ? Math.round(totalSeconds / engagementSessions)
      : 0;

    // Assessment funnel: started = distinct emails with a progress row or a
    // result; completed = results rows. A progress row with no matching
    // result is a started-but-not-finished assessment.
    const progress = await db.select().from(schema.assessmentProgress);
    const results = await db
      .select()
      .from(schema.assessmentResults)
      .orderBy(desc(schema.assessmentResults.id));
    const deliveries = await db
      .select()
      .from(schema.emailDeliveries)
      .orderBy(desc(schema.emailDeliveries.id));
    const completedEmails = new Set(
      results.map((r) => (r.email || "").toLowerCase()),
    );
    const startedEmails = new Set([
      ...progress.map((p) => (p.email || "").toLowerCase()),
      ...completedEmails,
    ]);
    const started = startedEmails.size;
    const completed = results.length;
    const completionRate = started ? Math.round((100 * completed) / started) : 0;

    const resultEmailByAddress = new Map<string, string>();
    for (const d of deliveries) {
      if (d.kind !== "assessment_results") continue;
      const key = (d.recipient || "").toLowerCase();
      if (!resultEmailByAddress.has(key)) resultEmailByAddress.set(key, d.status);
    }
    const startedNotFinished = progress
      .filter((p) => !completedEmails.has((p.email || "").toLowerCase()))
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt))
      .slice(0, 25)
      .map((p) => ({
        name: p.name || "",
        email: p.email || "",
        current: Number(p.current) || 0,
        updatedAt: Number(p.updatedAt) || 0,
      }));
    const completedList = results.slice(0, 25).map((r) => ({
      name: r.name || "",
      email: r.email || "",
      score: Number(r.score) || 0,
      createdAt: Number(r.createdAt) || 0,
      resultsEmail:
        resultEmailByAddress.get((r.email || "").toLowerCase()) || "not_queued",
    }));

    // Mail: counts plus whether the Gmail transport is configured at all.
    const mailConfigured = Boolean(
      process.env.GMAIL_CLIENT_ID &&
        process.env.GMAIL_CLIENT_SECRET &&
        process.env.GMAIL_REFRESH_TOKEN,
    );
    const mail = {
      queued: 0,
      sent: 0,
      failed: 0,
      assessmentSent: 0,
      assessmentQueued: 0,
      assessmentFailed: 0,
    };
    for (const d of deliveries) {
      if (d.status === "queued") mail.queued += 1;
      else if (d.status === "sent") mail.sent += 1;
      else if (d.status === "failed") mail.failed += 1;
      if (d.kind === "assessment_results") {
        if (d.status === "sent") mail.assessmentSent += 1;
        else if (d.status === "queued") mail.assessmentQueued += 1;
        else if (d.status === "failed") mail.assessmentFailed += 1;
      }
    }

    // Leads by kind.
    const leadRows = await db.select().from(schema.leads);
    const leads = {
      total: leadRows.length,
      waitlist: 0,
      sheet: 0,
      guide: 0,
      assessment: 0,
      join:0,
      other: 0,
    };
    for (const l of leadRows) {
      if (l.kind === "waitlist") leads.waitlist += 1;
      else if (l.kind === "sheet") leads.sheet += 1;
      else if (l.kind === "guide") leads.guide += 1;
      else if (l.kind === "assessment") leads.assessment += 1;
      else if(l.kind==="join")leads.join+=1;
      else leads.other += 1;
    }

    // Abandoned carts: every saved cart, joined to the account that owns it
    // so the owner sees whose it is. Checkout is not live yet, so every
    // open cart is a cart that never finished.
    const accountRows = await db.select().from(schema.accounts);
    const byAccountId = new Map(accountRows.map((a) => [a.id, a]));
    const cartRows = await db
      .select()
      .from(schema.carts)
      .orderBy(desc(schema.carts.createdAt));
    const abandonedCarts = cartRows.map((c) => {
      const a = byAccountId.get(c.accountId);
      return {
        name: a?.name || "(unknown)",
        email: a?.email || "",
        packageTitle: c.packageTitle || "",
        priceLabel: c.priceLabel || "",
        createdAt: Number(c.createdAt) || 0,
      };
    });

    return {
      generatedAt: now,
      mailConfigured,
      mailNote: mailConfigured
        ? "Mail transport is configured: the worker sends queued mail as outscoremath@gmail.com."
        : "Mail transport is NOT configured: results emails are queued, not sent. Set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REFRESH_TOKEN in the Render dashboard (from Manar's one-time Google OAuth consent).",
      visits: {
        today: countIn(todaySet),
        todayUnique: uniqueIn(todaySet),
        last7d: countIn(last7),
        last7dUnique: uniqueIn(last7),
        last30d: countIn(last30),
        last30dUnique: uniqueIn(last30),
        sessions30d,
        trackingSince: "Dec 17, 2026",
      },
      clicks,
      timeOnSite: {
        avgSessionSeconds,
        sessionsMeasured: engagementSessions,
        totalSeconds,
      },
      sales: {
        trials: 0,
        purchases: 0,
        conversion: 0,
        note: "Checkout is not live yet, so there are no trials or purchases to count. These numbers will start flowing when checkout opens.",
      },
      abandonedCarts,
      assessment: {
        started,
        completed,
        completionRate,
        resultsSent: mail.assessmentSent,
        resultsQueued: mail.assessmentQueued,
        resultsFailed: mail.assessmentFailed,
        startedNotFinished,
        completedList,
      },
      leads,
      mail,
    };
  },
});

export const DashboardActions = {
  recordAnalyticsEvent,
  getOwnerDashboard,
} satisfies ActionsModule;
