ALTER TABLE "statuses" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "statuses" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;