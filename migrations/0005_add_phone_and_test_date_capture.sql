ALTER TABLE `leads` ADD COLUMN `phone` text;
--> statement-breakpoint
ALTER TABLE `assessment_results` ADD COLUMN `phone` text;
--> statement-breakpoint
ALTER TABLE `assessment_results` ADD COLUMN `test_date` text;
--> statement-breakpoint
ALTER TABLE `assessment_progress` ADD COLUMN `phone` text;
--> statement-breakpoint
ALTER TABLE `assessment_progress` ADD COLUMN `test_date` text;
