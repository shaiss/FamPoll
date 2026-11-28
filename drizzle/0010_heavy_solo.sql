DROP INDEX "messenger_links_member_idx";--> statement-breakpoint
ALTER TABLE "meta_webhook_events" ADD COLUMN "outbound_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "meta_webhook_events_received_at_idx" ON "meta_webhook_events" USING btree ("received_at");--> statement-breakpoint
CREATE INDEX "meta_webhook_events_outbound_psid_idx" ON "meta_webhook_events" USING btree ("page_id","psid","outbound_at");