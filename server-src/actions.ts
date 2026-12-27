import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const okResponse = z.object({ ok: z.literal(true), id: z.number() });
const OWNER_EMAIL = "outscoremath@gmail.com";
/* The free sheet attached to site emails: the final Dec 2, 2026 concept
   summary (2 pages, 59 concepts), copied byte-for-byte into this artifact's
   server/assets from goals/faceless-math-teaching-channel/files/
   sat-concept-summary-final-dec2.pdf. Replaces the old Nov 18 formula sheet. */
const SHEET_PATH =
  "/home/hatch/workspace/ts-spaces/outscore-math-academy-website/server/assets/sat-concept-summary-final-dec2.pdf";

/* The paid full Guide PDF (Guide v8, Dec 22, 2026) attached ONLY to
   guide_delivery emails for Guide buyers. Server-side asset only — never
   placed in public/, never given a public URL. */
const GUIDE_PATH =
  "/home/hatch/workspace/ts-spaces/outscore-math-academy-website/server/assets/guide.pdf";

/* The academy circle logo embedded at the TOP of every customer-facing
   email as a true inline image (multipart/related, Content-ID below —
   never a remote hotlink, never a data URI). Copied byte-for-byte into
   this artifact's server/assets from
   goals/faceless-math-teaching-channel/files/logo/logo-ringstack-v8.png. */
const LOGO_PATH =
  "/home/hatch/workspace/ts-spaces/outscore-math-academy-website/server/assets/outscore-logo.png";
export const LOGO_CID = "outscore-logo";

/* Delivery kinds that go to customers and therefore carry the professional
   format (logo at top, academy signature at bottom). Owner notifications
   are internal and stay plain text, exactly as before. */
export const CUSTOMER_FACING_KINDS = new Set([
  "sheet",
  "guide",
  "guide_delivery",
  "waitlist_confirmation",
  "membership_waitlist",
  "school_waitlist",
  "assessment_results",
  "password_reset",
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Link convention for stored bodies: a link is written in the plain text
   as "Label: https://…" — the label is the sentence fragment right before
   the colon. The plain-text part keeps that form verbatim, so the URL
   survives as text; the HTML part turns it into a real anchor whose text
   is the label, and drops the ": URL" tail. */
function linkifyLine(escapedLine: string): string {
  return escapedLine.replace(
    /(^|[.?!] )([^.?!<>\n]{1,120}?): (https?:\/\/[^\s<]+)/g,
    '$1<a href="$3" style="color:#1B2A4A; text-decoration:underline;">$2</a>',
  );
}

/* Renders one paragraph of a stored body for the HTML part. A paragraph
   made up entirely of standalone "Label: URL" lines is a link block: the
   product doors (Academy / Guide / Desmos) become full-width navy buttons,
   while a bare homepage link stays a quiet centered text link. Any other
   paragraph renders as text with inline "Label: URL" fragments linkified;
   the signature block (first line starts with "—") gets a gold divider
   above it. Presentation only — the words never change. */
function renderEmailParagraph(p: string): string {
  const lines = p.split("\n");
  const standalone = lines.map((line) => line.match(/^(.{1,140}?): (https?:\/\/[^\s]+)$/));
  if (lines.length > 0 && standalone.every((m) => m !== null)) {
    return lines
      .map((_, i) => {
        const m = standalone[i]!;
        const label = escapeHtml(m[1]);
        const url = escapeHtml(m[2]);
        if (m[2] === "https://outscoremath.com" || m[2] === "https://outscoremath.com/") {
          return `<div style="text-align:center; margin:4px 0 2px 0;"><a href="${url}" style="color:#5b6b84; text-decoration:underline; font-size:13px;">${label}</a></div>`;
        }
        return `<div style="margin:0 0 10px 0;"><a href="${url}" style="display:block; background-color:#1B2A4A; color:#ffffff; text-decoration:none; text-align:center; padding:12px 16px; border-radius:6px; font-size:15px; font-weight:bold;">${label}</a></div>`;
      })
      .join("\n");
  }
  const inner = lines.map((line) => linkifyLine(escapeHtml(line))).join("<br />\n");
  if (p.startsWith("—")) {
    return `<div style="border-top:2px solid #D97706; margin:22px 0 0 0; padding:14px 0 0 0;"><p style="margin:0;">${inner}</p></div>`;
  }
  return `<p style="margin:0 0 14px 0;">${inner}</p>`;
}

/* Renders a stored plain-text body as the HTML part of the professional
   email format: a navy header band carrying the academy logo (inline, via
   its Content-ID) and the "OutScore Math Academy" wordmark, then the body
   paragraphs inside a bordered white card — the signature block is the
   body's final lines, so it lands at the bottom above a gold divider. The
   plain-text alternative part sent alongside carries the same body and
   signature verbatim. Table-based with inline styles only, max-width
   600px, so it renders the same on phone and desktop mail clients. */
export function buildEmailHtml(body: string): string {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .map(renderEmailParagraph)
    .join("\n");
  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    "</head>",
    '<body style="margin:0; padding:0; background-color:#f6f7fa;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f7fa;">',
    '<tr><td align="center" style="padding:24px 12px;">',
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%; max-width:600px; background-color:#ffffff; border:1px solid #d9dee7;">',
    '<tr><td style="background-color:#1B2A4A; padding:22px 24px 20px 24px; text-align:center;">',
    `<img src="cid:${LOGO_CID}" alt="OutScore Math Academy" width="84" height="84" style="display:block; margin:0 auto 10px auto;" />`,
    '<div style="font-family:Arial, Helvetica, sans-serif; font-size:20px; font-weight:bold; color:#ffffff; letter-spacing:0.4px;">OutScore Math Academy</div>',
    "</td></tr>",
    '<tr><td style="padding:26px 28px 28px 28px; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:1.55; color:#101828;">',
    paragraphs,
    "</td></tr>",
    "</table>",
    "</td></tr>",
    "</table>",
    "</body>",
    "</html>",
  ].join("\n");
}

/* The 59 concepts of the SAT math section — the guide's own names and
   numbering, in guide order. OutScore Math Academy distilled the whole SAT
   math section into these 59 concepts; the 22-question assessment is built
   on them, and the results analysis names concepts from this list. */
const CONCEPT_NAMES: Record<number, string> = {
  1: "Solving Linear Equations (One Variable)",
  2: "Slope-intercept form: y = mx + b",
  3: "Slope of a Line: Rise over Run",
  4: "Intercepts and standard form: Ax + By = C",
  5: "Parallel and perpendicular lines",
  6: "Systems of equations: one solution",
  7: "Linear Systems: No Solution or Infinite Solutions",
  8: "Linear Inequalities",
  9: "Linear Inequalities in Two Variables",
  10: "Translating Word Problems into Math",
  11: "Quadratics (Forms Overview)",
  12: "Quadratics (Converting Standard Form into Factored Form)",
  13: "Factoring Patterns",
  14: "Quadratics (Solving for x and the Discriminant)",
  15: "Quadratics (Converting Standard Form into Vertex Form)",
  16: "Exponent rules",
  17: "Radical Rules",
  18: "Exponential growth and decay",
  19: "Solving Exponential Equations",
  20: "Polynomial operations: add, subtract, multiply",
  21: "Rational Expressions (Fractions with Polynomials)",
  22: "Rational equations: clear the denominators, then check",
  23: "Absolute value equations: two cases, one distance",
  24: "The function trap: f(x + 1) ≠ f(x) + 1",
  25: "Function transformations: shifts, stretches, flips",
  26: "Function composition: one machine feeds the next",
  27: "Domain and range: what can go in, what can come out",
  28: "Polynomial functions: factors tell you the graph",
  29: "Linear-quadratic systems: where a line meets a curve",
  30: "Extraneous solutions: squaring can create fakes",
  31: "Percent change",
  32: "Ratios, rates, and unit conversion",
  33: "Mean, median, mode — and what outliers do",
  34: "Range, IQR, and the shape of a distribution",
  35: "Standard deviation: how spread out is the data?",
  36: "Scatterplots and the line of best fit",
  37: "Correlation: direction and strength",
  38: "Linear vs. exponential: the table test",
  39: "Two-way tables: read the rows and columns",
  40: "Probability and “given that”",
  41: "Compound probability: AND means multiply, OR means add",
  42: "Margin of error: how sure is the survey?",
  43: "Studies and experiments: correlation is NOT causation",
  44: "Angle relationships: complementary, supplementary, vertical",
  45: "Similar and congruent triangles: same shape, scaled",
  46: "Area and circumference",
  47: "Arc length and sector area: take a fraction of the circle",
  48: "Volume: area of the base × height",
  49: "The Pythagorean theorem and triples",
  50: "Special right triangles: memorize the ratios",
  51: "Trig ratios and the cofunction rule",
  52: "Solving right triangles: use trig to find a missing side or angle",
  53: "Radians and the unit circle: angles measured in radius-lengths",
  54: "Circle equations: the center is hiding in plain sight",
  55: "Circle theorems: tangents and inscribed angles",
  56: "Distance and midpoint in the coordinate plane",
  57: "Sum and Product of the Roots",
  58: "The Remainder Theorem",
  59: "Pyramid Volume: one-third of the box",
};

/* Score bands for the 20-question assessment — the instrument files'
   plain-language readiness bands, rescaled to 20 questions. Never a
   predicted SAT score. */
/* Score presentation (owner ruling, Dec 27, 2026 — audit Q6): results are
   presented ONLY as a score out of 800 with a predicted range — never as
   the raw "X out of 22" count. The stored/submitted score stays the raw
   count of correct answers (0–22); the estimate below is presentation
   only and does not change any scoring. Linear estimate across the SAT
   Math 200–800 scale, rounded to the nearest 10; the predicted range is
   the estimate ±40, clamped to the scale. */
function scaledEstimate(raw: number): number {
  return Math.min(800, Math.max(200, Math.round((200 + (raw / 22) * 600) / 10) * 10));
}
function predictedRange(raw: number): [number, number] {
  const s = scaledEstimate(raw);
  return [Math.max(200, s - 40), Math.min(800, s + 40)];
}

function band(score: number): string {
  if (score >= 17) return "The foundations are solid.";
  if (score >= 13) return "Close — with named gaps.";
  if (score >= 8) return "Real gaps in the core concepts.";
  return "Start with the foundations.";
}
function bandDetail(score: number): string {
  if (score >= 17)
    return "These questions were built at the hard end — if the traps mostly didn't catch them, what's left is polish, speed, and the harder concepts further down the list of 59.";
  if (score >= 13)
    return "A small number of specific concepts are costing questions. They're listed below, and every one is fixable.";
  if (score >= 8)
    return "The misses aren't random — they cluster in the concepts the test asks about most. That's actually good news: the fix list is short and ordered.";
  return "The test's basic moves aren't automatic yet, so harder questions never get a fair chance. We start at the start — that's what the order of the 59 concepts is for.";
}

type FixEntry = { concept: number; kind: "focus" | "check"; diagnosis: string };

type DeliveryDraft = {
  kind: string;
  recipient: string;
  subject: string;
  body: string;
  attachSheet: number;
};

const DISPATCH_STEPS = [
  "For each delivery ID, in order:",
  "1. Call the artifact action getEmailDelivery with that id (artifact.invoke_action, slug \"outscore-math-academy-website\") to fetch the recipient, subject, body, htmlBody, and attachSheet and attachGuide flags.",
  "2. Work out the sender BEFORE sending anything. These emails must go out as the brand — OutScore Math Academy, outscoremath@gmail.com — never from a personal account. Run the Gmail connector's `accounts` command. If one of the connected accounts is outscoremath@gmail.com, send with that account (--account <its account_id>). Otherwise, try sending with --from outscoremath@gmail.com (a verified send-as alias on the connected account also satisfies the brand requirement). If neither is available — no brand account connected and the send-as alias is not accepted — do NOT send from the personal account: call markEmailDeliveryFailed for that id with the error \"brand sender unavailable: outscoremath@gmail.com is not a connected Gmail account and not a verified send-as alias\" and move on to the next ID.",
  "3. If htmlBody is present (every customer-facing email), send the professional HTML format as ONE raw MIME message — do not use the plain +send body route for these. (a) Write a complete RFC 822 message to a temp .eml file with headers To (the recipient), Subject (exactly the stored subject — do not change it), From (the brand identity from step 2), and MIME-Version: 1.0. (b) Structure: when attachSheet is 0 and attachGuide is 0 the message body is a single multipart/related part; when either flag is 1, wrap everything in multipart/mixed whose first part is that multipart/related content and whose last part is the PDF attachment (base64, Content-Type: application/pdf): for attachSheet, filename sat-concept-summary-final-dec2.pdf taken from this file: " + SHEET_PATH + " (the free 59-concepts sheet PDF); for attachGuide, filename \"The Complete Math SAT Concepts & Formulas Guide.pdf\" taken from this file: " + GUIDE_PATH + " (the paid full Guide PDF, Guide v8 — attach it ONLY when attachGuide is 1, and never send it on any other delivery). (c) The multipart/related part holds, in order: first a multipart/alternative part, then the logo image part. The multipart/alternative holds a text/plain part (Content-Type: text/plain; charset=UTF-8) whose content is exactly the stored body — same text, same academy signature — followed by a text/html part (Content-Type: text/html; charset=UTF-8) whose content is exactly the htmlBody; the HTML references the logo as cid:" + LOGO_CID + ". The logo image part is the PNG bytes of " + LOGO_PATH + ", base64-encoded, with headers Content-Type: image/png, Content-Transfer-Encoding: base64, Content-ID: <" + LOGO_CID + ">, and Content-Disposition: inline; filename=\"outscore-logo.png\". The logo must travel as this inline Content-ID part — never as a remote URL and never as a data URI. (d) If the logo file " + LOGO_PATH + " is missing, send nothing for that id: call markEmailDeliveryFailed with the error \"logo file missing\" and move on. If attachSheet is 1 and the sheet file is missing, likewise send nothing and call markEmailDeliveryFailed with the error \"sheet file missing\". If attachGuide is 1 and the guide file is missing, likewise send nothing and call markEmailDeliveryFailed with the error \"guide file missing\". (e) Send the .eml file with the Gmail connector's raw send: users messages send --params '{\"userId\":\"me\"}' --upload <the .eml file>, using the brand account from step 2 (pass --account <its account_id> when the brand account itself is connected).",
  "4. If htmlBody is absent (internal owner notifications), send exactly the stored subject and body — do not rewrite, shorten, or add anything — to the recipient using the Gmail connector (+send), from the brand identity established in step 2. Owner notifications never carry the sheet attachment.",
  "5. After a successful send, call the artifact action markEmailDeliverySent with that id. If the send fails for any reason, call markEmailDeliveryFailed with the id and the error message instead, then move on to the next ID.",
  "Send nothing else to anyone. When every ID has an outcome recorded, finish with a one-line summary of what was sent and what failed.",
];

/**
 * Stores the emails a signup promised, then hands actual sending to a
 * background agent task: server actions have no mail channel of their own,
 * so the task sends through the owner's connected Gmail and reports each
 * outcome back through markEmailDeliverySent / markEmailDeliveryFailed.
 * A failed spawn never fails the signup — the rows stay queued and
 * retryQueuedEmails can dispatch them later.
 */
async function queueAndDispatch(ctx: Ctx, drafts: DeliveryDraft[]): Promise<void> {
  if (drafts.length === 0) return;
  const db = ctx.db<typeof schema>();
  const ids: number[] = [];
  for (const d of drafts) {
    const rows = await db
      .insert(schema.emailDeliveries)
      .values(d)
      .returning({ id: schema.emailDeliveries.id });
    const row = rows[0];
    if (row) ids.push(row.id);
  }
  if (ids.length === 0) return;
  try {
    await ctx.agent.spawnTask(
      [
        "Dispatch queued transactional email for the OutScore Math Academy website (artifact slug: outscore-math-academy-website).",
        `Delivery IDs to send, in order: ${ids.join(", ")}.`,
        ...DISPATCH_STEPS,
      ].join("\n"),
      { expectsAction: "markEmailDeliverySent" },
    );
  } catch {
    // Rows remain queued; retryQueuedEmails can dispatch them later.
  }
}

function waitlistDrafts(name: string, email: string, phone: string, testDate?: string): DeliveryDraft[] {
  const first = name.split(" ")[0] || name;
  return [
    {
      kind: "waitlist_confirmation",
      recipient: email,
      subject: "You're on the OutScore Math Academy workshop waitlist",
      attachSheet: 1,
      body: [
        `Hi ${first},`,
        "",
        "You're on the waitlist for the next OutScore Math Academy SAT workshop — the first workshop runs 12 weeks to the May 1, 2027 SAT.",
        "",
        "What happens next:",
        "• The waitlist hears first, by email, the moment enrollment opens. Joining the waitlist is free — no payment and no card, just your name and email.",
        "• Every student can start with the free SAT assessment on the site — 22 questions built on the 59 concepts of the Math SAT section — to get their own full comprehensive concept analysis. Workshops then teach all 59 concepts, in order, to the whole group.",
        "",
        "Your free two-page concept summary is attached. Print it and keep it beside your teen's practice tests.",
        "",
        "Questions any time: just reply to this email, or write to outscoremath@gmail.com.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New workshop waitlist signup — ${name}`,
      attachSheet: 0,
      body: [
        "A new signup just joined the workshop waitlist on the website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Student's test date: ${testDate?.trim() ? testDate.trim() : "(not given)"}`,
        "",
        "Their confirmation email (with the free concepts sheet attached) was queued in the same batch.",
      ].join("\n"),
    },
  ];
}

function sheetDraft(name: string, email: string): DeliveryDraft {
  const first = name.split(" ")[0] || name;
  return {
    kind: "sheet",
    recipient: email,
    subject: "Your free two-page concept summary",
    attachSheet: 1,
    body: [
      `Hi ${first},`,
      "",
      "Your free two-page concept summary is attached — two printable pages. Print it and practice beside it.",
      "",
      "It's the map of the whole test. Want to know exactly which of the 59 concepts your teen is missing? Take the free assessment here: https://outscoremath.com/?assess=1 — 22 questions, taken at your teen's own pace, with a full comprehensive concept analysis emailed at the end.",
      "",
      "Join the Academy here: https://outscore-academy.onrender.com",
      "Get the full printable Guide here: https://outscoremath.com/guide",
      "Our full Desmos course from A to Z — the only course you'll need to understand Desmos: https://outscoremath.com/desmos-course",
      "Visit our homepage here: https://outscoremath.com",
      "",
      "— The OutScore Math Academy Team",
      "OutScore Math Academy",
    ].join("\n"),
  };
}

function membershipDrafts(name: string, email: string, phone: string, testDate?: string): DeliveryDraft[] {
  const first = name.split(" ")[0] || name;
  return [
    {
      kind: "membership_waitlist",
      recipient: email,
      subject: "You're on the SAT Math Academy membership waitlist",
      attachSheet: 1,
      body: [
        `Hi ${first},`,
        "",
        "You're on the waitlist for SAT Math Academy — with four plan lengths to choose from when enrollment opens: $49/month as a subscription that renews monthly until you cancel, or prepay one-time (no subscription): 3 months for $99, 6 months for $199, or 1 year for $299. Every plan includes long-form video lectures and lessons that explain each Math SAT concept fully, one concept at a time, in depth — not quick tricks; a growing practice bank — questions written for the SAT across all 59 concepts, starting at 112 with new questions added every month, every one with a full step-by-step solution, not just an answer key; the complete comprehensive guide, covering every concept in depth with worked examples (not the free two-page summary — it goes into full detail on each concept); and unlimited email help — private email help for questions about any concept.",
        "",
        "What happens next:",
        "• The membership waitlist hears first, by email, the moment membership enrollment opens. Joining the waitlist is free — no payment and no card, just your name and email.",
        "• Meanwhile, everything on the site is free: start with the free SAT assessment — 22 questions built on the 59 concepts of the Math SAT section — for a full comprehensive concept analysis of exactly which concepts to focus on.",
        "",
        "Your free two-page concept summary is attached.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New SAT Math Academy membership waitlist signup — ${name}`,
      attachSheet: 0,
      body: [
        "A new signup just joined the SAT Math Academy membership waitlist on the website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Student's test date: ${testDate?.trim() ? testDate.trim() : "(not given)"}`,
        "",
        "Their confirmation email (with the free concepts sheet attached) was queued in the same batch.",
      ].join("\n"),
    },
  ];
}

function schoolDrafts(name: string, email: string, phone: string, testDate?: string): DeliveryDraft[] {
  const first = name.split(" ")[0] || name;
  return [
    {
      kind: "school_waitlist",
      recipient: email,
      subject: "You're on the SAT Math Academy waitlist",
      attachSheet: 1,
      body: [
        `Hi ${first},`,
        "",
        "You're on the waitlist for the SAT Math Academy — the Academy, where the SAT question bank, the lecture library by concept, and the workshop recordings all live behind one login, organized by concept.",
        "",
        "What happens next:",
        "• The SAT Math Academy waitlist hears first, by email, the moment the Academy opens. Joining the waitlist is free — no payment and no card, just your name and email.",
        "• Meanwhile, everything on the site is free: start with the free SAT assessment — 22 questions built on the 59 concepts of the Math SAT section — for a full comprehensive concept analysis of exactly which concepts to focus on.",
        "",
        "Your free two-page concept summary is attached.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New SAT Math Academy waitlist signup — ${name}`,
      attachSheet: 0,
      body: [
        "A new signup just joined the SAT Math Academy waitlist on the website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Student's test date: ${testDate?.trim() ? testDate.trim() : "(not given)"}`,
        "",
        "Their confirmation email (with the free concepts sheet attached) was queued in the same batch.",
      ].join("\n"),
    },
  ];
}

function guideDraft(name: string, email: string): DeliveryDraft {
  const first = name.split(" ")[0] || name;
  return {
    kind: "guide",
    recipient: email,
    subject: "You're on the OutScore Math Academy list — free sheet inside",
    attachSheet: 1,
    body: [
      `Hi ${first},`,
      "",
      "You're on the OutScore Math Academy list — you'll hear from us by email as new study materials and workshop enrollment open.",
      "",
      "Your free two-page concept summary is attached in the meantime. And the free SAT assessment on the OutScore Math Academy site names exactly which concepts your teen is missing — 22 questions, self-paced, with a full comprehensive concept analysis at the end.",
      "",
      "— The OutScore Math Academy Team",
      "OutScore Math Academy",
    ].join("\n"),
  };
}

/* A retake progress comparison (owner ruling, Dec 11, 2026): built only
   for PAID students — an account whose access has been upgraded past
   "Free account" by a workshop or Academy purchase. Free assessment
   takers never receive it. Checkout is not open yet, so the gate simply
   never opens until paying customers exist. */
type ProgressComparison = {
  prevScore: number;
  fixed: number[]; // concepts flagged last time, solid this time
  stillOpen: number[]; // concepts flagged both times
};

function conceptList(nums: number[]): string {
  return nums.map((n) => `Concept ${n} — ${CONCEPT_NAMES[n] ?? "?"}`).join("; ");
}

function comparisonLines(score: number, comparison: ProgressComparison): string[] {
  const delta = scaledEstimate(score) - scaledEstimate(comparison.prevScore);
  const deltaText =
    delta > 0
      ? `up ${delta} points from last time`
      : delta < 0
        ? `down ${-delta} points from last time`
        : "the same estimated score as last time";
  return [
    "Your progress report — this time vs. last time:",
    `Last time: an estimated ${scaledEstimate(comparison.prevScore)} out of 800. This time: an estimated ${scaledEstimate(score)} out of 800 — ${deltaText}.`,
    comparison.fixed.length > 0
      ? `Concepts fixed since last time: ${conceptList(comparison.fixed)}.`
      : "Concepts fixed since last time: none of the concepts flagged last time came back solid yet — they are still on the fix list below, in the order to work them.",
    comparison.stillOpen.length > 0
      ? `Still open: ${conceptList(comparison.stillOpen)}.`
      : "Still open: none — every concept flagged last time came back solid this time.",
    "",
  ];
}

/* OUR recommendation in every results email (owner ruling, Dec 11,
   2026), based on the score and the time until the student's SAT test
   date. The first recommendation is always a workshop; a test about a
   year away points to the One Year package; a test in about 2–3 months
   (too soon to enroll in a full 12-week workshop before it) points to
   the SAT Math Academy. */
function recommendationLines(first: string, score: number, testDate?: string): string[] {
  const parsed = testDate ? new Date(testDate) : null;
  const days =
    parsed && !Number.isNaN(parsed.getTime())
      ? Math.round((parsed.getTime() - Date.now()) / 86_400_000)
      : null;
  if (days !== null && days >= 300) {
    return [
      "Our recommendation: the One Year of Live Workshops.",
      `With the SAT about a year away (${testDate}), there is time to build every concept properly. The One Year package covers every workshop we run in those 12 months — ${first} can join each one, even repeat one — and it includes the SAT Math Academy and the full guide.${
        score < 13
          ? ` Starting from an estimated ${scaledEstimate(score)} out of 800, that runway is exactly what turns the named gaps above into mastered concepts.`
          : ""
      }`,
      "",
    ];
  }
  if (days !== null && days <= 100) {
    return [
      "Our recommendation: the SAT Math Academy.",
      `With the SAT on ${testDate}, there is not time to enroll in a full 12-week workshop before the test. The Academy is built for exactly this: long-form video lectures for the concepts on the fix list above, and practice questions for exactly those concepts — every one with a full step-by-step solution — filtered to just the fix list, starting today.`,
      "",
    ];
  }
  if (days !== null) {
    return [
      "Our recommendation: the 12 Weeks of Live Workshops built for your test date.",
      `A workshop comes first: 12 weeks of live teaching covering all 59 concepts, ending right before the ${testDate} SAT — timed so the teaching lands while there is still room to act on the fix list above.`,
      "",
    ];
  }
  return [
    "Our recommendation: start with a live workshop.",
    "A workshop comes first — 12 weeks of live teaching covering all 59 concepts. Tell us the test date (just reply to this email) and we will point you to the workshop built for it; if the test is about a year away, the One Year package covers every workshop in those 12 months.",
    "",
  ];
}

/* ONE full comprehensive concept analysis: score + band, the concepts to
   focus on in fix order (each with the diagnosis its wrong answer exposed),
   the concepts that came back solid, and the attached two-page summary of
   all 59 concepts. Wording follows the instrument files' scoring map. */
function assessmentDrafts(
  name: string,
  email: string,
  score: number,
  fixList: FixEntry[],
  missedConcepts: number[],
  extras?: { phone?: string; testDate?: string; comparison?: ProgressComparison | null },
): DeliveryDraft[] {
  const first = name.split(" ")[0] || name;
  const flagged = new Set(missedConcepts);
  const solid = Object.keys(CONCEPT_NAMES)
    .map(Number)
    .filter((n) => !flagged.has(n));
  const focusLines =
    fixList.length === 0
      ? ["None — none of the traps caught you. What's left is polish, speed, and going deeper on the concepts further down the list."]
      : fixList.map((e, i) => {
          const cname = CONCEPT_NAMES[e.concept] ?? `Concept ${e.concept}`;
          const marker = e.kind === "check" ? " (same question — check this one too)" : "";
          return `${i + 1}. Concept ${e.concept} — ${cname}${marker}\n   ${e.diagnosis}`;
        });
  const solidLines =
    solid.length === 0
      ? "None of the 59 came back fully solid this time — that's what the fix list above is for, and it is ordered so the highest-value concepts come first."
      : solid.map((n) => `• Concept ${n} — ${CONCEPT_NAMES[n]}`).join("\n");
  return [
    {
      kind: "assessment_results",
      recipient: email,
      subject: "Your OutScore Math Academy SAT assessment — full concept analysis",
      attachSheet: 1,
      body: [
        `Hi ${first},`,
        "",
        `Your free SAT assessment result: an estimated ${scaledEstimate(score)} out of 800 — predicted range ${predictedRange(score)[0]}–${predictedRange(score)[1]} — “${band(score)}”`,
        bandDetail(score),
        "",
        ...(extras?.comparison ? comparisonLines(score, extras.comparison) : []),
        "This is your full comprehensive concept analysis — one complete analysis covering all 59 concepts: which concepts are solid, and exactly which concepts to focus on, in the order to fix them. The estimated score and range above come from how these hard questions went; the analysis names the exact concepts and topics costing points, in order, so study time goes only to what's actually needed — no wasted time.",
        "",
        "Concepts to focus on — in fix order:",
        ...focusLines,
        "",
        "Concepts that came back solid:",
        solidLines,
        "",
        "This check names the concepts it can prove something about — all 59 of them. A few rest on a single step inside one question rather than a trap of their own; on your list those are marked “check this one too.”",
        "",
        "This was 22 questions — the hard versions. It doesn't measure everything — it finds the leaks that cost the most, first.",
        "",
        ...recommendationLines(first, score, extras?.testDate),
        "Also attached: your free two-page concept summary, like a cheat sheet to study beside. Work your fix list one concept at a time, in order, and follow along with the free daily concept videos. When workshop enrollment opens, the waitlist on the site hears first.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New assessment completed — ${name} scored an estimated ${scaledEstimate(score)}/800`,
      attachSheet: 0,
      body: [
        "A new free SAT assessment was just completed on the website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${extras?.phone?.trim() ? extras.phone.trim() : "(not given)"}`,
        `Student's test date: ${extras?.testDate?.trim() ? extras.testDate.trim() : "(not given)"}`,
        `Estimated score: ${scaledEstimate(score)} out of 800 (predicted range ${predictedRange(score)[0]}–${predictedRange(score)[1]}); raw: ${score} of 22 correct`,
        `Concepts to focus on: ${fixList.length === 0 ? "none" : fixList.map((e) => `${e.concept} (${CONCEPT_NAMES[e.concept] ?? "?"})${e.kind === "check" ? " [check]" : ""}`).join("; ")}`,
        "",
        "Their full comprehensive concept analysis email (with the free concepts sheet attached) was queued in the same batch.",
      ].join("\n"),
    },
  ];
}

/* ---- Free accounts + saved carts (owner directive, Dec 11, 2026) ----
   Passwords are never stored or returned: only a salted SHA-256 hash
   ("salt$hexdigest") is kept, and login re-hashes the attempt with the
   stored salt and compares. A free account's access is "Free account" —
   it unlocks no paid content; paying (when selling opens) upgrades the
   access on this same account. */
function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${saltHex}:${password}`),
  );
  return toHex(new Uint8Array(digest));
}

async function makePasswordHash(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const saltHex = toHex(salt);
  return `${saltHex}$${await hashPassword(password, saltHex)}`;
}

async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const [saltHex, expected] = stored.split("$");
  if (!saltHex || !expected) return false;
  return (await hashPassword(password, saltHex)) === expected;
}

/* ---- ONE-ACCOUNT BRIDGE (Dec 21, 2026 — owner ruling: one account,
   one password across outscoremath.com and the Academy; the person icon
   here and in the Academy is the same account). The two services keep
   separate databases, so they keep each other in step over the same
   POST /actions contract both already speak: the Academy exposes
   bridgeVerifyCredentials / bridgeProvisionAccount / bridgeSyncPassword
   and so does this site (below), each gated by the shared
   ACCOUNT_BRIDGE_SECRET (set on BOTH services; compared as SHA-256
   digests). Passwords cross only inside these HTTPS server-to-server
   calls at the moment of sign-in / sign-up / reset, and each side
   stores only its own salted hash; neither passwords nor the secret
   are ever logged. When the secret isn't configured or the Academy is
   unreachable, every bridge call quietly no-ops and local auth behaves
   exactly as before — nobody is locked out by the bridge being down. */
const BRIDGE_SECRET = process.env.ACCOUNT_BRIDGE_SECRET ?? "";
const BRIDGE_PEER_URL = (process.env.ACCOUNT_BRIDGE_PEER_URL ?? "https://outscore-academy.onrender.com").replace(/\/+$/, "");
const BRIDGE_TIMEOUT_MS = 5000;

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return toHex(new Uint8Array(digest));
}

function bridgeConfigured(): boolean {
  return BRIDGE_SECRET.length >= 16;
}

async function bridgeSecretMatches(candidate: string): Promise<boolean> {
  if (!bridgeConfigured() || !candidate) return false;
  const a = await sha256Hex(candidate);
  const b = await sha256Hex(BRIDGE_SECRET);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

type BridgeReply = { ok: boolean; name: string | null; created: boolean };

async function callAcademyBridge(
  action: "bridgeVerifyCredentials" | "bridgeProvisionAccount" | "bridgeSyncPassword",
  args: { email: string; password: string; name?: string },
): Promise<BridgeReply | null> {
  if (!bridgeConfigured()) return null;
  try {
    const res = await fetch(`${BRIDGE_PEER_URL}/actions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args: { secret: BRIDGE_SECRET, ...args } }),
      signal: AbortSignal.timeout(BRIDGE_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: BridgeReply };
    return body.data ?? null;
  } catch {
    return null;
  }
}

// Fire-and-forget syncs: never awaited by the caller, never throw; a
// down Academy changes nothing locally (the sign-in fallback heals any
// missed sync the next time the person signs in anywhere).
function bridgeProvisionToAcademy(email: string, password: string, name: string): void {
  void callAcademyBridge("bridgeProvisionAccount", { email, password, name });
}
function bridgeSyncPasswordToAcademy(email: string, password: string, name: string): void {
  void callAcademyBridge("bridgeSyncPassword", { email, password, name });
}

/* Forgot-password challenge limits (Dec 21, 2026) — identical to the
   Academy's, so the reset feels the same on both sides of the bridge:
   a code is good for 10 minutes and burns after 5 wrong guesses. */
const RESET_TTL_MS = 10 * 60 * 1000;
const RESET_MAX_ATTEMPTS = 5;

const accountShape = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  access: z.string(),
  createdAt: z.string(),
});
const authResponse = z.object({
  ok: z.boolean(),
  error: z.string().nullable(),
  account: accountShape.nullable(),
});
type AccountRow = typeof schema.accounts.$inferSelect;
function publicAccount(row: AccountRow): z.infer<typeof accountShape> {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    access: row.access,
    createdAt: row.createdAt.toISOString(),
  };
}

const cartItemShape = z.object({
  id: z.number(),
  packageKey: z.string(),
  packageTitle: z.string(),
  priceLabel: z.string(),
  addedAt: z.string(),
});
const cartResponse = z.object({ items: z.array(cartItemShape) });
type CartResponse = z.infer<typeof cartResponse>;
async function loadCart(ctx: Ctx, accountId: number): Promise<CartResponse> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.carts);
  const items = rows
    .filter((r) => r.accountId === accountId)
    .sort((a, b) => a.id - b.id)
    .map((r) => ({
      id: r.id,
      packageKey: r.packageKey,
      packageTitle: r.packageTitle,
      priceLabel: r.priceLabel,
      addedAt: r.createdAt.toISOString(),
    }));
  return { items };
}

const progressResponse = z.object({
  found: z.boolean(),
  name: z.string().nullable(),
  phone: z.string().nullable(),
  testDate: z.string().nullable(),
  answers: z.array(z.union([z.number(), z.null()])).nullable(),
  current: z.number().nullable(),
});

export const Actions = {
  submitLead: defineAction({
    description: "Stores an email capture: free sheet request, class waitlist signup, or guide interest.",
    request: z.object({
      kind: z.enum(["sheet", "waitlist", "guide", "membership", "school","join"]),
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().min(1).max(40),
      testDate: z.string().trim().max(40).optional(),
      source: z.string().trim().max(60).optional(),
       grade:z.string().trim().max(20).optional(), targetScore: z.number().int().min(0).max(800).optional(),
      addressStreet: z.string().trim().max(200).optional(), addressCity: z.string().trim().max(100).optional(),
      addressState: z.string().trim().max(100).optional(), addressZip: z.string().trim().max(20).optional(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.leads)
        .values({
          kind: args.kind,
          name: args.name,
          email: args.email,
          phone: args.phone,
          testDate: args.testDate ?? null,
          source: args.source ?? null,
           grade:args.grade ?? null, targetScore: args.targetScore ?? 800, // Dec 23, 2026 (owner standing rule): an unset target score is saved as 800 — every target picker defaults to 800.
          addressStreet: args.addressStreet ?? null, addressCity: args.addressCity ?? null,
          addressState: args.addressState ?? null, addressZip: args.addressZip ?? null,
        })
        .returning({ id: schema.leads.id });
      const row = result[0];
      if (!row) throw new Error("submitLead: insert returned no rows");
      const drafts =
        args.kind === "waitlist"
          ? waitlistDrafts(args.name, args.email, args.phone, args.testDate)
          : args.kind === "membership"
            ? membershipDrafts(args.name, args.email, args.phone, args.testDate)
            : args.kind === "school"
              ? schoolDrafts(args.name, args.email, args.phone, args.testDate)
              : args.kind === "sheet"
                ? [sheetDraft(args.name, args.email)]
                : [guideDraft(args.name, args.email)];
      await queueAndDispatch(ctx, args.kind==="join"?[]:drafts);
      ctx.invalidateQueries();
      return { ok: true, id: row.id };
    },
  }),

  saveAssessmentProgress: defineAction({
    description: "Saves (or updates) a student's in-progress assessment answers against their email, so the self-paced assessment can be paused and resumed.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().min(1).max(40),
      testDate: z.string().trim().min(1).max(40),
      answers: z.array(z.union([z.number().int().min(0).max(3), z.null()])).length(22),
      current: z.number().int().min(0).max(21),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      if (args.phone.replace(/\D/g, "").length < 7) {
        throw new Error("Please add a valid phone number — at least 7 digits.");
      }
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const existing = await db.select().from(schema.assessmentProgress);
      const row = existing.find((r) => r.email === key);
      const values = {
        email: key,
        name: args.name,
        phone: args.phone,
        testDate: args.testDate,
        answers: JSON.stringify(args.answers),
        current: args.current,
        updatedAt: new Date(),
      };
      if (row) {
        await db.update(schema.assessmentProgress).set(values).where(eq(schema.assessmentProgress.id, row.id));
      } else {
        await db.insert(schema.assessmentProgress).values(values);
      }
      return { ok: true };
    },
  }),

  getAssessmentProgress: defineAction({
    description: "Returns any saved in-progress assessment answers for an email, so a returning student can resume where they left off.",
    request: z.object({ email: z.string().trim().email().max(200) }),
    response: progressResponse,
    async handler(ctx, args): Promise<z.infer<typeof progressResponse>> {
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const rows = await db.select().from(schema.assessmentProgress);
      const row = rows.find((r) => r.email === key);
      if (!row) return { found: false, name: null, phone: null, testDate: null, answers: null, current: null };
      let answers: (number | null)[] = [];
      try {
        const parsed: unknown = JSON.parse(row.answers);
        if (Array.isArray(parsed)) {
          answers = parsed.map((v) => (typeof v === "number" ? v : null));
        }
      } catch {
        answers = [];
      }
      return { found: true, name: row.name, phone: row.phone, testDate: row.testDate, answers, current: row.current };
    },
  }),

  submitAssessment: defineAction({
    description: "Stores a completed 22-question assessment: name, email, score out of 22, flagged concept numbers, and the ordered fix list for the comprehensive analysis.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().min(1).max(40),
      testDate: z.string().trim().min(1).max(40),
      score: z.number().int().min(0).max(22), targetScore: z.number().int().min(0).max(800).optional(),
      missedRules: z.array(z.number().int().min(1).max(59)).max(59),
      fixList: z
        .array(
          z.object({
            concept: z.number().int().min(1).max(59),
            kind: z.enum(["focus", "check"]),
            diagnosis: z.string().trim().min(1).max(1200),
          }),
        )
        .max(59),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      // Every box on the assessment door is required (owner ruling,
      // Dec 11, 2026): name, email, phone, AND SAT test date — the
      // schema already refuses empty values; the phone must also carry
      // enough digits to be a real number the team can call.
      if (args.phone.replace(/\D/g, "").length < 7) {
        throw new Error("Please add a valid phone number — at least 7 digits.");
      }
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      /* Progress comparison, PAID STUDENTS ONLY (owner ruling, Dec 11,
         2026): look up this student's previous completed attempt BEFORE
         storing the new one. The comparison is built only when a prior
         attempt exists AND the account for this email carries a purchase
         — recorded as access upgraded past "Free account" when a
         workshop or Academy purchase lands on the account. Checkout is
         not open yet, so until paying customers exist this gate simply
         never opens and everyone gets the standard results email. */
      let comparison: ProgressComparison | null = null;
      const prevRows = await db.select().from(schema.assessmentResults);
      const prev = prevRows
        .filter((r) => r.email.toLowerCase() === key)
        .sort((a, b) => b.id - a.id)[0];
      if (prev) {
        const accountRows = await db.select().from(schema.accounts);
        const account = accountRows.find((r) => r.email === key);
        const purchased =
          !!account && account.access.trim().toLowerCase() !== "free account";
        if (purchased) {
          let prevMissed: number[] = [];
          try {
            const parsedFix: unknown = prev.fixList ? JSON.parse(prev.fixList) : null;
            if (Array.isArray(parsedFix)) {
              prevMissed = parsedFix
                .map((e) =>
                  typeof e === "object" && e !== null && "concept" in e
                    ? Number((e as { concept: unknown }).concept)
                    : NaN,
                )
                .filter((n) => Number.isFinite(n));
            }
          } catch {
            prevMissed = [];
          }
          if (prevMissed.length === 0) {
            try {
              const parsedMissed: unknown = JSON.parse(prev.missedRules);
              if (Array.isArray(parsedMissed)) {
                prevMissed = parsedMissed.filter(
                  (n): n is number => typeof n === "number",
                );
              }
            } catch {
              prevMissed = [];
            }
          }
          const nowSet = new Set(args.missedRules);
          comparison = {
            prevScore: prev.score,
            fixed: prevMissed.filter((c) => !nowSet.has(c)),
            stillOpen: prevMissed.filter((c) => nowSet.has(c)),
          };
        }
      }
      const result = await db
        .insert(schema.assessmentResults)
        .values({
          name: args.name,
          email: args.email,
          phone: args.phone,
          testDate: args.testDate,
          score: args.score, targetScore: args.targetScore ?? 800, // Dec 23, 2026: unset target defaults to 800 (owner standing rule).
          missedRules: JSON.stringify(args.missedRules),
          fixList: JSON.stringify(args.fixList),
        })
        .returning({ id: schema.assessmentResults.id });
      const row = result[0];
      if (!row) throw new Error("submitAssessment: insert returned no rows");
      // Also record the lead so the follow-up sequence has one list.
      await db.insert(schema.leads).values({
        kind: "assessment", targetScore: args.targetScore ?? 800,
        name: args.name,
        email: args.email,
        phone: args.phone,
        testDate: args.testDate,
      });
      // The assessment is finished — clear any saved in-progress state.
      const progressRows = await db.select().from(schema.assessmentProgress);
      const prow = progressRows.find((r) => r.email === key);
      if (prow) {
        await db.delete(schema.assessmentProgress).where(eq(schema.assessmentProgress.id, prow.id));
      }
      await queueAndDispatch(
        ctx,
        assessmentDrafts(args.name, args.email, args.score, args.fixList, args.missedRules, {
          phone: args.phone,
          testDate: args.testDate,
          comparison,
        }),
      );
      ctx.invalidateQueries();
      return { ok: true, id: row.id };
    },
  }),

  getEmailDelivery: defineAction({
    description: "Returns one queued email (recipient, subject, plain-text body, HTML body for customer-facing mail, attachment flag) so the dispatch task can send it.",
    request: z.object({ id: z.number().int().min(1) }),
    response: z.object({
      found: z.boolean(),
      kind: z.string().nullable(),
      recipient: z.string().nullable(),
      subject: z.string().nullable(),
      body: z.string().nullable(),
      htmlBody: z.string().nullable(),
      attachSheet: z.boolean(),
      attachGuide: z.boolean(),
      status: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.emailDeliveries);
      const row = rows.find((r) => r.id === args.id);
      if (!row) {
        return { found: false, kind: null, recipient: null, subject: null, body: null, htmlBody: null, attachSheet: false, attachGuide: false, status: null };
      }
      return {
        found: true,
        kind: row.kind,
        recipient: row.recipient,
        subject: row.subject,
        body: row.body,
        // Customer-facing mail carries the professional HTML version (logo
        // at top via its Content-ID, signature at bottom); internal owner
        // notifications stay plain text only.
        htmlBody: CUSTOMER_FACING_KINDS.has(row.kind) ? buildEmailHtml(row.body) : null,
        attachSheet: row.attachSheet === 1,
        attachGuide: row.attachGuide === 1,
        status: row.status,
      };
    },
  }),

  markEmailDeliverySent: defineAction({
    description: "Records that a queued email was actually sent by the dispatch task.",
    request: z.object({ id: z.number().int().min(1) }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.emailDeliveries)
        .set({ status: "sent", sentAt: new Date(), error: null })
        .where(eq(schema.emailDeliveries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  markEmailDeliveryFailed: defineAction({
    description: "Records that a queued email could not be sent, with the reason, so it can be retried.",
    request: z.object({ id: z.number().int().min(1), error: z.string().trim().min(1).max(500) }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.emailDeliveries)
        .set({ status: "failed", error: args.error })
        .where(eq(schema.emailDeliveries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  retryQueuedEmails: defineAction({
    description: "Re-dispatches every queued or failed email (e.g. after a send failure) via a background task.",
    request: z.object({}),
    response: z.object({ ok: z.literal(true), queued: z.number() }),
    async handler(ctx): Promise<{ ok: true; queued: number }> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.emailDeliveries);
      const pending = rows.filter((r) => r.status === "queued" || r.status === "failed");
      if (pending.length > 0) {
        const ids = pending.map((r) => r.id);
        try {
          await ctx.agent.spawnTask(
            [
              "Dispatch queued transactional email for the OutScore Math Academy website (artifact slug: outscore-math-academy-website).",
              `Delivery IDs to send, in order: ${ids.join(", ")}.`,
              ...DISPATCH_STEPS,
            ].join("\n"),
            { expectsAction: "markEmailDeliverySent" },
          );
        } catch {
          // Rows remain queued; a later retry can dispatch them.
        }
      }
      return { ok: true, queued: pending.length };
    },
  }),

  getEmailStatus: defineAction({
    description: "Returns email delivery counts and recent delivery outcomes (no addresses or body text), for the owner snapshot and delivery checks.",
    request: z.object({}),
    response: z.object({
      queued: z.number(),
      sent: z.number(),
      failed: z.number(),
      recent: z.array(
        z.object({
          id: z.number(),
          kind: z.string(),
          status: z.string(),
          error: z.string().nullable(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.emailDeliveries);
      const recent = [...rows]
        .sort((a, b) => b.id - a.id)
        .slice(0, 10)
        .map((r) => ({ id: r.id, kind: r.kind, status: r.status, error: r.error }));
      return {
        queued: rows.filter((r) => r.status === "queued").length,
        sent: rows.filter((r) => r.status === "sent").length,
        failed: rows.filter((r) => r.status === "failed").length,
        recent,
      };
    },
  }),

  listLeads: defineAction({
    description: "Returns recent lead rows (id, kind, name, email, phone, test date, created time), newest first, for the owner's leads tracker.",
    request: z.object({ limit: z.number().int().min(1).max(500).optional() }),
    response: z.object({
      leads: z.array(
        z.object({
          id: z.number(),
          kind: z.string(),
          name: z.string(),
          email: z.string(),
          phone: z.string().nullable(),
          testDate: z.string().nullable(),
           grade:z.string().nullable(), targetScore: z.number().nullable(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.leads);
      const sorted = [...rows].sort((a, b) => b.id - a.id).slice(0, args.limit ?? 200);
      return {
        leads: sorted.map((r) => ({
          id: r.id,
          kind: r.kind,
          name: r.name,
          email: r.email,
          phone: r.phone,
          testDate: r.testDate,
           grade:r.grade, targetScore: r.targetScore,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  listAssessmentResults: defineAction({
    description: "Returns recent completed assessment rows (id, name, email, phone, test date, score, created time), newest first, for the owner's leads tracker.",
    request: z.object({ limit: z.number().int().min(1).max(500).optional() }),
    response: z.object({
      results: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          email: z.string(),
          phone: z.string().nullable(),
          testDate: z.string().nullable(),
          score: z.number(), targetScore: z.number().nullable(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.assessmentResults);
      const sorted = [...rows].sort((a, b) => b.id - a.id).slice(0, args.limit ?? 200);
      return {
        results: sorted.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          phone: r.phone,
          testDate: r.testDate,
          score: r.score, targetScore: r.targetScore,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  getStats: defineAction({
    description: "Returns counts of stored captures by kind and completed checks, for the owner snapshot.",
    request: z.object({}),
    response: z.object({
      sheet: z.number(),
      waitlist: z.number(),
      guide: z.number(),
      membership: z.number(),
      school: z.number(),
      assessments: z.number(),
      emailsSent: z.number(),
      emailsQueued: z.number(),
      accounts: z.number(),
      cartsSaved: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const leadRows = await db.select().from(schema.leads);
      const resultRows = await db.select().from(schema.assessmentResults);
      const emailRows = await db.select().from(schema.emailDeliveries);
      const accountRows = await db.select().from(schema.accounts);
      const cartRows = await db.select().from(schema.carts);
      return {
        sheet: leadRows.filter((r) => r.kind === "sheet").length,
        waitlist: leadRows.filter((r) => r.kind === "waitlist").length,
        guide: leadRows.filter((r) => r.kind === "guide").length,
        membership: leadRows.filter((r) => r.kind === "membership").length,
        school: leadRows.filter((r) => r.kind === "school").length,
        assessments: resultRows.length,
        emailsSent: emailRows.filter((r) => r.status === "sent").length,
        emailsQueued: emailRows.filter((r) => r.status === "queued" || r.status === "failed").length,
        accounts: accountRows.length,
        cartsSaved: cartRows.length,
      };
    },
  }),

  createAccount: defineAction({
    description: "Creates a free visitor account (name, email, password) from the header login icon. Stores the password only as a salted hash; a free account unlocks no paid content.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200),
      password: z.string().min(8).max(200),
    }),
    response: authResponse,
    async handler(ctx, args): Promise<z.infer<typeof authResponse>> {
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const existing = await db.select().from(schema.accounts);
      if (existing.some((r) => r.email === key)) {
        return {
          ok: false,
          error: "An account with this email already exists — log in instead, and your saved cart will be right there.",
          account: null,
        };
      }
      const result = await db
        .insert(schema.accounts)
        .values({
          name: args.name,
          email: key,
          passwordHash: await makePasswordHash(args.password),
          access: "Free account",
        })
        .returning();
      const row = result[0];
      if (!row) throw new Error("createAccount: insert returned no rows");
      ctx.invalidateQueries();
      // ONE-ACCOUNT BRIDGE: the same account springs into existence in
      // the Academy too (fire-and-forget), so this email + password
      // signs in there as well.
      bridgeProvisionToAcademy(key, args.password, args.name);
      return { ok: true, error: null, account: publicAccount(row) };
    },
  }),

  logIn: defineAction({
    description: "Logs a visitor into their free account with email and password, returning the account record (never the password or its hash). ONE-ACCOUNT BRIDGE (Dec 21, 2026): when the local check fails, the Academy is asked whether the same email + password matches the person's Academy account; if it does, the website account is created (or its password brought into line) on the spot and the login succeeds — one account, one password, whichever side they signed up on.",
    request: z.object({
      email: z.string().trim().email().max(200),
      password: z.string().min(1).max(200),
    }),
    response: authResponse,
    async handler(ctx, args): Promise<z.infer<typeof authResponse>> {
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const rows = await db.select().from(schema.accounts);
      const row = rows.find((r) => r.email === key);
      if (row && (await passwordMatches(args.password, row.passwordHash))) {
        // Local sign-in. Heal the Academy side with the password that
        // just verified here (fire-and-forget; a down Academy changes
        // nothing).
        bridgeSyncPasswordToAcademy(key, args.password, row.name);
        return { ok: true, error: null, account: publicAccount(row) };
      }
      // ONE-ACCOUNT BRIDGE fallback (Dec 21, 2026): the local check
      // failed, but the same email + password may be the person's
      // Academy account — ask the Academy before refusing.
      const peer = await callAcademyBridge("bridgeVerifyCredentials", { email: key, password: args.password });
      if (peer?.ok) {
        if (!row) {
          const inserted = await db
            .insert(schema.accounts)
            .values({
              name: peer.name ?? key,
              email: key,
              passwordHash: await makePasswordHash(args.password),
              access: "Free account",
            })
            .returning();
          const created = inserted[0];
          if (!created) {
            return {
              ok: false,
              error: "That email and password don't match an account. Check them and try again — or create a free account.",
              account: null,
            };
          }
          ctx.invalidateQueries();
          return { ok: true, error: null, account: publicAccount(created) };
        }
        // Link, don't duplicate: bring this account's password into
        // line with the one that just verified in the Academy.
        await db
          .update(schema.accounts)
          .set({ passwordHash: await makePasswordHash(args.password) })
          .where(eq(schema.accounts.id, row.id));
        ctx.invalidateQueries();
        return { ok: true, error: null, account: publicAccount(row) };
      }
      // The bridge didn't confirm (wrong password on both sides, or
      // the Academy unreachable): the original local answer stands, so
      // a down Academy never locks anybody out of a local account.
      return {
        ok: false,
        error: "That email and password don't match an account. Check them and try again — or create a free account.",
        account: null,
      };
    },
  }),

  requestPasswordReset: defineAction({
    description: "Forgot-password, step 1 (Dec 21, 2026 — owner ruling: website and Academy are ONE account, so the website sign-in offers the same reset the Academy does): emails a one-time 6-digit reset code to the account's email address, queued through the site's own email deliveries (the mail worker sends it as outscoremath@gmail.com). The code expires in 10 minutes and replaces any earlier unconsumed one. The response never reveals whether an account exists for the email.",
    request: z.object({ email: z.string().trim().min(3).max(200) }),
    response: z.object({ sent: z.boolean(), message: z.string() }),
    async handler(ctx, args) {
      const key = args.email.toLowerCase();
      const generic = {
        sent: true,
        message: `If an account uses ${key}, a 6-digit reset code is on its way there now. It can take a minute to arrive — enter it below within 10 minutes.`,
      };
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.accounts);
      const row = rows.find((r) => r.email === key);
      if (!row) return generic;
      const now = new Date();
      // A fresh code replaces every earlier unconsumed one for this account.
      const prior = await db.select().from(schema.accountPasswordResets);
      for (const p of prior) {
        if (p.accountId === row.id && !p.consumedAt) {
          await db
            .update(schema.accountPasswordResets)
            .set({ consumedAt: now })
            .where(eq(schema.accountPasswordResets.id, p.id));
        }
      }
      const raw = new Uint32Array(1);
      crypto.getRandomValues(raw);
      const code = String((raw[0] ?? 0) % 1000000).padStart(6, "0");
      const inserted = await db
        .insert(schema.accountPasswordResets)
        .values({
          accountId: row.id,
          codeHash: await sha256Hex(code),
          expiresAt: new Date(now.getTime() + RESET_TTL_MS),
        })
        .returning({ id: schema.accountPasswordResets.id });
      if (!inserted[0]?.id) throw new Error("Could not create your reset code. Try again.");
      await queueAndDispatch(ctx, [
        {
          kind: "password_reset",
          recipient: key,
          subject: "Your OutScore Math Academy password reset code",
          attachSheet: 0,
          body: `Your one-time password reset code for OutScore Math Academy is ${code}. Enter it on the sign-in screen at outscoremath.com, together with your new password, within 10 minutes. If you didn't request it, ignore this email — your password stays unchanged.`,
        },
      ]);
      ctx.invalidateQueries();
      return generic;
    },
  }),

  resetPassword: defineAction({
    description: "Forgot-password, step 2 (Dec 21, 2026): checks the one-time 6-digit reset code emailed to the account's address and, on a match, sets the new password (stored only as a salted hash), consumes the code, syncs the new password to the Academy through the one-account bridge (bridgeSyncPassword), and returns the account signed in — the same response shape as logIn, so the dialog finishes exactly like a login. Wrong codes are counted and the code is burned after 5 wrong guesses or 10 minutes.",
    request: z.object({
      email: z.string().trim().min(3).max(200),
      code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from your email."),
      newPassword: z.string().min(8).max(200),
    }),
    response: authResponse,
    async handler(ctx, args): Promise<z.infer<typeof authResponse>> {
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const rows = await db.select().from(schema.accounts);
      const row = rows.find((r) => r.email === key);
      if (!row) {
        return { ok: false, error: "That code doesn't match. Check the code from your email and try again.", account: null };
      }
      const all = await db.select().from(schema.accountPasswordResets);
      const challenge = all
        .filter((r) => r.accountId === row.id && !r.consumedAt)
        .sort((a, b) => b.id - a.id)[0];
      if (!challenge) {
        return { ok: false, error: "There's no active reset code for this account — request a new one first.", account: null };
      }
      if (challenge.expiresAt.getTime() <= Date.now()) {
        await db
          .update(schema.accountPasswordResets)
          .set({ consumedAt: new Date() })
          .where(eq(schema.accountPasswordResets.id, challenge.id));
        return { ok: false, error: "That code has expired (codes last 10 minutes). Request a new one.", account: null };
      }
      if (challenge.attempts >= RESET_MAX_ATTEMPTS) {
        await db
          .update(schema.accountPasswordResets)
          .set({ consumedAt: new Date() })
          .where(eq(schema.accountPasswordResets.id, challenge.id));
        return { ok: false, error: "Too many wrong guesses — that code is burned. Request a new one.", account: null };
      }
      const matches = (await sha256Hex(args.code)) === challenge.codeHash;
      if (!matches) {
        await db
          .update(schema.accountPasswordResets)
          .set({ attempts: challenge.attempts + 1 })
          .where(eq(schema.accountPasswordResets.id, challenge.id));
        const left = RESET_MAX_ATTEMPTS - (challenge.attempts + 1);
        return {
          ok: false,
          error:
            left > 0
              ? `That code doesn't match. ${left} ${left === 1 ? "try" : "tries"} left before this code is burned.`
              : "That code doesn't match, and it was the last try — the code is burned. Request a new one.",
          account: null,
        };
      }
      await db
        .update(schema.accountPasswordResets)
        .set({ consumedAt: new Date() })
        .where(eq(schema.accountPasswordResets.id, challenge.id));
      await db
        .update(schema.accounts)
        .set({ passwordHash: await makePasswordHash(args.newPassword) })
        .where(eq(schema.accounts.id, row.id));
      // ONE-ACCOUNT BRIDGE: the new password is the account's password
      // everywhere — sync it to the Academy (fire-and-forget), exactly
      // as an Academy-side reset syncs here.
      bridgeSyncPasswordToAcademy(key, args.newPassword, row.name);
      ctx.invalidateQueries();
      const fresh = (await db.select().from(schema.accounts)).find((r) => r.id === row.id) ?? row;
      return { ok: true, error: null, account: publicAccount(fresh) };
    },
  }),

  bridgeVerifyCredentials: defineAction({
    description: "ONE-ACCOUNT BRIDGE, server-to-server only (Dec 21, 2026): the Academy asks whether an email + password matches a website account, during an Academy sign-in that already failed locally. Gated by the shared ACCOUNT_BRIDGE_SECRET; answers only ok + the account's display name. Never called by any browser.",
    request: z.object({
      secret: z.string().min(16).max(200),
      email: z.string().trim().email().max(200),
      password: z.string().min(1).max(200),
    }),
    response: z.object({ ok: z.boolean(), name: z.string().nullable(), created: z.boolean() }),
    async handler(ctx, args) {
      if (!(await bridgeSecretMatches(args.secret))) return { ok: false, name: null, created: false };
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const rows = await db.select().from(schema.accounts);
      const row = rows.find((r) => r.email === key);
      if (!row) return { ok: false, name: null, created: false };
      const ok = await passwordMatches(args.password, row.passwordHash);
      return { ok, name: ok ? row.name : null, created: false };
    },
  }),

  bridgeProvisionAccount: defineAction({
    description: "ONE-ACCOUNT BRIDGE, server-to-server only (Dec 21, 2026): creates a free website account for an account just created in the Academy, so the same email + password works here. Never overwrites an existing account or its password. Gated by the shared ACCOUNT_BRIDGE_SECRET.",
    request: z.object({
      secret: z.string().min(16).max(200),
      email: z.string().trim().email().max(200),
      password: z.string().min(1).max(200),
      name: z.string().trim().max(120).default(""),
    }),
    response: z.object({ ok: z.boolean(), name: z.string().nullable(), created: z.boolean() }),
    async handler(ctx, args) {
      if (!(await bridgeSecretMatches(args.secret))) return { ok: false, name: null, created: false };
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const rows = await db.select().from(schema.accounts);
      const existing = rows.find((r) => r.email === key);
      if (existing) return { ok: true, name: existing.name, created: false };
      const inserted = await db
        .insert(schema.accounts)
        .values({
          name: args.name.trim() || key,
          email: key,
          passwordHash: await makePasswordHash(args.password),
          access: "Free account",
        })
        .returning();
      const row = inserted[0];
      if (!row) return { ok: false, name: null, created: false };
      ctx.invalidateQueries();
      return { ok: true, name: row.name, created: true };
    },
  }),

  bridgeSyncPassword: defineAction({
    description: "ONE-ACCOUNT BRIDGE, server-to-server only (Dec 21, 2026): the Academy reports an account's current password (after an Academy sign-in verified it, or a password change there). Creates the website account if missing, otherwise replaces its password hash with the reported password, so both sides converge on one password. Gated by the shared ACCOUNT_BRIDGE_SECRET.",
    request: z.object({
      secret: z.string().min(16).max(200),
      email: z.string().trim().email().max(200),
      password: z.string().min(1).max(200),
      name: z.string().trim().max(120).default(""),
    }),
    response: z.object({ ok: z.boolean(), name: z.string().nullable(), created: z.boolean() }),
    async handler(ctx, args) {
      if (!(await bridgeSecretMatches(args.secret))) return { ok: false, name: null, created: false };
      const db = ctx.db<typeof schema>();
      const key = args.email.toLowerCase();
      const rows = await db.select().from(schema.accounts);
      const existing = rows.find((r) => r.email === key);
      if (!existing) {
        const inserted = await db
          .insert(schema.accounts)
          .values({
            name: args.name.trim() || key,
            email: key,
            passwordHash: await makePasswordHash(args.password),
            access: "Free account",
          })
          .returning();
        const row = inserted[0];
        if (!row) return { ok: false, name: null, created: false };
        ctx.invalidateQueries();
        return { ok: true, name: row.name, created: true };
      }
      await db
        .update(schema.accounts)
        .set({ passwordHash: await makePasswordHash(args.password) })
        .where(eq(schema.accounts.id, existing.id));
      ctx.invalidateQueries();
      return { ok: true, name: existing.name, created: false };
    },
  }),

  getCart: defineAction({
    description: "Returns the saved cart items for an account, so a returning logged-in visitor finds the packages they added earlier.",
    request: z.object({ accountId: z.number().int().min(1) }),
    response: cartResponse,
    async handler(ctx, args): Promise<CartResponse> {
      return loadCart(ctx, args.accountId);
    },
  }),

  addToCart: defineAction({
    description: "Adds a package to an account's persistent saved cart (one row per package; adding the same package twice keeps one).",
    request: z.object({
      accountId: z.number().int().min(1),
      packageKey: z.string().trim().min(1).max(60),
      packageTitle: z.string().trim().min(1).max(120),
      priceLabel: z.string().trim().min(1).max(160),
    }),
    response: cartResponse,
    async handler(ctx, args): Promise<CartResponse> {
      const db = ctx.db<typeof schema>();
      const accountRows = await db.select().from(schema.accounts);
      if (!accountRows.some((r) => r.id === args.accountId)) {
        throw new Error("addToCart: no such account");
      }
      const rows = await db.select().from(schema.carts);
      const already = rows.some(
        (r) => r.accountId === args.accountId && r.packageKey === args.packageKey,
      );
      if (!already) {
        await db.insert(schema.carts).values({
          accountId: args.accountId,
          packageKey: args.packageKey,
          packageTitle: args.packageTitle,
          priceLabel: args.priceLabel,
        });
      }
      ctx.invalidateQueries();
      return loadCart(ctx, args.accountId);
    },
  }),

  removeFromCart: defineAction({
    description: "Removes one package from an account's saved cart.",
    request: z.object({
      accountId: z.number().int().min(1),
      itemId: z.number().int().min(1),
    }),
    response: cartResponse,
    async handler(ctx, args): Promise<CartResponse> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.carts);
      const row = rows.find((r) => r.id === args.itemId && r.accountId === args.accountId);
      if (row) {
        await db.delete(schema.carts).where(eq(schema.carts.id, row.id));
      }
      ctx.invalidateQueries();
      return loadCart(ctx, args.accountId);
    },
  }),

  listAccounts: defineAction({
    description: "Returns recent free-account rows (id, name, email, when they joined, what they have access to, and how many packages sit in their saved cart), newest first, for the owner's records and cart follow-up.",
    request: z.object({ limit: z.number().int().min(1).max(500).optional() }),
    response: z.object({
      accounts: z.array(
        accountShape.extend({
          cartItems: z.number(),
          cartPackages: z.array(z.string()),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.accounts);
      const cartRows = await db.select().from(schema.carts);
      const sorted = [...rows].sort((a, b) => b.id - a.id).slice(0, args.limit ?? 200);
      return {
        accounts: sorted.map((r) => {
          const mine = cartRows
            .filter((c) => c.accountId === r.id)
            .sort((a, b) => a.id - b.id);
          return {
            ...publicAccount(r),
            cartItems: mine.length,
            cartPackages: mine.map((c) => c.packageTitle),
          };
        }),
      };
    },
  }),
} satisfies ActionsModule;
