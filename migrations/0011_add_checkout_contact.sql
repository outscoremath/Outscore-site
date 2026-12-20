-- 0011_add_checkout_contact.sql — Dec 20, 2026 (owner ruling, ~11:22 AM
-- live call): the /join checkout collects the buyer's mailing address
-- on the page, saved with the lead data (submitLead) and with the order
-- (createCheckoutSession), like the other fields.
ALTER TABLE leads ADD COLUMN address_street TEXT;-->> statement-breakpoint
ALTER TABLE leads ADD COLUMN address_city TEXT;-->> statement-breakpoint
ALTER TABLE leads ADD COLUMN address_state TEXT;-->> statement-breakpoint
ALTER TABLE leads ADD COLUMN address_zip TEXT;-->> statement-breakpoint
ALTER TABLE orders ADD COLUMN buyer_name TEXT;-->> statement-breakpoint
ALTER TABLE orders ADD COLUMN address_street TEXT;-->> statement-breakpoint
ALTER TABLE orders ADD COLUMN address_city TEXT;-->> statement-breakpoint
ALTER TABLE orders ADD COLUMN address_state TEXT;-->> statement-breakpoint
ALTER TABLE orders ADD COLUMN address_zip TEXT;-->> statement-breakpoint
