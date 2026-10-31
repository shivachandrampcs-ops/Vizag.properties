-- Idempotent: safe if the type or column already exists (e.g. a database
-- that was synced with drizzle-kit push). Additive only - no data changes.
DO $$ BEGIN
  CREATE TYPE "public"."area_unit" AS ENUM('sqft', 'sqyd');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN IF NOT EXISTS "area_unit" "area_unit" DEFAULT 'sqft' NOT NULL;
