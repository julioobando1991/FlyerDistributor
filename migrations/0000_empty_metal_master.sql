CREATE TABLE "analytics_event" (
	"id" serial PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"details" jsonb NOT NULL,
	"page" text NOT NULL,
	"ip" text,
	"user_agent" text,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"duration" integer
);
--> statement-breakpoint
CREATE TABLE "contact_inquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"company" text,
	"business_type" text NOT NULL,
	"flyer_quantity" text NOT NULL,
	"message" text,
	"created_at" timestamp DEFAULT now(),
	"contacted" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
