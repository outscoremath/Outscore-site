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

/* The academy circle logo embedded at the TOP of every customer-facing
   email as a true inline image (multipart/related, Content-ID below —
   never a remote hotlink, never a data URI). Copied byte-for-byte into
   this artifact's server/assets from
   goals/faceless-math-teaching-channel/files/logo/logo-ringstack-v8.png. */
const LOGO_PATH =
  "/home/hatch/workspace/ts-spaces/outscore-math-academy-website/server/assets/outscore-logo.png";
const LOGO_CID = "outscore-logo";

/* Delivery kinds that go to customers and therefore carry the professional
   format (logo at top, academy signature at bottom). Owner notifications
   are internal and stay plain text, exactly as before. */
const CUSTOMER_FACING_KINDS = new Set([
  "sheet",
  "guide",
  "waitlist_confirmation",
  "membership_waitlist",
  "school_waitlist",
  "assessment_results",
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Renders a stored plain-text body as the HTML part of the professional
   email format: the academy logo (inline, via its Content-ID) at the top,
   then the body paragraphs in order — the signature block is the body's
   final lines, so it lands at the bottom. The plain-text alternative part
   sent alongside carries the same body and signature verbatim. */
function buildEmailHtml(body: string): string {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;">${p.split("\n").map(escapeHtml).join("<br />\n")}</p>`,
    )
    .join("\n");
  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    "</head>",
    '<body style="margin:0; padding:0; background-color:#f6f7fa;">',
    '<div style="max-width:600px; margin:0 auto; padding:28px 24px; background-color:#ffffff; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:1.55; color:#101828;">',
    `<img src="cid:${LOGO_CID}" alt="OutScore Math Academy" width="120" height="120" style="display:block; margin:0 auto 20px auto;" />`,
    paragraphs,
    "</div>",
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
function band(score: number): string {
  if (score >= 17) return "The foundations are solid.";
  if (score >= 13) return "Close — with named gaps.";
  if (score >= 8) return "Real gaps in the core concepts.";
  return "Start with the foundations.";
}
function bandDetail(score: number): string {
  if (score >= 17)
    return "These questions were built at the hard end — if the traps mostly didn't catch them, what's left is polish, speed, and the harder concepts further down the list of 56.";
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
  "1. Call the artifact action getEmailDelivery with that id (artifact.invoke_action, slug \"outscore-math-academy-website\") to fetch the recipient, subject, body, htmlBody, and attachSheet flag.",
  "2. Work out the sender BEFORE sending anything. These emails must go out as the brand — OutScore Math Academy, outscoremath@gmail.com — never from a personal account. Run the Gmail connector's `accounts` command. If one of the connected accounts is outscoremath@gmail.com, send with that account (--account <its account_id>). Otherwise, try sending with --from outscoremath@gmail.com (a verified send-as alias on the connected account also satisfies the brand requirement). If neither is available — no brand account connected and the send-as alias is not accepted — do NOT send from the personal account: call markEmailDeliveryFailed for that id with the error \"brand sender unavailable: outscoremath@gmail.com is not a connected Gmail account and not a verified send-as alias\" and move on to the next ID.",
  "3. If htmlBody is present (every customer-facing email), send the professional HTML format as ONE raw MIME message — do not use the plain +send body route for these. (a) Write a complete RFC 822 message to a temp .eml file with headers To (the recipient), Subject (exactly the stored subject — do not change it), From (the brand identity from step 2), and MIME-Version: 1.0. (b) Structure: when attachSheet is 0 the message body is a single multipart/related part; when attachSheet is 1, wrap everything in multipart/mixed whose first part is that multipart/related content and whose last part is the sheet PDF attachment (base64, Content-Type: application/pdf, filename sat-concept-summary-final-dec2.pdf) taken from this file: " + SHEET_PATH + " (the free 59-concepts sheet PDF). (c) The multipart/related part holds, in order: first a multipart/alternative part, then the logo image part. The multipart/alternative holds a text/plain part (Content-Type: text/plain; charset=UTF-8) whose content is exactly the stored body — same text, same academy signature — followed by a text/html part (Content-Type: text/html; charset=UTF-8) whose content is exactly the htmlBody; the HTML references the logo as cid:" + LOGO_CID + ". The logo image part is the PNG bytes of " + LOGO_PATH + ", base64-encoded, with headers Content-Type: image/png, Content-Transfer-Encoding: base64, Content-ID: <" + LOGO_CID + ">, and Content-Disposition: inline; filename=\"outscore-logo.png\". The logo must travel as this inline Content-ID part — never as a remote URL and never as a data URI. (d) If the logo file " + LOGO_PATH + " is missing, send nothing for that id: call markEmailDeliveryFailed with the error \"logo file missing\" and move on. If attachSheet is 1 and the sheet file is missing, likewise send nothing and call markEmailDeliveryFailed with the error \"sheet file missing\". (e) Send the .eml file with the Gmail connector's raw send: users messages send --params '{\"userId\":\"me\"}' --upload <the .eml file>, using the brand account from step 2 (pass --account <its account_id> when the brand account itself is connected).",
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
        "• Every student can start with the free SAT assessment on the site — 22 questions built on the 59 concepts of the SAT math section — to get their own full comprehensive concept analysis. Workshops then teach all 59 concepts, in order, to the whole group.",
        "",
        "Your free 59-concepts sheet is attached — every concept on the SAT math section, in test order, with the main rule for each. Print it and keep it beside your teen's practice tests.",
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
    subject: "Your free OutScore Math Academy 59-concepts sheet",
    attachSheet: 1,
    body: [
      `Hi ${first},`,
      "",
      "Your free 59-concepts sheet is attached — every concept on the SAT math section, in the order the test asks them, on two printable pages, with the main rule for each concept. Print it and practice beside it.",
      "",
      "It's the map of the whole test. And if you want to know exactly which of the 59 concepts your teen is missing, the free SAT assessment on the OutScore Math Academy site names them — 22 questions, taken at your teen's own pace, with a full comprehensive concept analysis emailed at the end.",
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
      subject: "You're on the OutScore Math Academy Practice School membership waitlist",
      attachSheet: 1,
      body: [
        `Hi ${first},`,
        "",
        "You're on the waitlist for the OutScore Math Academy Practice School — the monthly membership. The membership includes long-form concept videos that explain each SAT Math concept fully, one concept at a time, in depth — not quick tricks; the full SAT question bank — real SAT questions from the last 10 years, over 2,000 questions, every one with a full step-by-step solution, not just an answer key; the complete comprehensive guide, covering every concept in depth with worked examples (not the free two-page summary — it goes into full detail on each concept); and unlimited email help — private email help for questions about any concept.",
        "",
        "What happens next:",
        "• The membership waitlist hears first, by email, the moment membership enrollment opens. Joining the waitlist is free — no payment and no card, just your name and email.",
        "• Meanwhile, everything on the site is free: start with the free SAT assessment — 22 questions built on the 59 concepts of the SAT math section — for a full comprehensive concept analysis of exactly which concepts to focus on.",
        "",
        "Your free 59-concepts sheet is attached — every concept on the SAT math section, in test order, with the main rule for each.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New Practice School membership waitlist signup — ${name}`,
      attachSheet: 0,
      body: [
        "A new signup just joined the Practice School membership waitlist on the website.",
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
      subject: "You're on the OutScore Math Academy Practice School waitlist",
      attachSheet: 1,
      body: [
        `Hi ${first},`,
        "",
        "You're on the waitlist for the OutScore Math Academy Practice School — the self-serve school where the SAT question bank, the video library by concept, and the workshop recordings all live behind one login, organized by concept.",
        "",
        "What happens next:",
        "• The Practice School waitlist hears first, by email, the moment the school opens. Joining the waitlist is free — no payment and no card, just your name and email.",
        "• Meanwhile, everything on the site is free: start with the free SAT assessment — 22 questions built on the 59 concepts of the SAT math section — for a full comprehensive concept analysis of exactly which concepts to focus on.",
        "",
        "Your free 59-concepts sheet is attached — every concept on the SAT math section, in test order, with the main rule for each.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New Practice School waitlist signup — ${name}`,
      attachSheet: 0,
      body: [
        "A new signup just joined the Practice School waitlist on the website.",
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
      "Your free 59-concepts sheet is attached in the meantime — every concept on the test, in test order, on two printable pages. And the free SAT assessment on the OutScore Math Academy site names exactly which of those concepts your teen is missing — 22 questions, self-paced, with a full comprehensive concept analysis at the end.",
      "",
      "— The OutScore Math Academy Team",
      "OutScore Math Academy",
    ].join("\n"),
  };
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
): DeliveryDraft[] {
  const first = name.split(" ")[0] || name;
  const flagged = new Set(missedConcepts);
  const solid = Object.keys(CONCEPT_NAMES)
    .map(Number)
    .filter((n) => !flagged.has(n));
  const focusLines =
    fixList.length === 0
      ? ["None — none of the twenty traps caught you. What's left is polish, speed, and going deeper on the concepts further down the list."]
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
        `Your free SAT assessment result: ${score} out of 22 — “${band(score)}”`,
        bandDetail(score),
        "",
        "This is your full comprehensive concept analysis — one complete analysis covering all 59 concepts: which concepts are solid, and exactly which concepts to focus on, in the order to fix them. We don't predict a score; we name the exact concepts and topics costing points, in order, so study time goes only to what's actually needed — no wasted time.",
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
        "Also attached: your free two-page summary of all 59 concepts — what each concept is and the main rule for each, like a cheat sheet to study beside. Work your fix list one concept at a time, in order, and follow along with the free daily concept videos. When workshop enrollment opens, the waitlist on the site hears first.",
        "",
        "— The OutScore Math Academy Team",
        "OutScore Math Academy",
      ].join("\n"),
    },
    {
      kind: "owner_notification",
      recipient: OWNER_EMAIL,
      subject: `New assessment completed — ${name} scored ${score}/22`,
      attachSheet: 0,
      body: [
        "A new free SAT assessment was just completed on the website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Score: ${score} out of 22`,
        `Concepts to focus on: ${fixList.length === 0 ? "none" : fixList.map((e) => `${e.concept} (${CONCEPT_NAMES[e.concept] ?? "?"})${e.kind === "check" ? " [check]" : ""}`).join("; ")}`,
        "",
        "Their full comprehensive concept analysis email (with the free concepts sheet attached) was queued in the same batch.",
      ].join("\n"),
    },
  ];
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
      kind: z.enum(["sheet", "waitlist", "guide", "membership", "school"]),
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().min(1).max(40),
      testDate: z.string().trim().max(40).optional(),
      source: z.string().trim().max(60).optional(),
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
      await queueAndDispatch(ctx, drafts);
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
      score: z.number().int().min(0).max(22),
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
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.assessmentResults)
        .values({
          name: args.name,
          email: args.email,
          phone: args.phone,
          testDate: args.testDate,
          score: args.score,
          missedRules: JSON.stringify(args.missedRules),
          fixList: JSON.stringify(args.fixList),
        })
        .returning({ id: schema.assessmentResults.id });
      const row = result[0];
      if (!row) throw new Error("submitAssessment: insert returned no rows");
      // Also record the lead so the follow-up sequence has one list.
      await db.insert(schema.leads).values({
        kind: "assessment",
        name: args.name,
        email: args.email,
        phone: args.phone,
        testDate: args.testDate,
      });
      // The assessment is finished — clear any saved in-progress state.
      const key = args.email.toLowerCase();
      const progressRows = await db.select().from(schema.assessmentProgress);
      const prow = progressRows.find((r) => r.email === key);
      if (prow) {
        await db.delete(schema.assessmentProgress).where(eq(schema.assessmentProgress.id, prow.id));
      }
      await queueAndDispatch(
        ctx,
        assessmentDrafts(args.name, args.email, args.score, args.fixList, args.missedRules),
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
      status: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.emailDeliveries);
      const row = rows.find((r) => r.id === args.id);
      if (!row) {
        return { found: false, kind: null, recipient: null, subject: null, body: null, htmlBody: null, attachSheet: false, status: null };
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
          score: z.number(),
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
          score: r.score,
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
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const leadRows = await db.select().from(schema.leads);
      const resultRows = await db.select().from(schema.assessmentResults);
      const emailRows = await db.select().from(schema.emailDeliveries);
      return {
        sheet: leadRows.filter((r) => r.kind === "sheet").length,
        waitlist: leadRows.filter((r) => r.kind === "waitlist").length,
        guide: leadRows.filter((r) => r.kind === "guide").length,
        membership: leadRows.filter((r) => r.kind === "membership").length,
        school: leadRows.filter((r) => r.kind === "school").length,
        assessments: resultRows.length,
        emailsSent: emailRows.filter((r) => r.status === "sent").length,
        emailsQueued: emailRows.filter((r) => r.status === "queued" || r.status === "failed").length,
      };
    },
  }),
} satisfies ActionsModule;
