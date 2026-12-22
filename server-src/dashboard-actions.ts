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
//   bridgeSiteHealth — Dec 22, 2026: the same computation behind the
//     one-account bridge secret, trimmed to the Site health one-pager the
//     Academy owner view renders (summary, visitors by day, purchases,
//     abandoned carts, funnel). The computation lives in
//     computeOwnerDashboard so both gates read identical numbers.
//
// Dec 19, 2026 (owner spec): getOwnerDashboard also accepts an optional
// Eastern date range (fromDate/toDate) and returns a `range` block —
// range visits, peak-traffic hours, a bounce/no-click view, bought vs
// didn't-buy, and the assessment funnel with drop-offs — and the clicks,
// carts, assessment, and leads sections are computed for that range too.
// The fixed today/7-day/30-day visit cards and the all-time mail counts
// stay as they were. No schema change: everything derives from the
// existing analytics_events, orders, leads, carts, and assessment tables.

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { and, desc, gte, lt } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import * as schema from "./schema";
import { orders as ordersTable } from "./checkout-actions";

export const OWNER_EMAIL = "outscoremath@gmail.com";

// --- One-account bridge gate (Dec 22, 2026) ---
// Mirrors the bridge gate in server-src/actions.ts: the Academy calls
// bridgeSiteHealth below server-to-server with the shared
// ACCOUNT_BRIDGE_SECRET (set on BOTH services; compared as SHA-256
// digests). A wrong or missing secret gets the same empty refusal as
// every other bridge action. The secret is never logged.
const BRIDGE_SECRET = process.env.ACCOUNT_BRIDGE_SECRET ?? "";
async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
async function bridgeSecretMatches(candidate: string): Promise<boolean> {
  if (BRIDGE_SECRET.length < 16 || !candidate) return false;
  const a = await sha256Hex(candidate);
  const b = await sha256Hex(BRIDGE_SECRET);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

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

// First millisecond (epoch ms) of an Eastern calendar day ("YYYY-MM-DD").
// The Eastern offset is read from Intl at the candidate instant and the
// guess is refined, so DST transition days still land on true local
// midnight. Used to turn the dashboard's date-range picks into exact
// [fromMs, toMs) bounds.
function easternStartOfDayMs(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  const utcMidnight = Date.UTC(y, m - 1, d);
  const partsFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  let start = utcMidnight;
  for (let i = 0; i < 3; i++) {
    const parts = partsFmt.formatToParts(new Date(start));
    const get = (t: string) =>
      Number(parts.find((p) => p.type === t)?.value ?? 0);
    const wallAsUtc = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour") % 24,
      get("minute"),
      get("second"),
    );
    const offset = wallAsUtc - Math.floor(start / 1000) * 1000;
    const next = utcMidnight - offset;
    if (next === start) break;
    start = next;
  }
  return start;
}

const hourFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  hourCycle: "h23",
});
function easternHour(ms: number): number {
  const h = Number(hourFmt.format(new Date(ms)));
  return Number.isFinite(h) ? h % 24 : 0;
}
function hourLabel(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

// Drizzle timestamp_ms columns come back as Date objects; plain integer
// columns come back as numbers. Normalize either to epoch ms.
function toMs(v: unknown): number {
  if (v instanceof Date) return v.getTime();
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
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
    "Owner-only dashboard aggregates: visits, clicks, time on site, trials and purchases, abandoned carts, the assessment funnel, leads, and mail queue status. Pass the email of the account that signed in; only the owner's email is answered. Optional fromDate/toDate (Eastern calendar days, YYYY-MM-DD, inclusive) drive the range sections; the default range is the last 30 Eastern days.",
  request: z.object({
    email: z.string().email(),
    fromDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    toDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  }),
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
        ageDays: z.number(),
      }),
    ),
    range: z.object({
      fromDate: z.string(),
      toDate: z.string(),
      pageviews: z.number(),
      uniqueVisitors: z.number(),
      sessions: z.number(),
      stayed30Sessions: z.number(),
      stayed30Pct: z.number(),
      recordedSeconds: z.number(),
      peakHours: z.array(
        z.object({
          hour: z.number(),
          label: z.string(),
          pageviews: z.number(),
        }),
      ),
      bounce: z.object({
        sessions: z.number(),
        bouncedSessions: z.number(),
        bouncePct: z.number(),
        bouncedAvgRecordedSeconds: z.number(),
        bouncedStayed30Pct: z.number(),
      }),
      sales: z.object({
        trials: z.number(),
        purchases: z.number(),
        revenueCents: z.number(),
        checkoutsStarted: z.number(),
        buyers: z.number(),
        leadsNotBought: z.number(),
        finishersNotBought: z.number(),
      }),
      funnel: z.array(
        z.object({
          key: z.string(),
          label: z.string(),
          count: z.number(),
          pctOfPrev: z.number(),
          dropPct: z.number(),
          note: z.string(),
        }),
      ),
      leads: z.object({
        total: z.number(),
        waitlist: z.number(),
        sheet: z.number(),
        guide: z.number(),
        assessment: z.number(),
        join: z.number(),
        other: z.number(),
      }),
      cartsCount: z.number(),
      cartsTotalOpen: z.number(),
      daily: z.array(
        z.object({
          date: z.string(),
          pageviews: z.number(),
          uniqueVisitors: z.number(),
          purchases: z.number(),
          revenueCents: z.number(),
        }),
      ),
      purchaseList: z.array(
        z.object({
          name: z.string(),
          email: z.string(),
          item: z.string(),
          plan: z.string(),
          amountCents: z.number(),
          createdAt: z.number(),
        }),
      ),
    }),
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
    return computeOwnerDashboard(ctx, args.fromDate, args.toDate);
  },
});

// The dashboard computation itself (Dec 22, 2026): shared by
// getOwnerDashboard above (owner-email gate) and bridgeSiteHealth below
// (bridge-secret gate, for the Academy owner view's Site health pill), so
// both readers always see the same numbers from the same code.
async function computeOwnerDashboard(
  ctx: { db: () => any },
  fromDate?: string,
  toDate?: string,
) {
    const db = ctx.db();
    const now = Date.now();
    const todayStr = easternDate(now);

    // Selected range (owner spec, Dec 19, 2026): Eastern calendar days,
    // inclusive on both ends, as exact [fromMs, toMs) epoch bounds.
    // Default: the last 30 Eastern days, matching the old fixed windows.
    let rangeFromDate = fromDate ?? minusDays(todayStr, 29);
    let rangeToDate = toDate ?? todayStr;
    if (rangeFromDate > rangeToDate) {
      const swap = rangeFromDate;
      rangeFromDate = rangeToDate;
      rangeToDate = swap;
    }
    const rangeFromMs = easternStartOfDayMs(rangeFromDate);
    const rangeToMs = easternStartOfDayMs(minusDays(rangeToDate, -1));
    const inRange = (ms: number) => ms >= rangeFromMs && ms < rangeToMs;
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

    // Events inside the selected range, fetched on their own bounds so a
    // custom range is never clipped by the fixed 31-day window above.
    const rangeEvents = await db
      .select()
      .from(analyticsEvents)
      .where(
        and(
          gte(analyticsEvents.createdAt, rangeFromMs),
          lt(analyticsEvents.createdAt, rangeToMs),
        ),
      )
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(50000);
    const rangePageviews = rangeEvents.filter((e) => e.event === "pageview");
    const rangeSessions = new Set(rangePageviews.map((e) => e.sessionId));

    // Peak traffic: pageviews by Eastern hour of day, all 24 hours.
    const byHour = new Array<number>(24).fill(0);
    for (const e of rangePageviews) byHour[easternHour(e.createdAt)] += 1;
    const peakHours = byHour.map((count, hour) => ({
      hour,
      label: hourLabel(hour),
      pageviews: count,
    }));

    // Sessions in range, grouped from every event type. The beacon's only
    // engagement signal is a single "engagement-30s" event (value 30) fired
    // once per page load after 30 visible seconds, so recorded engagement
    // per session is 0 or 30 — the bounce numbers below are labeled as
    // exactly that, never as a measured average visit length.
    type SessionAgg = { pageviews: number; clicks: number; engSeconds: number };
    const bySession = new Map<string, SessionAgg>();
    for (const e of rangeEvents) {
      const s = bySession.get(e.sessionId) ?? {
        pageviews: 0,
        clicks: 0,
        engSeconds: 0,
      };
      if (e.event === "pageview") s.pageviews += 1;
      else if (e.event === "click") s.clicks += 1;
      else if (e.event === "engagement-30s" && typeof e.value === "number")
        s.engSeconds += e.value;
      bySession.set(e.sessionId, s);
    }
    const sessionAggs = [...bySession.values()].filter((s) => s.pageviews > 0);
    const stayed30 = sessionAggs.filter((s) => s.engSeconds >= 30);
    const bouncedAggs = sessionAggs.filter(
      (s) => s.pageviews === 1 && s.clicks === 0,
    );
    const pct1 = (part: number, whole: number) =>
      whole ? Math.round((1000 * part) / whole) / 10 : 0;
    const bounce = {
      sessions: sessionAggs.length,
      bouncedSessions: bouncedAggs.length,
      bouncePct: pct1(bouncedAggs.length, sessionAggs.length),
      bouncedAvgRecordedSeconds: bouncedAggs.length
        ? Math.round(
            bouncedAggs.reduce((sum, s) => sum + s.engSeconds, 0) /
              bouncedAggs.length,
          )
        : 0,
      bouncedStayed30Pct: pct1(
        bouncedAggs.filter((s) => s.engSeconds >= 30).length,
        bouncedAggs.length,
      ),
    };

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
    for (const e of rangeEvents) {
      if (e.event !== "click") continue;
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

    // Assessment data: progress rows (in-progress state, keyed by email),
    // result rows (finished assessments), and the mail queue. The range
    // filtering happens just below.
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
    // Range view (owner spec, Dec 19, 2026): a starter counts in the range
    // when their progress row was last active in it; a finisher counts when
    // their result was recorded in it. completedEmails stays all-time so
    // "started but not finished" still means "no result, ever".
    const rangeResults = results.filter((r) => inRange(toMs(r.createdAt)));
    const rangeProgress = progress.filter((p) => inRange(toMs(p.updatedAt)));
    const startedEmails = new Set([
      ...rangeProgress.map((p) => (p.email || "").toLowerCase()),
      ...rangeResults.map((r) => (r.email || "").toLowerCase()),
    ]);
    const started = startedEmails.size;
    const completed = rangeResults.length;
    const completionRate = started ? Math.round((100 * completed) / started) : 0;

    const resultEmailByAddress = new Map<string, string>();
    for (const d of deliveries) {
      if (d.kind !== "assessment_results") continue;
      const key = (d.recipient || "").toLowerCase();
      if (!resultEmailByAddress.has(key)) resultEmailByAddress.set(key, d.status);
    }
    // Assessment results-email counts inside the range (the Mail card
    // below stays all-time: its queued count is a current backlog).
    const rangeAssessmentMail = { sent: 0, queued: 0, failed: 0 };
    for (const d of deliveries) {
      if (d.kind !== "assessment_results") continue;
      if (!inRange(toMs(d.createdAt))) continue;
      if (d.status === "sent") rangeAssessmentMail.sent += 1;
      else if (d.status === "queued") rangeAssessmentMail.queued += 1;
      else if (d.status === "failed") rangeAssessmentMail.failed += 1;
    }
    const startedNotFinished = rangeProgress
      .filter((p) => !completedEmails.has((p.email || "").toLowerCase()))
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt))
      .slice(0, 25)
      .map((p) => ({
        name: p.name || "",
        email: p.email || "",
        current: Number(p.current) || 0,
        updatedAt: Number(p.updatedAt) || 0,
      }));
    const completedList = rangeResults.slice(0, 25).map((r) => ({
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

    // Leads inside the selected range, same by-kind split.
    const rangeLeadRows = leadRows.filter((l) => inRange(toMs(l.createdAt)));
    const rangeLeads = {
      total: rangeLeadRows.length,
      waitlist: 0,
      sheet: 0,
      guide: 0,
      assessment: 0,
      join: 0,
      other: 0,
    };
    for (const l of rangeLeadRows) {
      if (l.kind === "waitlist") rangeLeads.waitlist += 1;
      else if (l.kind === "sheet") rangeLeads.sheet += 1;
      else if (l.kind === "guide") rangeLeads.guide += 1;
      else if (l.kind === "assessment") rangeLeads.assessment += 1;
      else if (l.kind === "join") rangeLeads.join += 1;
      else rangeLeads.other += 1;
    }

    // Abandoned carts: saved carts created in the selected range, joined
    // to the account that owns it so the owner sees whose it is, with the
    // cart's age in whole days. cartsTotalOpen keeps every open cart (any
    // date) visible as a count so an old cart never silently disappears
    // when a short range is picked. Checkout is not live yet, so every
    // open cart is a cart that never finished.
    const accountRows = await db.select().from(schema.accounts);
    const byAccountId = new Map(accountRows.map((a) => [a.id, a]));
    const cartRows = await db
      .select()
      .from(schema.carts)
      .orderBy(desc(schema.carts.createdAt));
    const abandonedCarts = cartRows
      .filter((c) => inRange(toMs(c.createdAt)))
      .map((c) => {
        const a = byAccountId.get(c.accountId);
        const createdMs = toMs(c.createdAt);
        return {
          name: a?.name || "(unknown)",
          email: a?.email || "",
          packageTitle: c.packageTitle || "",
          priceLabel: c.priceLabel || "",
          createdAt: createdMs,
          ageDays: Math.max(0, Math.floor((now - createdMs) / 86400000)),
        };
      });

    // Orders (Phase 3 checkout table). A purchase = status paid or active
    // (money in); trialing = a free trial running, $0 charged so far;
    // checkout_started = reached checkout and never finished. Revenue
    // counts purchases only. Buyers are matched to leads and assessment
    // finishers by email — a buyer who paid with a different email than
    // they signed up with is not linked, and the counts say so on the card.
    const orderRows = await db.select().from(ordersTable);
    const isPurchase = (s: string) => s === "paid" || s === "active";
    const rangeOrders = orderRows.filter((o) => inRange(toMs(o.createdAt)));
    const rangePurchases = rangeOrders.filter((o) => isPurchase(o.status));
    const rangeSales = {
      trials: rangeOrders.filter((o) => o.status === "trialing").length,
      purchases: rangePurchases.length,
      revenueCents: rangePurchases.reduce(
        (sum, o) => sum + (Number(o.amountCents) || 0),
        0,
      ),
      checkoutsStarted: rangeOrders.filter(
        (o) => o.status === "checkout_started",
      ).length,
      buyers: 0,
      leadsNotBought: 0,
      finishersNotBought: 0,
    };
    const buyerEmails = new Set(
      rangeOrders
        .filter((o) => isPurchase(o.status) || o.status === "trialing")
        .map((o) => (o.buyerEmail || "").toLowerCase())
        .filter(Boolean),
    );
    rangeSales.buyers = buyerEmails.size;
    const rangeFinisherEmails = new Set(
      rangeResults.map((r) => (r.email || "").toLowerCase()).filter(Boolean),
    );
    const leadOrFinisher = new Set([
      ...rangeLeadRows.map((l) => (l.email || "").toLowerCase()),
      ...rangeFinisherEmails,
    ]);
    rangeSales.leadsNotBought = [...leadOrFinisher].filter(
      (e) => e && !buyerEmails.has(e),
    ).length;
    rangeSales.finishersNotBought = [...rangeFinisherEmails].filter(
      (e) => !buyerEmails.has(e),
    ).length;
    const allPurchases = orderRows.filter((o) => isPurchase(o.status));
    const allTrials = orderRows.filter((o) => o.status === "trialing").length;
    const salesAllTime = {
      trials: allTrials,
      purchases: allPurchases.length,
      conversion:
        allPurchases.length + allTrials
          ? Math.round(
              (100 * allPurchases.length) / (allPurchases.length + allTrials),
            )
          : 0,
      note: orderRows.length
        ? "All-time totals from the orders table. The range numbers above are the ones that move with the date picker."
        : "Checkout is not live yet, so there are no trials or purchases to count. These numbers will start flowing when checkout opens.",
    };

    // Assessment funnel for the range, with step-to-step drop-offs. Each
    // step is counted on its own in the window (not a tracked cohort: the
    // site does not link a summary claim to the assessment that prompted
    // it), and the claimed step counts every summary claim in the range,
    // from any visitor — both limits are labeled on the card.
    const funnelCounts = [
      {
        key: "started",
        label: "Started the assessment",
        count: started,
        note: "Distinct emails with assessment activity in the range.",
      },
      {
        key: "finished",
        label: "Finished the assessment",
        count: completed,
        note: "",
      },
      {
        key: "claimed",
        label: "Claimed the free two-page summary",
        count: rangeLeads.sheet,
        note: "Counts every summary claim in the range, from any visitor — claims are not linked to a finisher in the site's records.",
      },
      {
        key: "joined",
        label: "Joined (paid, or started the free trial)",
        count: rangeSales.buyers,
        note: "Distinct buyer emails in the range, matched by email.",
      },
    ];
    const funnel = funnelCounts.map((s, i) => {
      const prev = i === 0 ? s.count : funnelCounts[i - 1].count;
      const pctOfPrev = prev ? Math.round((100 * s.count) / prev) : 0;
      return {
        key: s.key,
        label: s.label,
        count: s.count,
        pctOfPrev: i === 0 ? 100 : pctOfPrev,
        dropPct: i === 0 ? 0 : 100 - pctOfPrev,
        note: s.note,
      };
    });

    // Visitors by day (Dec 22, 2026): one row per Eastern day in the
    // range — pageviews, distinct visitors, purchases, revenue — the
    // series behind the Site health bar chart. Capped at the most
    // recent 366 days so a long custom range stays a readable chart.
    const dailyStart =
      rangeFromDate < minusDays(rangeToDate, 365)
        ? minusDays(rangeToDate, 365)
        : rangeFromDate;
    const dailyMap = new Map<
      string,
      {
        date: string;
        pageviews: number;
        visitors: Set<string>;
        purchases: number;
        revenueCents: number;
      }
    >();
    for (let d = dailyStart; ; d = minusDays(d, -1)) {
      dailyMap.set(d, {
        date: d,
        pageviews: 0,
        visitors: new Set(),
        purchases: 0,
        revenueCents: 0,
      });
      if (d === rangeToDate) break;
    }
    for (const e of rangePageviews) {
      const row = dailyMap.get(easternDate(e.createdAt));
      if (row) {
        row.pageviews += 1;
        row.visitors.add(e.visitorId);
      }
    }
    for (const o of rangePurchases) {
      const row = dailyMap.get(easternDate(toMs(o.createdAt)));
      if (row) {
        row.purchases += 1;
        row.revenueCents += Number(o.amountCents) || 0;
      }
    }
    const daily = [...dailyMap.values()].map((r) => ({
      date: r.date,
      pageviews: r.pageviews,
      uniqueVisitors: r.visitors.size,
      purchases: r.purchases,
      revenueCents: r.revenueCents,
    }));

    // Who bought (Dec 22, 2026): the range's purchases, newest first —
    // buyer, what they bought, how much, when. Powers the Site health
    // "who bought, what, how much on that day" drill-down.
    const purchaseList = [...rangePurchases]
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt))
      .slice(0, 50)
      .map((o) => ({
        name: o.buyerName || "",
        email: o.buyerEmail || "",
        item: o.productLabel || o.product || "",
        plan: o.plan || "",
        amountCents: Number(o.amountCents) || 0,
        createdAt: toMs(o.createdAt),
      }));

    const rangeOut = {
      fromDate: rangeFromDate,
      toDate: rangeToDate,
      pageviews: rangePageviews.length,
      uniqueVisitors: new Set(rangePageviews.map((e) => e.visitorId)).size,
      sessions: rangeSessions.size,
      stayed30Sessions: stayed30.length,
      stayed30Pct: pct1(stayed30.length, sessionAggs.length),
      recordedSeconds: sessionAggs.reduce((sum, s) => sum + s.engSeconds, 0),
      peakHours,
      bounce,
      sales: rangeSales,
      funnel,
      leads: rangeLeads,
      cartsCount: abandonedCarts.length,
      cartsTotalOpen: cartRows.length,
      daily,
      purchaseList,
    };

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
      sales: salesAllTime,
      abandonedCarts,
      range: rangeOut,
      assessment: {
        started,
        completed,
        completionRate,
        resultsSent: rangeAssessmentMail.sent,
        resultsQueued: rangeAssessmentMail.queued,
        resultsFailed: rangeAssessmentMail.failed,
        startedNotFinished,
        completedList,
      },
      leads,
      mail,
    };
}

const bridgeSiteHealth = defineAction({
  description:
    "ONE-ACCOUNT BRIDGE, server-to-server only (Dec 22, 2026): the Academy asks for this site's owner-dashboard aggregates so the owner can read Site health inside the Academy owner view (the Students | Site health pills). Gated by the shared ACCOUNT_BRIDGE_SECRET; returns read-only aggregates for an Eastern date range — summary strip, visitors by day, who bought what for how much, abandoned carts, and the assessment funnel. Never called by any browser; a wrong or missing secret gets the same empty refusal as every other bridge action.",
  request: z.object({
    secret: z.string().min(1),
    fromDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    toDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  }),
  response: z.object({
    ok: z.boolean(),
    generatedAt: z.number(),
    fromDate: z.string(),
    toDate: z.string(),
    summary: z
      .object({
        pageviews: z.number(),
        uniqueVisitors: z.number(),
        sessions: z.number(),
        bouncedSessions: z.number(),
        bouncePct: z.number(),
        purchases: z.number(),
        revenueCents: z.number(),
        buyers: z.number(),
        checkoutsStarted: z.number(),
        leadsNotBought: z.number(),
        cartsInRange: z.number(),
        cartsTotalOpen: z.number(),
        leadsTotal: z.number(),
        peakHourLabel: z.string(),
        peakHourPageviews: z.number(),
      })
      .nullable(),
    daily: z.array(
      z.object({
        date: z.string(),
        pageviews: z.number(),
        uniqueVisitors: z.number(),
        purchases: z.number(),
        revenueCents: z.number(),
      }),
    ),
    purchases: z.array(
      z.object({
        name: z.string(),
        email: z.string(),
        item: z.string(),
        plan: z.string(),
        amountCents: z.number(),
        createdAt: z.number(),
      }),
    ),
    abandonedCarts: z.array(
      z.object({
        name: z.string(),
        email: z.string(),
        packageTitle: z.string(),
        priceLabel: z.string(),
        createdAt: z.number(),
        ageDays: z.number(),
      }),
    ),
    funnel: z.array(
      z.object({
        key: z.string(),
        label: z.string(),
        count: z.number(),
        pctOfPrev: z.number(),
        dropPct: z.number(),
        note: z.string(),
      }),
    ),
  }),
  handler: async (ctx, args) => {
    if (!(await bridgeSecretMatches(args.secret))) {
      return {
        ok: false,
        generatedAt: Date.now(),
        fromDate: "",
        toDate: "",
        summary: null,
        daily: [],
        purchases: [],
        abandonedCarts: [],
        funnel: [],
      };
    }
    const d = await computeOwnerDashboard(ctx, args.fromDate, args.toDate);
    const r = d.range;
    const peak = r.peakHours.reduce(
      (best, h) => (h.pageviews > best.pageviews ? h : best),
      r.peakHours[0] ?? { hour: 0, label: "12 AM", pageviews: 0 },
    );
    return {
      ok: true,
      generatedAt: d.generatedAt,
      fromDate: r.fromDate,
      toDate: r.toDate,
      summary: {
        pageviews: r.pageviews,
        uniqueVisitors: r.uniqueVisitors,
        sessions: r.sessions,
        bouncedSessions: r.bounce.bouncedSessions,
        bouncePct: r.bounce.bouncePct,
        purchases: r.sales.purchases,
        revenueCents: r.sales.revenueCents,
        buyers: r.sales.buyers,
        checkoutsStarted: r.sales.checkoutsStarted,
        leadsNotBought: r.sales.leadsNotBought,
        cartsInRange: r.cartsCount,
        cartsTotalOpen: r.cartsTotalOpen,
        leadsTotal: r.leads.total,
        peakHourLabel: peak.label,
        peakHourPageviews: peak.pageviews,
      },
      daily: r.daily,
      purchases: r.purchaseList,
      abandonedCarts: d.abandonedCarts,
      funnel: r.funnel,
    };
  },
});

export const DashboardActions = {
  recordAnalyticsEvent,
  getOwnerDashboard,
  bridgeSiteHealth,
} satisfies ActionsModule;
