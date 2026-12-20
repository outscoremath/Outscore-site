// checkout-actions.ts — Phase 3 checkout (Stripe Checkout, test-first) — 2026-12-17.
// New server module. It is merged into the /actions dispatch table from
// server.ts, the same way dashboard-actions.ts is. It does not edit or
// delete any earlier server module, and it defines its own drizzle mirror of
// the orders table (the physical table is created by
// migrations/0008_add_orders.sql). server.ts only syncs actions.ts and
// schema.ts, so this file survives a future Hatch artifact sync.
//
// Stripe is the processor (owner ruling, Dec 17, 2026). Checkout runs on
// Stripe Checkout (hosted): cards, PayPal, Apple Pay, Google Pay and Link are
// the payment methods enabled on the Stripe account — enable them in the
// Stripe Dashboard payment settings and verify PayPal eligibility there.
// This module calls the Stripe REST API directly (no Stripe SDK dependency),
// with the secret key from the STRIPE_SECRET_KEY Render environment variable
// (test key first; added through the secure flow, never in code or chat).
// Until the key exists, createCheckoutSession returns stripe_not_configured
// and nothing is charged. Subscriptions and the 3-day free trial run through
// Stripe Billing: mode=subscription with subscription_data.trial_period_days.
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
// is already discounted, so it is charged today as a one-time item and the
// Academy subscription starts after a 30-day (monthly) or 90-day (quarterly)
// trial window; the 3-day free trial applies to standalone Academy signups.
//
// The Academy is a separate system (own accounts, Instructor view). There is
// no API or webhook from this site into the Academy. Every purchase is
// recorded in the orders table (buyer email, product, plan, purchase date,
// scope, trial end, next renewal) for the owner to act on in the Academy
// Instructor view. Nothing here fakes an automatic Academy entitlement.
import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createHmac, timingSafeEqual } from "node:crypto";

export const OWNER_EMAIL = "outscoremath@gmail.com";
const TRIAL_DAYS = 3;
const STRIPE_API = "https://api.stripe.com/v1";

const ACADEMY_PLANS: Record<string, { amount: number; months: number; label: string }> = {
  monthly: { amount: 4900, months: 1, label: "Monthly" },
  quarterly: { amount: 11900, months: 3, label: "Every 3 months" },
  semiannual: { amount: 19900, months: 6, label: "Every 6 months" },
  // Annual plan hidden Dec 20, 2026 (owner ruling) — kept defined, not offered on any public surface; may return at ~1,000 members. Do not delete.
  annual: { amount: 19900, months: 12, label: "Every 12 months" },
};
const GUIDE_AMOUNT = 3700;
const DESMOS_AMOUNT = 1900;
const UPSELL: Record<string, { extra: number; total: number; trialDays: number; plan: string }> = {
  monthly: { extra: 1200, total: 4900, trialDays: 30, plan: "monthly" },
  quarterly: { extra: 8200, total: 11900, trialDays: 90, plan: "quarterly" },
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
  status: text("status").notNull().default("queued"),
  error: text("error"),
  createdAt: integer("created_at").notNull(),
  sentAt: integer("sent_at"),
});
const ASSESSMENT_URL = "https://outscoremath.com/#assessment";
async function queueReceiptEmail(db: Db, row: any): Promise<void> {
  const email = row && row.buyerEmail;
  if (!email) return;
  const amount = "$" + Math.round((row.amountCents || 0) / 100);
  const next = row.nextRenewal ? new Date(row.nextRenewal).toDateString() : "n/a";
  const first = row.status === "trialing" && row.trialEnd ? "Your 3-day free trial started today - $0 was charged. Your first charge of " + amount + " is on " + new Date(row.trialEnd).toDateString() + "." : "Amount paid today: " + amount + ".";
  const lines = ["Thank you for joining OutScore Math!", "", row.productLabel || "SAT Math Academy", first, "Next renewal: " + next + " - " + amount + ", renewing automatically until you cancel.", "How to cancel: sign in to your OutScore Math account and open \"Purchases & subscription\" to cancel. No call or email needed, and your access continues to the end of the paid period.", "", "Don't forget - if you haven't taken the free SAT Math Assessment yet, take it here: " + ASSESSMENT_URL, "Make sure you use the same email you used to sign up (" + email + ") - your assessment results attach to your Academy account by email, so the emails must match."];
  await db.insert(emailDeliveries).values({ kind: "receipt", recipient: email, subject: "Your OutScore Math receipt - " + (row.productLabel || "SAT Math Academy"), body: lines.join("\n"), attachSheet: 0, status: "queued", error: null, createdAt: Date.now(), sentAt: null });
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
  description: "Public checkout configuration: whether Stripe is connected, the trial length, the payment methods Stripe Checkout offers, and the settled prices. Never returns a secret.",
  request: z.object({}),
  handler: async () => ({
    ok: true,
    stripeConfigured: stripeConfigured(),
    trialDays: TRIAL_DAYS,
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
  description: "Creates a Stripe Checkout Session for the Academy (subscription with a 3-day free trial), the Guide ($37 one-time), the Desmos course ($19 one-time), or the Guide plus an Academy upsell. Prices come from the settled table in this file, never from the client.",
  request: z.object({
    product: z.enum(["academy", "guide", "desmos"]),
    plan: z.string().nullable().optional(),
    upsell: z.string().nullable().optional(),
    email: z.string().email(),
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
      amountToday = 0;
      trialEnd = now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000;
      nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
      status = "trialing";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(plan.amount));
      params.set("line_items[0][price_data][recurring][interval]", "month");
      params.set("line_items[0][price_data][recurring][interval_count]", String(plan.months));
      params.set("line_items[0][price_data][product_data][name]", "SAT Math Academy \u2014 " + plan.label);
      params.set("line_items[0][quantity]", "1");
      params.set("subscription_data[trial_period_days]", String(TRIAL_DAYS));
    } else if (args.product === "guide" && !args.upsell) {
      scope = "guide_only";
      productLabel = "The Complete SAT Math PDF Guide";
      amountCents = GUIDE_AMOUNT;
      amountToday = GUIDE_AMOUNT;
      status = "paid";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(GUIDE_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "The Complete SAT Math PDF Guide");
      params.set("line_items[0][quantity]", "1");
    } else if (args.product === "desmos") {
      scope = "desmos_only";
      productLabel = "Desmos Course";
      amountCents = DESMOS_AMOUNT;
      amountToday = DESMOS_AMOUNT;
      status = "paid";
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(DESMOS_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "Desmos Course");
      params.set("line_items[0][quantity]", "1");
    } else if (args.product === "guide" && args.upsell) {
      const up = UPSELL[args.upsell];
      if (!up) return { ok: false, error: "invalid_upsell", message: "Choose the monthly or quarterly Academy upsell." };
      const plan = ACADEMY_PLANS[up.plan];
      planKey = up.plan;
      mode = "subscription";
      scope = "guide_plus_academy";
      productLabel = "The Complete SAT Math PDF Guide + SAT Math Academy \u2014 " + plan.label;
      amountCents = up.total;
      amountToday = up.total;
      trialEnd = now.getTime() + up.trialDays * 24 * 60 * 60 * 1000;
      nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
      status = "active";
      // Item 0: the Guide, charged today. Item 1: the Academy first period,
      // already discounted, charged today. Item 2: the Academy subscription,
      // which starts after the first period (trial window) and then renews.
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(GUIDE_AMOUNT));
      params.set("line_items[0][price_data][product_data][name]", "The Complete SAT Math PDF Guide");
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
      params.set("subscription_data[trial_period_days]", String(up.trialDays));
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
    params.set("success_url", args.success_url);
    params.set("cancel_url", args.cancel_url);
    params.set("customer_email", args.email);
    params.set("metadata[product]", args.product);
    params.set("metadata[plan]", planKey || "");
    params.set("metadata[upsell]", args.upsell || "");
    params.set("metadata[scope]", scope);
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
    trialEnd = now + TRIAL_DAYS * 24 * 60 * 60 * 1000;
    nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
    status = "trialing";
  } else if (product === "guide" && !meta.upsell) {
    amountCents = GUIDE_AMOUNT;
    scope = "guide_only";
    productLabel = "The Complete SAT Math PDF Guide";
    status = "paid";
  } else if (product === "desmos") {
    amountCents = DESMOS_AMOUNT;
    scope = "desmos_only";
    productLabel = "Desmos Course";
    status = "paid";
  } else if (product === "guide" && meta.upsell && UPSELL[meta.upsell]) {
    const up = UPSELL[meta.upsell];
    const plan = ACADEMY_PLANS[up.plan];
    amountCents = up.total;
    scope = "guide_plus_academy";
    productLabel = "The Complete SAT Math PDF Guide + SAT Math Academy \u2014 " + plan.label;
    trialEnd = now + up.trialDays * 24 * 60 * 60 * 1000;
    nextRenewal = addMonths(new Date(trialEnd), plan.months).getTime();
    status = "active";
  }
  let subscriptionId: string | null = null;
  if (typeof session.subscription === "string") subscriptionId = session.subscription;
  else if (session.subscription && session.subscription.id) subscriptionId = session.subscription.id;
  if (subscriptionId && stripeConfigured()) {
    try {
      const sub = await stripeFetch("/subscriptions/" + encodeURIComponent(subscriptionId), undefined, "GET");
      if (sub.trial_end) trialEnd = sub.trial_end * 1000;
      if (sub.current_period_end) nextRenewal = sub.current_period_end * 1000;
      if (sub.status === "trialing") status = "trialing";
      else if (sub.status === "active" && status === "trialing") status = "active";
    } catch (e) {}
  }
  const buyerEmail = session.customer_email || (session.customer_details && session.customer_details.email) || "";
  const customerId = typeof session.customer === "string" ? session.customer : null;
  const existing = await db.select().from(orders).where(eq(orders.stripeSessionId, session.id)).limit(1);
  if (existing.length > 0) {
    const row = existing[0];
    await db.update(orders).set({ status, stripeSubscriptionId: subscriptionId, stripeCustomerId: customerId || row.stripeCustomerId, trialEnd, nextRenewal }).where(eq(orders.id, row.id));
    const updated = await db.select().from(orders).where(eq(orders.id, row.id)).limit(1);
    return toPublicOrder(updated[0]);
  }
  const id = crypto.randomUUID();
  await db.insert(orders).values({
    id,
    createdAt: now,
    buyerEmail,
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
  description: "Cancels a subscription from inside the buyer's account. During the 3-day free trial it cancels immediately so nothing is charged; after a paid period starts it cancels at the end of the period, so access continues until then. If Stripe is not connected yet, the cancellation is recorded here and nothing will be charged.",
  request: z.object({ order_id: z.string(), email: z.string().email() }),
  handler: async (ctx: any, args: any) => {
    const db: Db = ctx.db();
    const rows = await db.select().from(orders).where(eq(orders.id, args.order_id)).limit(1);
    const row = rows[0];
    if (!row || row.buyerEmail !== args.email) return { ok: false, error: "order_not_found", message: "We could not find that purchase for that email." };
    if (row.status === "cancelled") return { ok: true, already: true, message: "This subscription is already cancelled. Your access continues until the end of the period you have already paid for." };
    const now = Date.now();
    const inTrial = Boolean(row.trialEnd && row.trialEnd > now);
    if (row.stripeSubscriptionId && stripeConfigured()) {
      try {
        if (inTrial) {
          await stripeFetch("/subscriptions/" + encodeURIComponent(row.stripeSubscriptionId), undefined, "DELETE");
        } else {
          const params = new URLSearchParams();
          params.set("cancel_at_period_end", "true");
          await stripeFetch("/subscriptions/" + encodeURIComponent(row.stripeSubscriptionId), params, "POST");
        }
      } catch (e: any) {
        return { ok: false, error: "stripe_error", message: String(e && e.message ? e.message : e) };
      }
    }
    await db.update(orders).set({ status: "cancelled", cancelledAt: now }).where(eq(orders.id, row.id));
    return { ok: true, message: inTrial ? "Cancelled. You were still in the 3-day free trial, so you pay nothing." : "Cancelled. Your access continues until the end of the period you have already paid for." };
  },
});

export const getCheckoutOrders = defineAction({
  name: "getCheckoutOrders",
  description: "Owner-only list of all orders (buyer email, product, plan, purchase date, scope, trial end, next renewal) so the owner can set Academy access in the Academy Instructor view.",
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
        if (sub.trial_end) updates.trialEnd = sub.trial_end * 1000;
        if (sub.status === "trialing") updates.status = "trialing";
        if (sub.status === "active" && rows[0].status === "trialing") updates.status = "active";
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
