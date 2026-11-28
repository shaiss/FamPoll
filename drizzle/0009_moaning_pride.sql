CREATE TABLE "messenger_links" (
	"id" text PRIMARY KEY NOT NULL,
	"member_id" text NOT NULL,
	"psid" text NOT NULL,
	"page_id" text NOT NULL,
	"ref_nonce" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meta_webhook_events" (
	"id" text PRIMARY KEY NOT NULL,
	"event_key" text NOT NULL,
	"page_id" text NOT NULL,
	"psid" text NOT NULL,
	"kind" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "messenger_links" ADD CONSTRAINT "messenger_links_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "messenger_links_psid_page_unique" ON "messenger_links" USING btree ("psid","page_id");--> statement-breakpoint
CREATE UNIQUE INDEX "messenger_links_member_page_unique" ON "messenger_links" USING btree ("member_id","page_id");--> statement-breakpoint
CREATE UNIQUE INDEX "messenger_links_ref_nonce_unique" ON "messenger_links" USING btree ("ref_nonce");--> statement-breakpoint
CREATE INDEX "messenger_links_member_idx" ON "messenger_links" USING btree ("member_id");--> statement-breakpoint
CREATE UNIQUE INDEX "meta_webhook_events_event_key_unique" ON "meta_webhook_events" USING btree ("event_key");