-- 0003: mobile-number login, optional email, password recovery, commercial land.
-- Additive and idempotent: safe to re-run; nothing is dropped, renamed or
-- rewritten. Existing emails, phones and password hashes are not modified.
ALTER TYPE "public"."property_type" ADD VALUE IF NOT EXISTS 'commercial_land';--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "auth_rate_limits" (
	"key" varchar(100) PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"reset_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"builder_id" integer NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"used_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "builders" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "mobile_e164" varchar(13);--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "session_version" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "password_reset_tokens_token_hash_idx" ON "password_reset_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "password_reset_tokens_builder_idx" ON "password_reset_tokens" USING btree ("builder_id");--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "builders" ADD CONSTRAINT "builders_mobile_e164_unique" UNIQUE("mobile_e164");
EXCEPTION
  WHEN duplicate_object OR duplicate_table THEN NULL;
END $$;--> statement-breakpoint
-- Back-fill the login mobile for existing sellers (idempotent).
-- Copies a normalised form of the EXISTING phone into the NEW column only when
-- the phone is unambiguously an Indian mobile number (10 digits starting 6-9,
-- optionally prefixed by 91 / +91) used by exactly one account and not already
-- claimed. Numbers with a leading 0 are skipped: they cannot be told apart from
-- landlines with an STD code (e.g. 0891-2xxxxxx). "phone" itself is never
-- changed. Accounts that do not qualify keep mobile_e164 = NULL and continue
-- to log in with their email.
WITH digits AS (
  SELECT id, regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') AS d
  FROM "builders"
),
norm AS (
  SELECT id,
         CASE
           WHEN d ~ '^[6-9][0-9]{9}$'   THEN '+91' || d
           WHEN d ~ '^91[6-9][0-9]{9}$' THEN '+' || d
         END AS m
  FROM digits
),
single AS (
  SELECT m FROM norm WHERE m IS NOT NULL GROUP BY m HAVING count(*) = 1
)
UPDATE "builders" b
SET "mobile_e164" = n.m
FROM norm n
JOIN single s ON s.m = n.m
WHERE b.id = n.id
  AND b."mobile_e164" IS NULL
  AND NOT EXISTS (SELECT 1 FROM "builders" o WHERE o."mobile_e164" = n.m);
