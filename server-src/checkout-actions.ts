// checkout-actions.ts — Phase 3 checkout (Stripe Checkout, test-first) — 2026-12-17.
// New server module. It is merged into the /actions dispatch table from
// server.ts, the same way dashboard-actions.ts is. It does not edit or
// delete any earlier server module, and it defines its own drizzle mirror of
// the orders table (the physical table is created by
// migrations/0008_add_orders.sql). server.ts only syncs actions.ts and
// schema.ts, so this file survives a future Hatch artifact sync.
//
// Stripe is the processor (owner ruling, Dec 17, 2026). Checkout runs on
// Stripe Checkout (hosted for the Guide/Desmos modals; EMBEDDED on the
// /join page since the Dec 20, 2026 ~11:22 AM ruling): cards, PayPal, Apple Pay, Google Pay and Link are
// the payment methods enabled on the Stripe account — enable them in the
// Stripe Dashboard payment settings and verify PayPal eligibility there.
// This module calls the Stripe REST API directly (no Stripe SDK dependency),
// with the secret key from the STRIPE_SECRET_KEY Render environment variable
// (test key first; added through the secure flow, never in code or chat).
// Until the key exists, createCheckoutSession returns stripe_not_configured
// and nothing is charged. Subscriptions run through Stripe Billing:
// mode=subscription. There is NO free trial anywhere in the purchase flow
// (owner ruling, Dec 20, 2026, ~12:55 PM EST: the 3-day free trial was
// cancelled entirely — "I'm taking back my word on the three day trial");
// a normal Academy purchase charges today and renews per plan.
//
// Settled prices (owner ruling, Dec 17, 2026; ladder revised by owner
// ruling, Dec 20, 2026). The server prices every
// Checkout Session from this table and never trusts a client-supplied price:
// Academy $49/month, $119 every 3 months, $199 every 6 months (the 1-year
// plan is not offered — hidden, may return at ~1,000 members); Guide $37
// one-time; Desmos course $19 one-time (owner ruling,
// Dec 19, 2026 — set after the price recommendation on the evening call).
// Guide upsell (settled): +$12 toward the $49 monthly plan (total $49) or
// +$82 toward the $119 three-month plan (total $119). The upsell first period
// is already discounted and is charged today as a one-time item; the
// recurring subscription's first charge is deferred 30 days (monthly) or
// 90 days (quarterly) — via Stripe's trial_period_days mechanic used ONLY
// as a billing deferral for the period the buyer already paid for today.
// The buyer pays the full total today and gets no free days; this is not a
// free trial and no part of the purchase flow offers one.
//
// The Academy is a separate system (own accounts, Instructor view). There is
// no API or webhook from this site into the Academy. Every purchase is
// recorded in the orders table (buyer email, product, plan, purchase date,
// scope, paid-period end where applicable, next renewal) for the owner to act on in the Academy
// Instructor view. Nothing here fakes an automatic Academy entitlement.
//
// Dec 20, 2026 (owner rulings, ~11:31-11:35 AM live call): Guide-only is
// NOT delivered through the Academy - the buyer is emailed the complete
// Guide PDF directly (see the BLOCKER note in queueReceiptEmail: the full
// Guide PDF file and a delivery mechanism for it do not exist in this
// codebase yet). Desmos still unlocks inside the Academy. The Academy
// receipt carries the create-account + assessment (Top Priorities) steps.
//
// Dec 20, 2026 (owner ruling, ~11:22 AM live call): the /join checkout
// collects everything ON the page — name, email, mailing address (stored
// on the order, and on the join lead via submitLead), and the payment
// itself through Stripe's EMBEDDED checkout (ui_mode=embedded: the
// client mounts Stripe's form on /join with the returned client_secret;
// card data goes straight to Stripe and the buyer never leaves the
// page). The blue "Before you pay" disclosure box came off the page;
// its full text now travels with the receipt email below as fine print.
// The hosted-page flow (returning a session url) remains as the
// fallback for the Guide/Desmos modal checkouts.
import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createHmac, timingSafeEqual } from "node:crypto";

export const OWNER_EMAIL = "outscoremath@gmail.com";
// TRIAL_DAYS removed Dec 20, 2026 (owner ruling, ~12:55 PM EST): the 3-day
// free trial was cancelled entirely and exists nowhere in the purchase flow.
const STRIPE_API = "https://api.stripe.com/v1";

const ACADEMY_PLANS: Record<string, { amount: number; months: number; label: string }> = {
  monthly: { amount: 4900, months: 1, label: "Kick Start" },
  quarterly: { amount: 11900, months: 3, label: "Momentum" },
  semiannual: { amount: 19900, months: 6, label: "Locked In" },
  // Annual plan: hidden Dec 20, 2026 (owner ruling); UNHIDDEN and repriced Dec 30, 2026 (owner ruling, ~4:58 AM) as "All In" — $299 every 12 months, a public plan like the others.
  annual: { amount: 29900, months: 12, label: "All In" },
};
const GUIDE_AMOUNT = 3700;
const DESMOS_AMOUNT = 1900;
const UPSELL: Record<string, { extra: number; total: number; firstPeriodDays: number; plan: string }> = {
  monthly: { extra: 1200, total: 4900, firstPeriodDays: 30, plan: "monthly" },
  quarterly: { extra: 8200, total: 11900, firstPeriodDays: 90, plan: "quarterly" },
};
// Desmos add-on (owner ruling, Dec 20, 2026, ~7:22 PM live call): the
// Desmos checkout gets the same single add-on line as the Guide checkout -
// monthly only, no stacked options. Desmos $19 + $30 = the $49 monthly
// Academy plan today; the recurring charge is deferred 30 days exactly
// like the Guide upsell (paid first period, no free days, not a trial).
const DESMOS_UPSELL: Record<string, { extra: number; total: number; firstPeriodDays: number; plan: string }> = {
  monthly: { extra: 3000, total: 4900, firstPeriodDays: 30, plan: "monthly" },
};

// Drizzle mirror of migrations/0008_add_orders.sql (kept in this file so a
// Hatch sync of schema.ts cannot drop it).
export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    createdAt: integer("created_at").notNull(),
    buyerEmail: text("buyer_email").notNull(),
    product: text("product").notNull(),
    productLabel: text("product_label"),
    plan: text("plan"),
    scope: text("scope").notNull(),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull().default("usd"),
    status: text("status").notNull().default("checkout_started"),
    buyerName: text("buyer_name"),
    addressStreet: text("address_street"),
    addressCity: text("address_city"),
    addressState: text("address_state"),
    addressZip: text("address_zip"),
    stripeSessionId: text("stripe_session_id"),
    stripeSubscriptionId: text("stripe_subscription_id"),
    stripeCustomerId: text("stripe_customer_id"),
    trialEnd: integer("trial_end"),
    nextRenewal: integer("next_renewal"),
    cancelledAt: integer("cancelled_at"),
  },
  (t) => [
    index("orders_buyer_email_idx").on(t.buyerEmail),
    index("orders_status_idx").on(t.status),
    index("orders_created_at_idx").on(t.createdAt),
    index("orders_stripe_session_id_idx").on(t.stripeSessionId),
  ],
);
// Drizzle mirror of the emailDeliveries table for the receipt email.
export const emailDeliveries = sqliteTable("email_deliveries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(),
  recipient: text("recipient").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  attachSheet: integer("attach_sheet").notNull().default(0),
  attachGuide: integer("attach_guide").notNull().default(0),
  status: text("status").notNull().default("queued"),
  error: text("error"),
  createdAt: integer("created_at").notNull(),
  sentAt: integer("sent_at"),
});
const ASSESSMENT_URL = "https://outscoremath.com/#assessment";
/* The fine print for the receipt email (owner ruling, Dec 20, 2026,
   ~11:22 AM): the full "Before you pay, please read this." disclosure
   that used to sit in a blue box on the checkout page now travels with
   this post-payment email instead. Plain-text mirror of the page's old
   disclosureHTML wording, per product.
   ACADEMY CONFLICT, RESOLVED Dec 20, 2026 (~12:55 PM EST): the owner
   cancelled the 3-day free trial entirely, so the server no longer starts
   any trial — a standalone Academy purchase charges today, exactly as the
   page's "You pay $X today" disclosure says, and the receipt's first line
   states the amount paid today. The Academy fine print below carries the
   renewal / cancel-path / access-continues sentences. */
function receiptFinePrint(row: any): string {
  const cancelPath = "your account > Purchases & subscription > Cancel";
  if (row.product === "academy") {
    const plan = ACADEMY_PLANS[row.plan || ""] || ACADEMY_PLANS.monthly;
    const amt = "$" + Math.round(plan.amount / 100);
    const every = plan.months === 1 ? "month" : plan.months + " months";
    return "Fine print: It renews automatically every " + every + " at " + amt + " until you cancel. To cancel, go to " + cancelPath + " - no call or email needed. If you cancel, your access continues until the end of the period you have already paid for.";
  }
  if (row.product === "guide" && row.scope === "guide_plus_academy") {
    const up = UPSELL[row.plan || ""];
    if (up) {
      const plan = ACADEMY_PLANS[up.plan];
      const firstPeriod = up.plan === "monthly" ? "first month" : "first 3 months";
      const every = plan.months === 1 ? "month" : plan.months + " months";
      return "Fine print: One-time payment of $" + Math.round(up.total / 100) + " today: the Guide ($37) plus the Academy " + firstPeriod + " $" + Math.round(up.extra / 100) + ". After that first period, the Academy renews automatically at $" + Math.round(plan.amount / 100) + " every " + every + " until you cancel. To cancel the Academy, go to " + cancelPath + " - no call or email needed. If you cancel, your Academy access continues until the end of the period you have already paid for. The Guide PDF is emailed to you directly after checkout, and it is yours to keep.";
    }
  }
  if (row.product === "guide") {
    return "Fine print: One-time payment of $37 for The Complete Math SAT PDF Guide. This is not a subscription and it does not renew. The complete Guide PDF is emailed to you after checkout; it is not delivered through the Academy. Payment is processed securely by Stripe.";
  }
  if (row.product === "desmos" && row.scope === "desmos_plus_academy") {
    const up = DESMOS_UPSELL[row.plan || ""];
    if (up) {
      const plan = ACADEMY_PLANS[up.plan];
      const every = plan.months === 1 ? "month" : plan.months + " months";
      return "Fine print: One-time payment of $" + Math.round(up.total / 100) + " today: the Desmos Course ($19) plus the Academy first month $" + Math.round(up.extra / 100) + ". After that first period, the Academy renews automatically at $" + Math.round(plan.amount / 100) + " every " + every + " until you cancel. To cancel the Academy, go to " + cancelPath + " - no call or email needed. If you cancel, your Academy access continues until the end of the period you have already paid for. The Desmos Course stays yours inside the Academy.";
    }
  }
  if (row.product === "desmos") {
    return "Fine print: One-time payment of $19 for the Desmos Course. This is not a subscription and it does not renew. The course unlocks Desmos-only access in your Academy account; it does not unlock the full Academy. Payment is processed securely by Stripe.";
  }
  return "";
}
async function queueReceiptEmail(db: Db, row: any): Promise<void> {
  const email = row && row.buyerEmail;
  if (!email) return;
  const amount = "$" + Math.round((row.amountCents || 0) / 100);
  const next = row.nextRenewal ? new Date(row.nextRenewal).toDateString() : "n/a";
  const first = "Amount paid today: " + amount + ".";
  const finePrint = receiptFinePrint(row);
  const isSubscription = row.product === "academy" || row.scope === "guide_plus_academy" || row.scope === "desmos_plus_academy";
  const lines = ["Thank you for joining OutScore Math!", "", row.productLabel || "SAT Math Academy", first];
  if (isSubscription) {
    lines.push("Next renewal: " + next + " - " + amount + ", renewing automatically until you cancel.", "How to cancel: sign in to your OutScore Math account and open \"Purchases & subscription\" to cancel. No call or email needed, and your access continues to the end of the paid period.");
  }
  /* Dec 20, 2026 (owner rulings, ~11:31-11:35 AM live call) - per-product
     next steps. Nobody creates an account before paying; what happens
     after paying differs by product:
     - GUIDE-ONLY is NOT delivered through the Academy: "Guide buyers
       don't have to be inside the Academy - you're just going to email
       them the PDF." The receipt says the complete Guide PDF is emailed
       to the buyer directly and carries NO create-account line.
       BLOCKER RESOLVED Dec 22, 2026: the owner released Guide v8 as the
       Guide of record; the PDF now lives at assets/guide.pdf (server-side
       only, never in public/), email_deliveries gained the attach_guide
       flag (migration 0013), and the mail worker attaches the Guide PDF
       when that flag is 1. queueGuideDeliveryEmail below queues that
       delivery for every purchase whose product is the Guide (guide-only
       and guide+academy alike). The free summary (assets/sheet.pdf) is
       still never sent as the paid Guide.
     - GUIDE + ACADEMY upsell: the Guide PDF is still emailed directly;
       only the Academy part needs the account (payment email).
     - ACADEMY: the receipt explicitly carries the create-account line
       and the assessment step (start with the free assessment, same
       email - it builds Top Priorities; the Academy's Top Priorities
       empty state points to the assessment as well).
     - DESMOS: numbered next steps - create the account with the same
       email (or sign in if they already have one), open the Desmos
       Series, full course access.
     One-time products no longer print the "Next renewal / How to
     cancel" subscription lines above (they do not renew). */
  if (row.product === "guide" && row.scope !== "guide_plus_academy") {
    lines.push("", "Your complete Guide PDF is emailed to you at this address (" + email + ") - you do not need an Academy account for the Guide.");
  } else if (row.product === "desmos" && row.scope !== "desmos_plus_academy") {
    lines.push("", "Your next steps:", "1. Create your Academy account using this same email address (" + email + ") - your purchase is tied to this email. If you already have an account, just sign in.", "2. Open the Desmos Series inside the Academy.", "3. You have access to the full Desmos course.");
  } else {
    lines.push("", "To access your Academy, create your account using this same email address (" + email + ") - your purchase is tied to this email.");
    if (row.product === "guide") {
      lines.push("Your complete Guide PDF is also emailed to you at this address - you do not need the Academy for the Guide.");
    }
    if (row.product === "desmos") {
      lines.push("Your Desmos Course is inside the Academy too - open the Desmos Series.");
    }
    lines.push("", "Start with the free Math SAT assessment using this same email - your Top Priorities are built from your assessment, then refined by your practice and every timed test: " + ASSESSMENT_URL);
  }
  if (finePrint) lines.push("", finePrint);
  await db.insert(emailDeliveries).values({ kind: "receipt", recipient: email, subject: "Your OutScore Math receipt - " + (row.productLabel || "SAT Math Academy"), body: lines.join("\n"), attachSheet: 0, attachGuide: 0, status: "queued", error: null, createdAt: Date.now(), sentAt: null });
  if (row.product === "guide") {
    await queueGuideDeliveryEmail(db, email);
  }
}

/* Dec 22, 2026 — the paid Guide delivery itself (owner spec: Guide buyers
   receive the full Guide PDF by email — "Here's your full guide"). Queued
   alongside the receipt for every Guide purchase (guide-only and
   guide+academy). Carries attachGuide: 1 so the mail worker attaches
   assets/guide.pdf (Guide v8, the Guide of record). The invitation line is
   an invitation only — a Guide purchase grants NO Academy access. One
   recommendation only: the free assessment. */
async function queueGuideDeliveryEmail(db: Db, email: string): Promise<void> {
  const lines = [
    "Here's your full guide.",
    "",
    "The Complete Math SAT Concepts & Formulas Guide is attached to this email as a PDF - it is yours to keep. Inside: all 59 concepts explained plainly, one at a time, with 254 worked examples and 323 practice questions, each with workspace under it and a full step-by-step answer key. Download it to a phone for on-the-go study, or print it - it is the whole Math SAT course in one PDF.",
    "",
    "You can also find the Guide inside the Academy, should you wish to access our Academy - but you do not need an Academy account for the Guide; this PDF is the complete Guide.",
    "",
    "One recommendation: start with the free Math SAT assessment - it names exactly which concepts to work on first: " + ASSESSMENT_URL,
    "",
    "The OutScore Math Academy Team",
  ];
  await db.insert(emailDeliveries).values({ kind: "guide_delivery", recipient: email, subject: "Here's your full guide", body: lines.join("\n"), attachSheet: 0, attachGuide: 1, status: "queued", error: null, createdAt: Date.now(), sentAt: null });
}

type Db = any;
function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
async function stripeFetch(path: string, params?: URLSearchParams, method = "POST"): Promise<any> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("stripe_not_configured");
  const res = await fetch(STRIPE_API + path, {
    method,
    headers: { Authorization: "Bearer " + key },
    body: params || undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data && data.error && data.error.message) || ("Stripe error " + res.status));
  }
  return data;
}
function addMonths(date: Date, months: number): Date {
  const d = new Date(date.getTime());
  d.setMonth(d.getMonth() + months);
  return d;
}
function toPublicOrder(row: any): any {
  if (!row) return null;
  return {
    id: row.id,
    created_at: row.createdAt,
    buyer_email: row.buyerEmail,
    buyer_name: row.buyerName || null,
    address_street: row.addressStreet || null,
    address_city: row.addressCity || null,
    address_state: row.addressState || null,
    address_zip: row.addressZip || null,
    product: row.product,
    product_label: row.productLabel,
    plan: row.plan,
    scope: row.scope,
    amount_cents: row.amountCents,
    currency: row.currency,
    status: row.status,
    stripe_session_id: row.stripeSessionId,
    stripe_subscription_id: row.stripeSubscriptionId,
    trial_end: row.trialEnd,
    next_renewal: row.nextRenewal,
    cancelled_at: row.cancelledAt,
  };
}
export const getCheckoutConfig = defineAction({
  name: "getCheckoutConfig",
  description: "Public checkout configuration: whether Stripe is connected, the payment methods Stripe Checkout offers, and the settled prices. Never returns a secret.",
  request: z.object({}),
  handler: async () => ({
    ok: true,
    stripeConfigured: stripeConfigured(),
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || null,
    paymentMethods: ["card", "paypal", "apple_pay", "google_pay", "link"],
    prices: {
      academy: {
        monthly: ACADEMY_PLANS.monthly.amount,
        quarterly: ACADEMY_PLANS.quarterly.amount,
        semiannual: ACADEMY_PLANS.semiannual.amount,
        annual: ACADEMY_PLANS.annual.amount,
      },
      guide: GUIDE_AMOUNT,
      desmos: DESMOS_AMOUNT,
      upsell: {
        monthly: { extra: UPSELL.monthly.extra, total: UPSELL.monthly.total },
        quarterly: { extra: UPSELL.quarterly.extra, total: UPSELL.quarterly.total },
      },
    },
  }),
});

export const createCheckoutSession = defineAction({
  name: "createCheckoutSession",
  description: "Creates a Stripe Checkout Session for the Academy (subscription, charged today — no free trial), the Guide ($37 one-time), the Desmos course ($19 one-time), or the Guide plus an Academy upsell. Prices come from the settled table in this file, never from the client. With ui_mode=embedded (the /join page) it returns a client_secret for Stripe's on-page embedded form instead of a hosted url; buyer name and mailing address are stored on the order.",
  request: z.object({
    product: z.enum(["academy", "guide", "desmos"]),
    plan: z.string().nullable().optional(),
    upsell: z.string().nullable().optional(),
    email: z.string().email(),
    name: z.string().max(200).nullable().optional(),
    address_street: z.string().max(200).nullable().optional(),
    address_city: z.string().max(100).nullable().optional(),
    address_state: z.string().max(100).nullable().optional(),
    address_zip: z.string().max(20).nullable().optional(),
    ui_mode: z.string().max(20).nullable().optional(),
    success_url: z.string(),
    cancel_url: z.string(),
  }),
  handler: async (ctx: any, args: any) => {
    const db: Db = ctx.db();
    const now = new Date();
    // Build the session spec from the settled price table only.
    let mode = "payment";
    let amountToday = 0;
    let amountCents = 0;
    let scope = "";
    let productLabel = "";
    let planKey: string | null = null;
    let trialEnd: number | null = null;
    let nextRenewal: number | null = null;
    let status = "checkout_started";
    const params = new URLSearchParams();
    if (args.product === "academy") {
      const plan = ACADEMY_PLANS[args.plan || ""];
      if (!plan) return { ok: false, error: "invalid_plan", message: "Choose a plan: monthly, quarterly, semiannual or annual." };
      planKey = args.plan;
      mode = "subscription";
      scope = "academy_full";
      productLabel = "SAT Math Academy \u2014 " + plan.label;
      amountCents = plan.amount;
      amountToday = plan.amount;
      // No free trial (owner ruling, Dec 20, 2026, ~12:55 PM EST): the plan
      // is charged today and renews one plan period from today.
      nextRenewal = addMonths(now, plan.months).getTime();
      status = "active";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(plan.amount));
      params.set("line_items[0][price_data][recurring][interval]", "month");
      params.set("line_items[0][price_data][recurring][interval_count]", String(plan.months));
      params.set("line_items[0][price_data][product_data][name]", "SAT Math Academy \u2014 " + plan.label);
      params.set("line_items[0][quantity]", "1");
    } else if (args.product === "guide" && !args.upsell) {
      scope = "guide_only";
      productLabel = "The Complete Math SAT PDF Guide";
      amountCents = GUIDE_AMOUNT;
      amountToday = GUIDE_AMOUNT;
      status = "paid";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(GUIDE_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "The Complete Math SAT PDF Guide");
      params.set("line_items[0][quantity]", "1");
    } else if (args.product === "desmos" && !args.upsell) {
      scope = "desmos_only";
      productLabel = "Desmos Course";
      amountCents = DESMOS_AMOUNT;
      amountToday = DESMOS_AMOUNT;
      status = "paid";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(DESMOS_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "Desmos Course");
      params.set("line_items[0][quantity]", "1");
    } else if (args.product === "desmos" && args.upsell) {
      const up = DESMOS_UPSELL[args.upsell];
      if (!up) return { ok: false, error: "invalid_upsell", message: "The Academy add-on for the Desmos Course is the monthly plan." };
      const plan = ACADEMY_PLANS[up.plan];
      planKey = up.plan;
      mode = "subscription";
      scope = "desmos_plus_academy";
      productLabel = "Desmos Course + SAT Math Academy \u2014 " + plan.label;
      amountCents = up.total;
      amountToday = up.total;
      // Same mechanic as the Guide upsell: trialEnd stores the end of the
      // first Academy period, already paid for today (Desmos + discounted
      // first period); the recurring charge is deferred to that date.
      trialEnd = now.getTime() + up.firstPeriodDays * 24 * 60 * 60 * 1000;
      nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
      status = "active";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(DESMOS_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "Desmos Course");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[1][price_data][currency]", "usd");
      params.set("line_items[1][price_data][unit_amount]", String(up.extra));
      params.set("line_items[1][price_data][product_data][name]", "SAT Math Academy \u2014 first month (Desmos add-on)");
      params.set("line_items[1][quantity]", "1");
      params.set("line_items[2][price_data][currency]", "usd");
      params.set("line_items[2][price_data][unit_amount]", String(plan.amount));
      params.set("line_items[2][price_data][recurring][interval]", "month");
      params.set("line_items[2][price_data][recurring][interval_count]", String(plan.months));
      params.set("line_items[2][price_data][product_data][name]", "SAT Math Academy \u2014 " + plan.label);
      params.set("line_items[2][quantity]", "1");
      params.set("subscription_data[trial_period_days]", String(up.firstPeriodDays));
    } else if (args.product === "guide" && args.upsell) {
      const up = UPSELL[args.upsell];
      if (!up) return { ok: false, error: "invalid_upsell", message: "Choose the monthly or quarterly Academy upsell." };
      const plan = ACADEMY_PLANS[up.plan];
      planKey = up.plan;
      mode = "subscription";
      scope = "guide_plus_academy";
      productLabel = "The Complete Math SAT PDF Guide + SAT Math Academy \u2014 " + plan.label;
      amountCents = up.total;
      amountToday = up.total;
      // trialEnd here stores the end of the first Academy period, which the
      // buyer already paid for today (Guide + discounted first period); the
      // recurring charge is deferred to that date (see UPSELL note above).
      trialEnd = now.getTime() + up.firstPeriodDays * 24 * 60 * 60 * 1000;
      nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
      status = "active";
      // Item 0: the Guide, charged today. Item 1: the Academy first period,
      // already discounted, charged today. Item 2: the Academy subscription,
      // whose first recurring charge lands after that paid first period.
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(GUIDE_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "The Complete Math SAT PDF Guide");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[1][price_data][currency]", "usd");
      params.set("line_items[1][price_data][unit_amount]", String(up.extra));
      params.set("line_items[1][price_data][product_data][name]", "SAT Math Academy \u2014 first " + (up.plan === "monthly" ? "month" : "3 months") + " (Guide upsell)");
      params.set("line_items[1][quantity]", "1");
      params.set("line_items[2][price_data][currency]", "usd");
      params.set("line_items[2][price_data][unit_amount]", String(plan.amount));
      params.set("line_items[2][price_data][recurring][interval]", "month");
      params.set("line_items[2][price_data][recurring][interval_count]", String(plan.months));
      params.set("line_items[2][price_data][product_data][name]", "SAT Math Academy \u2014 " + plan.label);
      params.set("line_items[2][quantity]", "1");
      params.set("subscription_data[trial_period_days]", String(up.firstPeriodDays));
    } else {
      return { ok: false, error: "invalid_product", message: "Unknown product." };
    }
    if (!stripeConfigured()) {
      return {
        ok: false,
        error: "stripe_not_configured",
        message: "Card payments are being connected. Stripe is the payment processor and the owner is setting up the Stripe account and test keys. No card was charged and no payment was taken.",
      };
    }
    params.set("mode", mode);
    const embedded = args.ui_mode === "embedded";
    if (embedded) {
      // Embedded checkout (Dec 20, 2026 ruling): Stripe's form mounts on
      // our page; success_url carries the {CHECKOUT_SESSION_ID} return
      // target, sent to Stripe as return_url.
      params.set("ui_mode", "embedded");
      params.set("return_url", args.success_url);
    } else {
      params.set("success_url", args.success_url);
      params.set("cancel_url", args.cancel_url);
    }
    params.set("customer_email", args.email);
    params.set("metadata[product]", args.product);
    params.set("metadata[plan]", planKey || "");
    params.set("metadata[upsell]", args.upsell || "");
    params.set("metadata[scope]", scope);
    params.set("metadata[buyer_name]", args.name || "");
    params.set("metadata[address_street]", args.address_street || "");
    params.set("metadata[address_city]", args.address_city || "");
    params.set("metadata[address_state]", args.address_state || "");
    params.set("metadata[address_zip]", args.address_zip || "");
    let session: any;
    try {
      session = await stripeFetch("/checkout/sessions", params);
    } catch (e: any) {
      return { ok: false, error: "stripe_error", message: String(e && e.message ? e.message : e) };
    }
    await db.insert(orders).values({
      id: crypto.randomUUID(),
      createdAt: now.getTime(),
      buyerEmail: args.email,
      buyerName: args.name || null,
      addressStreet: args.address_street || null,
      addressCity: args.address_city || null,
      addressState: args.address_state || null,
      addressZip: args.address_zip || null,
      product: args.product,
      productLabel,
      plan: planKey,
      scope,
      amountCents,
      currency: "usd",
      status: "checkout_started",
      stripeSessionId: session.id,
      stripeSubscriptionId: null,
      stripeCustomerId: session.customer || null,
      trialEnd,
      nextRenewal,
      cancelledAt: null,
    });
    if (embedded) {
      return { ok: true, client_secret: session.client_secret, session_id: session.id, amount_today_cents: amountToday };
    }
    return { ok: true, url: session.url, session_id: session.id, amount_today_cents: amountToday };
  },
});
async function recordOrderFromSession(db: Db, session: any): Promise<any> {
  const meta = session.metadata || {};
  const product = meta.product || "academy";
  const planKey = meta.plan || null;
  const now = Date.now();
  let amountCents = 0;
  let scope = meta.scope || "";
  let productLabel = "";
  let trialEnd: number | null = null;
  let nextRenewal: number | null = null;
  let status = "paid";
  if (product === "academy" && planKey && ACADEMY_PLANS[planKey]) {
    const plan = ACADEMY_PLANS[planKey];
    amountCents = plan.amount;
    scope = "academy_full";
    productLabel = "SAT Math Academy \u2014 " + plan.label;
    // No free trial (owner ruling, Dec 20, 2026, ~12:55 PM EST): paid today,
    // renews one plan period from today.
    nextRenewal = addMonths(new Date(now), plan.months).getTime();
    status = "active";
  } else if (product === "guide" && !meta.upsell) {
    amountCents = GUIDE_AMOUNT;
    scope = "guide_only";
    productLabel = "The Complete Math SAT PDF Guide";
    status = "paid";
  } else if (product === "desmos" && !meta.upsell) {
    amountCents = DESMOS_AMOUNT;
    scope = "desmos_only";
    productLabel = "Desmos Course";
    status = "paid";
  } else if (product === "desmos" && meta.upsell && DESMOS_UPSELL[meta.upsell]) {
    const up = DESMOS_UPSELL[meta.upsell];
    const plan = ACADEMY_PLANS[up.plan];
    amountCents = up.total;
    scope = "desmos_plus_academy";
    productLabel = "Desmos Course + SAT Math Academy \u2014 " + plan.label;
    trialEnd = now + up.firstPeriodDays * 24 * 60 * 60 * 1000;
    nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
    status = "active";
  } else if (product === "guide" && meta.upsell && UPSELL[meta.upsell]) {
    const up = UPSELL[meta.upsell];
    const plan = ACADEMY_PLANS[up.plan];
    amountCents = up.total;
    scope = "guide_plus_academy";
    productLabel = "The Complete Math SAT PDF Guide + SAT Math Academy \u2014 " + plan.label;
    trialEnd = now + up.firstPeriodDays * 24 * 60 * 60 * 1000;
    nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
    status = "active";
  }
  let subscriptionId: string | null = null;
  if (typeof session.subscription === "string") subscriptionId = session.subscription;
  else if (session.subscription && session.subscription.id) subscriptionId = session.subscription.id;
  if (subscriptionId && stripeConfigured()) {
    try {
      const sub = await stripeFetch("/subscriptions/" + encodeURIComponent(subscriptionId), undefined, "GET");
      // sub.trial_end is only ever the Guide-upsell paid-first-period end
      // (a billing deferral for money already paid today), never a free
      // trial — no subscription this system creates has a free trial.
      if (sub.trial_end) trialEnd = sub.trial_end * 1000;
      if (sub.current_period_end) nextRenewal = sub.current_period_end * 1000;
      if (sub.status === "active") status = "active";
    } catch (e) {}
  }
  const buyerEmail = session.customer_email || (session.customer_details && session.customer_details.email) || "";
  const buyerName = meta.buyer_name || null;
  const addressStreet = meta.address_street || null;
  const addressCity = meta.address_city || null;
  const addressState = meta.address_state || null;
  const addressZip = meta.address_zip || null;
  const customerId = typeof session.customer === "string" ? session.customer : null;
  const existing = await db.select().from(orders).where(eq(orders.stripeSessionId, session.id)).limit(1);
  if (existing.length > 0) {
    const row = existing[0];
    await db.update(orders).set({ status, stripeSubscriptionId: subscriptionId, stripeCustomerId: customerId || row.stripeCustomerId, trialEnd, nextRenewal, buyerName: buyerName || row.buyerName, addressStreet: addressStreet || row.addressStreet, addressCity: addressCity || row.addressCity, addressState: addressState || row.addressState, addressZip: addressZip || row.addressZip }).where(eq(orders.id, row.id));
    const updated = await db.select().from(orders).where(eq(orders.id, row.id)).limit(1);
    return toPublicOrder(updated[0]);
  }
  const id = crypto.randomUUID();
  await db.insert(orders).values({
    id,
    createdAt: now,
    buyerEmail,
    buyerName,
    addressStreet,
    addressCity,
    addressState,
    addressZip,
    product,
    productLabel,
    plan: planKey,
    scope,
    amountCents,
    currency: "usd",
    status,
    stripeSessionId: session.id,
    stripeSubscriptionId: subscriptionId,
    stripeCustomerId: customerId,
    trialEnd,
    nextRenewal,
    cancelledAt: null,
  });
  const rows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
try { await queueReceiptEmail(db, rows[0]); } catch (e) { console.error("receipt email queue error", e) }
  return toPublicOrder(rows[0]);
}

export const getOrderBySession = defineAction({
  name: "getOrderBySession",
  description: "Receipt lookup: returns the order for a Stripe Checkout Session id. If the order is not recorded yet and Stripe is connected, it reads the session from Stripe and records it.",
  request: z.object({ session_id: z.string() }),
  handler: async (ctx: any, args: any) => {
    const db: Db = ctx.db();
    const rows = await db.select().from(orders).where(eq(orders.stripeSessionId, args.session_id)).limit(1);
    if (rows.length > 0 && rows[0].status !== "checkout_started") return { ok: true, order: toPublicOrder(rows[0]) };
    if (!stripeConfigured()) return { ok: false, error: "order_not_found", message: "We could not find that purchase yet." };
    try {
      const session = await stripeFetch("/checkout/sessions/" + encodeURIComponent(args.session_id), undefined, "GET");
      const order = await recordOrderFromSession(db, session);
      return { ok: true, order };
    } catch (e: any) {
      return { ok: false, error: "order_not_found", message: String(e && e.message ? e.message : e) };
    }
  },
});

export const getMyOrders = defineAction({
  name: "getMyOrders",
  description: "Lists the purchases for a buyer email, newest first, with status and next renewal date. Used by the receipt and the account Purchases & subscription panel.",
  request: z.object({ email: z.string().email() }),
  handler: async (ctx: any, args: any) => {
    const db: Db = ctx.db();
    const rows = await db.select().from(orders).where(eq(orders.buyerEmail, args.email)).orderBy(desc(orders.createdAt)).limit(20);
    return { ok: true, orders: rows.map(toPublicOrder) };
  },
});

export const cancelSubscription = defineAction({
  name: "cancelSubscription",
  description: "Cancels a subscription from inside the buyer's account. Cancellation takes effect at the end of the period already paid for, so access continues until then and only future renewals stop. If Stripe is not connected yet, the cancellation is recorded here.",
  request: z.object({ order_id: z.string(), email: z.string().email() }),
  handler: async (ctx: any, args: any) => {
    const db: Db = ctx.db();
    const rows = await db.select().from(orders).where(eq(orders.id, args.order_id)).limit(1);
    const row = rows[0];
    if (!row || row.buyerEmail !== args.email) return { ok: false, error: "order_not_found", message: "We could not find that purchase for that email." };
    if (row.status === "cancelled") return { ok: true, already: true, message: "This subscription is already cancelled. Your access continues until the end of the period you have already paid for." };
    const now = Date.now();
    if (row.stripeSubscriptionId && stripeConfigured()) {
      try {
        const params = new URLSearchParams();
        params.set("cancel_at_period_end", "true");
        await stripeFetch("/subscriptions/" + encodeURIComponent(row.stripeSubscriptionId), params, "POST");
      } catch (e: any) {
        return { ok: false, error: "stripe_error", message: String(e && e.message ? e.message : e) };
      }
    }
    await db.update(orders).set({ status: "cancelled", cancelledAt: now }).where(eq(orders.id, row.id));
    return { ok: true, message: "Cancelled. Your access continues until the end of the period you have already paid for." };
  },
});

export const getCheckoutOrders = defineAction({
  name: "getCheckoutOrders",
  description: "Owner-only list of all orders (buyer email, product, plan, purchase date, scope, paid-period end where applicable, next renewal) so the owner can set Academy access in the Academy Instructor view.",
  request: z.object({ owner_email: z.string().email() }),
  handler: async (ctx: any, args: any) => {
    if (args.owner_email !== OWNER_EMAIL) return { ok: false, error: "forbidden", message: "Owner only." };
    const db: Db = ctx.db();
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100);
    return { ok: true, orders: rows.map(toPublicOrder) };
  },
});

export const CheckoutActions = {
  getCheckoutConfig,
  createCheckoutSession,
  getOrderBySession,
  getMyOrders,
  cancelSubscription,
  getCheckoutOrders,
} satisfies ActionsModule;

// Stripe webhook: POST /api/stripe-webhook (raw body; signature verified
// with STRIPE_WEBHOOK_SECRET). Records completed Checkout Sessions and
// subscription changes. Returns 503 until both Stripe secrets are set.
export async function handleStripeWebhook(req: Request, db: Db): Promise<Response> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeConfigured() || !webhookSecret) return new Response("stripe_not_configured", { status: 503 });
  const signature = req.headers.get("stripe-signature") || "";
  const payload = await req.text();
  const parts: Record<string, string> = {};
  signature.split(",").forEach((p: string) => {
    const i = p.indexOf("=");
    if (i > 0) parts[p.slice(0, i)] = p.slice(i + 1);
  });
  if (!parts.t || !parts.v1) return new Response("invalid_signature", { status: 400 });
  const expected = createHmac("sha256", webhookSecret).update(parts.t + "." + payload).digest("hex");
  const a = Buffer.from(parts.v1, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return new Response("invalid_signature", { status: 400 });
  let event: any;
  try {
    event = JSON.parse(payload);
  } catch (e) {
    return new Response("invalid_payload", { status: 400 });
  }
  try {
    if (event.type === "checkout.session.completed") {
      await recordOrderFromSession(db, event.data.object);
    } else if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object;
      const rows = await db.select().from(orders).where(eq(orders.stripeSubscriptionId, sub.id)).limit(1);
      if (rows.length > 0) await db.update(orders).set({ status: "cancelled", cancelledAt: Date.now() }).where(eq(orders.id, rows[0].id));
    } else if (event.type === "customer.subscription.updated") {
      const sub = event.data.object;
      const rows = await db.select().from(orders).where(eq(orders.stripeSubscriptionId, sub.id)).limit(1);
      if (rows.length > 0) {
        const updates: any = {};
        if (sub.current_period_end) updates.nextRenewal = sub.current_period_end * 1000;
        // sub.trial_end is only the Guide-upsell paid-first-period end (a
        // billing deferral for money already paid), never a free trial.
        if (sub.trial_end) updates.trialEnd = sub.trial_end * 1000;
        if (sub.status === "active") updates.status = "active";
        if (Object.keys(updates).length > 0) await db.update(orders).set(updates).where(eq(orders.id, rows[0].id));
      }
    }
  } catch (e) {
    // A webhook must not fail loudly for a single event; the receipt lookup
    // re-reads the session from Stripe and records it on demand.
    console.error("stripe webhook handler error", e);
  }
  return new Response("ok", { status: 200 });
}
