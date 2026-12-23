import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(), // sheet | waitlist | assessment | guide
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  testDate: text("test_date"),
  source: text("source"),
  grade:text("grade"), targetScore: integer("target_score"),
  addressStreet: text("address_street"), addressCity: text("address_city"),
  addressState: text("address_state"), addressZip: text("address_zip"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const emailDeliveries = sqliteTable("email_deliveries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(), // waitlist_confirmation | assessment_results | sheet | guide | owner_notification
  recipient: text("recipient").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  attachSheet: integer("attach_sheet").notNull().default(0), // 1 = attach the free concepts sheet PDF
  attachGuide: integer("attach_guide").notNull().default(0), // 1 = attach the paid full Guide PDF (assets/guide.pdf, v8)
  status: text("status").notNull().default("queued"), // queued | sent | failed
  error: text("error"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  sentAt: integer("sent_at", { mode: "timestamp_ms" }),
});

export const assessmentResults = sqliteTable("assessment_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  testDate: text("test_date"),
  score: integer("score").notNull(), targetScore: integer("target_score"),
  missedRules: text("missed_rules").notNull(),
  fixList: text("fix_list"), // JSON: [{concept, kind: "diagnosed"|"check", diagnosis}]
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* Free visitor accounts (owner directive, Dec 11, 2026): anyone can create
   a free account from the header login icon — name, email, and a password
   (stored only as a salted SHA-256 hash, never in plain text). The account
   records when they joined and what they have access to. A free account
   unlocks nothing paid: the SAT Math Academy school stays locked until a
   purchase lands on this same account when selling opens. */
export const accounts = sqliteTable("accounts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(), // "salt$sha256hex" — never the password itself
  access: text("access").notNull().default("Free account"), // what this account can open right now
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* One-time password-reset challenges for website accounts (Dec 21,
   2026): mirrors the Academy's student_password_resets table so the
   forgot-password flow feels identical on both sides of the one-account
   bridge — a 6-digit code, stored only as its SHA-256 hash, good for 10
   minutes, burned after 5 wrong guesses or when consumed. */
export const accountPasswordResets = sqliteTable("account_password_resets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  accountId: integer("account_id").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  consumedAt: integer("consumed_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
});

/* Persistent saved cart, tied to an account (owner directive, Dec 11,
   2026, Shopify-style): one row per package in the account's cart, so a
   visitor can add a package, leave, come back later, log in, and find the
   cart still there — and the owner can see by name who was about to check
   out. Checkout itself stays off until selling opens. */
export const carts = sqliteTable("carts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  accountId: integer("account_id").notNull(),
  packageKey: text("package_key").notNull(), // the PACKAGES id, e.g. "tier-workshop"
  packageTitle: text("package_title").notNull(),
  priceLabel: text("price_label").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* In-progress assessment state, keyed by email, so a student can pause and
   resume the self-paced 22-question assessment on any later visit. */
export const assessmentProgress = sqliteTable("assessment_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  testDate: text("test_date"),
  answers: text("answers").notNull(), // JSON array of option indexes or null, length 22
  current: integer("current").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
