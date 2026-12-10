DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  test_date TEXT,
  source TEXT,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE assessment_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  score INTEGER NOT NULL,
  missed_rules TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
