#!/usr/bin/env node
/**
 * Build-time migration GUARD (read-only).
 *
 * Why this exists
 * ---------------
 * `npm run build` previously ran `node scripts/db/migrate-existing-db.mjs --apply`
 * which executed DDL against whatever database `DATABASE_URL` pointed at. That
 * meant a Vercel Preview deploy (or any branch build) could silently migrate a
 * production database. Building is now strictly read-only.
 *
 * What it does
 * ------------
 *   1. No `DATABASE_URL`  -> skip (local builds without a database keep working).
 *   2. Connects and runs the migration runner in DRY-RUN mode (never writes),
 *      then:
 *        - database reachable & up to date  -> continue the build;
 *        - database unreachable             -> FAIL the build loudly;
 *        - migrations pending               -> print exactly what is pending and
 *                                              FAIL, so a human runs
 *                                              `npm run db:migrate:existing`
 *                                              as a deliberate, backed-up step.
 *
 *        Set BUILD_ALLOW_PENDING_MIGRATIONS=true to downgrade the "pending"
 *        case to a warning (schema is additive/idempotent). This is an explicit
 *        opt-in env var and is intentionally NOT documented for production.
 *
 * The authoritative, non-dry-run plan is printed by:
 *     npm run db:migrate:existing:dry
 * and applied by:
 *     npm run db:migrate:existing
 */

import "dotenv/config";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runner = path.join(__dirname, "migrate-existing-db.mjs");

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[build] DATABASE_URL is not set - skipping migration check.");
  process.exit(0);
}

const allowPending = process.env.BUILD_ALLOW_PENDING_MIGRATIONS === "true";

// Dry run. The runner only writes when --apply is passed, which is the core
// safety property this guard relies on: a build can never migrate a database.
const result = spawnSync(process.execPath, [runner], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) {
  console.error(`[build] Could not run the migration check: ${result.error.message}`);
  process.exit(1);
}

if (result.status !== 0) {
  console.error(
    "\n[build] Migration check failed. The database is unreachable or is not in a " +
      "state this build can verify. Fix the database connection and rebuild."
  );
  process.exit(1);
}

// The runner prints "Nothing to do - the database is already up to date." when
// there is nothing pending, and "Dry run only. Re-run with --apply ..." when a
// migration is waiting. We never have the runner's stdout in a variable because
// it is inherited, so re-run the *plan* check cheaply by asking for it again is
// wasteful. Instead the runner exits 0 in both cases, so detect "pending" from
// its own wording via a second, quiet dry run capturing output.
const quiet = spawnSync(process.execPath, [runner], {
  encoding: "utf8",
  env: process.env,
});

const out = `${quiet.stdout ?? ""}${quiet.stderr ?? ""}`;
const pending = /Re-run with --apply/i.test(out);

if (!pending) {
  console.log("[build] Database schema is up to date. Continuing.");
  process.exit(0);
}

const message =
  "[build] The database has PENDING migrations. Building does not apply them " +
  "(builds must never modify a database).\n" +
  "        Apply them deliberately, after a backup:\n" +
  "            npm run db:migrate:existing:dry   # review the plan\n" +
  "            pg_dump \"$DATABASE_URL\" > backup.sql\n" +
  "            npm run db:migrate:existing       # apply\n" +
  "        Then rebuild.";

if (allowPending) {
  console.warn(`${message}\n        BUILD_ALLOW_PENDING_MIGRATIONS=true - continuing anyway.`);
  process.exit(0);
}

console.error(message);
process.exit(1);
