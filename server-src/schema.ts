import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(), // sheet | waitlist | assessment | guide
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  testDate: text("test_date"),
  source: text("source"),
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
  score: integer("score").notNull(),
  missedRules: text("missed_rules").notNull(),
  fixList: text("fix_list"), // JSON: [{concept, kind: "diagnosed"|"check", diagnosis}]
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
