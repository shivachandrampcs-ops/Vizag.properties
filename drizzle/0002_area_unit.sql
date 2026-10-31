CREATE TYPE "public"."area_unit" AS ENUM('sqft', 'sqyd');--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "area_unit" "area_unit" DEFAULT 'sqft' NOT NULL;