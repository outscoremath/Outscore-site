ALTER TABLE `assessment_results` ADD COLUMN `fix_list` text;
--> statement-breakpoint
CREATE TABLE `assessment_progress` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`answers` text NOT NULL,
	`current` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `assessment_progress_email_unique` ON `assessment_progress` (`email`);
