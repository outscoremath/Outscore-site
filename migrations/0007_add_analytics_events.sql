-- 0007_add_analytics_events.sql — Dec 17, 2026 (owner dashboard, Phase 4)
-- First-party analytics events for the owner dashboard: pageviews, clicks,
-- engagement seconds, and checkout-funnel steps. One row per event.
-- visitor_id is a random id stored in the visitor's browser (no personal data).
-- account_id is set only when the visitor is signed in.
-- This migration is applied automatically by db.ts on the next deploy.
CREATE TABLE `analytics_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`visitor_id` text NOT NULL,
	`session_id` text NOT NULL,
	`event` text NOT NULL,
	`path` text DEFAULT '/' NOT NULL,
	`label` text,
	`account_id` integer,
	`value` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `analytics_events_created_at_idx` ON `analytics_events` (`created_at`);
--> statement-breakpoint
CREATE INDEX `analytics_events_event_created_at_idx` ON `analytics_events` (`event`, `created_at`);
