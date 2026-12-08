CREATE TABLE "labels" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "labels_to_tasks" (
	"label_id" integer,
	"task_id" integer,
	CONSTRAINT "labels_to_tasks_pkey" PRIMARY KEY("label_id","task_id")
);
--> statement-breakpoint
ALTER TABLE "labels_to_tasks" ADD CONSTRAINT "labels_to_tasks_label_id_labels_id_fkey" FOREIGN KEY ("label_id") REFERENCES "labels"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "labels_to_tasks" ADD CONSTRAINT "labels_to_tasks_task_id_tasks_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE;