CREATE TABLE "escaneos" (
	"id" serial PRIMARY KEY NOT NULL,
	"flyer_local_id" integer NOT NULL,
	"fecha" timestamp DEFAULT now(),
	"cliente_id" text,
	"user_agent" text,
	"ip" text
);
--> statement-breakpoint
CREATE TABLE "flyer_locales" (
	"id" serial PRIMARY KEY NOT NULL,
	"flyer_id" integer NOT NULL,
	"local_id" integer NOT NULL,
	"fecha_colocacion" timestamp DEFAULT now(),
	"cantidad" integer,
	"codigo" text NOT NULL,
	CONSTRAINT "flyer_locales_codigo_unique" UNIQUE("codigo")
);
--> statement-breakpoint
CREATE TABLE "flyers" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text,
	"promocion" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "locales" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"direccion" text,
	"contacto" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "escaneos" ADD CONSTRAINT "escaneos_flyer_local_id_flyer_locales_id_fk" FOREIGN KEY ("flyer_local_id") REFERENCES "public"."flyer_locales"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "flyer_locales" ADD CONSTRAINT "flyer_locales_flyer_id_flyers_id_fk" FOREIGN KEY ("flyer_id") REFERENCES "public"."flyers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "flyer_locales" ADD CONSTRAINT "flyer_locales_local_id_locales_id_fk" FOREIGN KEY ("local_id") REFERENCES "public"."locales"("id") ON DELETE no action ON UPDATE no action;