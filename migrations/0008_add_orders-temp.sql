-- 0008_add_orders.sql — Phase 3 checkout (Stripe Checkout, test-first) — 2026-12-17.
-- One row per purchase (and per started Stripe Checkout session, status
-- 'checkout_started'). The owner acts on these rows in the Academy Instructor
-- view: buyer email, product, plan, purchase date, scope, trial end and next
-- renewal date. The Academy is a separate system; there is no automatic
-- entitlement from this table.
CREATE TABLE `orders` (
  `id` text PRIMARY KEY NOT NULL,
  `created_at` integer NOT NULL,
  `buyer_email` text NOT NULL,
  `product` text NOT NULL,
  `product_label` text,
  `plan` text,
  `scope` text NOT NULL,
  `amount_cents` integer NOT NULL,
  `currency` text NOT NULL DEFAULT 'usd',
  `status` text NOT NULL DEFAULT 'checkout_started',
  `stripe_session_id` text,
  `stripe_subscription_id` text,
  `stripe_customer_id` text,
  `trial_end` integer,
  `next_renewal` integer,
  `cancelled_at` integer
);
-->> statement-breakpoint
CREATE INDEX `orders_buyer_email_idx` ON `orders` (`buyer_email`);
-->> statement-breakpoint
CREATE INDEX `orders_status_idx` ON `orders` (`status`);
-->> statement-breakpoint
CREATE INDEX `orders_created_at_idx` ON `orders` (`created_at`);
-->> statement-breakpoint
CREATE INDEX `orders_stripe_session_id_idx` ON `orders` (`stripe_session_id`);
