CREATE TABLE "guides" (
	"id" text PRIMARY KEY NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"category" text NOT NULL,
	"difficulty" text NOT NULL,
	"time_estimate" text NOT NULL,
	"model_path" text NOT NULL,
	"parts" jsonb NOT NULL,
	"tools" jsonb NOT NULL,
	"overview" jsonb NOT NULL,
	"explode" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "steps" (
	"guide_id" text NOT NULL,
	"position" integer NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"tools" jsonb NOT NULL,
	"highlight" jsonb NOT NULL,
	"camera_position" jsonb,
	"camera_target" jsonb,
	"fallback_image" text NOT NULL,
	CONSTRAINT "steps_guide_id_position_pk" PRIMARY KEY("guide_id","position")
);
--> statement-breakpoint
ALTER TABLE "steps" ADD CONSTRAINT "steps_guide_id_guides_id_fk" FOREIGN KEY ("guide_id") REFERENCES "public"."guides"("id") ON DELETE cascade ON UPDATE no action;