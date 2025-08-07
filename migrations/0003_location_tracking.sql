-- Add new column to flyers table
ALTER TABLE "flyers" ADD COLUMN "codigo_campana" text;

-- Create new table for geolocation data
CREATE TABLE "locales_geo" (
  "id" serial PRIMARY KEY NOT NULL,
  "local_id" integer NOT NULL,
  "latitud" real NOT NULL,
  "longitud" real NOT NULL,
  "radio" integer NOT NULL DEFAULT 100,
  "created_at" timestamp DEFAULT now(),
  CONSTRAINT "locales_geo_local_id_fk" FOREIGN KEY ("local_id") REFERENCES "public"."locales"("id") ON DELETE no action ON UPDATE no action
);

-- Add new columns to escaneos table
ALTER TABLE "escaneos" ADD COLUMN "flyer_id" integer REFERENCES "public"."flyers"("id");
ALTER TABLE "escaneos" ADD COLUMN "local_id" integer REFERENCES "public"."locales"("id");
ALTER TABLE "escaneos" ADD COLUMN "latitud" real;
ALTER TABLE "escaneos" ADD COLUMN "longitud" real;
ALTER TABLE "escaneos" ADD COLUMN "precision" integer;
ALTER TABLE "escaneos" ADD COLUMN "local_confirmado" boolean DEFAULT false;
ALTER TABLE "escaneos" ADD COLUMN "metodo_identificacion" text;

-- Make flyer_local_id nullable (for campaign codes without specific local)
ALTER TABLE "escaneos" ALTER COLUMN "flyer_local_id" DROP NOT NULL;