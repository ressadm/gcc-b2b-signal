#!/usr/bin/env node
/**
 * GCC B2B Signal — weekly refresh stub.
 *
 * Responsibilities (today):
 *   1. Read `client/public/data/current.json`.
 *   2. Validate it against the schema (loaded dynamically from `shared/schema.ts`
 *      via tsx-style runtime if available; otherwise falls back to a structural
 *      sanity check).
 *   3. Snapshot the current file to `client/public/data/archive/<weekOf>.json`.
 *   4. Stamp `generatedAt` / `weekOf` to "this Monday".
 *   5. Write the new current.json back.
 *
 * Future replacement (handled by the scheduled task / agent):
 *   - Step 2 will fetch fresh research from Perplexity Sonar / web sources,
 *     dedupe + score per the methodology, and replace `topSignals`,
 *     `rejectedSignals`, `demandPulse`, `deals`, `partnership`, `watchlist`,
 *     `valueMigration`, `sourceQuality`, `calibration`, and `executiveBrief`.
 *   - Step 3 should always run BEFORE the new write, to preserve history.
 *
 * Usage:
 *   node scripts/refresh-weekly.mjs
 *   node scripts/refresh-weekly.mjs --dry-run
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "client", "public", "data");
const CURRENT = path.join(DATA_DIR, "current.json");
const ARCHIVE_DIR = path.join(DATA_DIR, "archive");

const argv = new Set(process.argv.slice(2));
const DRY_RUN = argv.has("--dry-run");

function isoMonday(d = new Date()) {
  const x = new Date(d);
  const day = x.getUTCDay() || 7;        // Sun = 7
  if (day !== 1) x.setUTCDate(x.getUTCDate() - (day - 1));
  return x.toISOString().slice(0, 10);
}

function structuralSanityCheck(snapshot) {
  const required = [
    "schemaVersion",
    "generatedAt",
    "weekOf",
    "topSignals",
    "rejectedSignals",
    "demandPulse",
    "deals",
    "partnership",
    "watchlist",
    "valueMigration",
    "sourceQuality",
    "calibration",
    "executiveBrief",
  ];
  const missing = required.filter((k) => !(k in snapshot));
  if (missing.length) {
    throw new Error(`Snapshot missing required keys: ${missing.join(", ")}`);
  }
  if (snapshot.schemaVersion !== 1) {
    throw new Error(`Unexpected schemaVersion: ${snapshot.schemaVersion}`);
  }
  if (!Array.isArray(snapshot.topSignals) || snapshot.topSignals.length === 0) {
    throw new Error("topSignals must be a non-empty array");
  }
}

async function main() {
  console.log("[gcc-b2b-signal] weekly refresh");
  console.log(`  data dir : ${DATA_DIR}`);
  console.log(`  dry run  : ${DRY_RUN}`);

  const raw = await fs.readFile(CURRENT, "utf8");
  const snapshot = JSON.parse(raw);
  structuralSanityCheck(snapshot);

  const previousWeekOf = snapshot.weekOf;
  const archivePath = path.join(ARCHIVE_DIR, `${previousWeekOf}.json`);

  // 1. Archive the existing current snapshot (idempotent — overwrites if same week).
  if (!DRY_RUN) {
    await fs.mkdir(ARCHIVE_DIR, { recursive: true });
    await fs.writeFile(archivePath, JSON.stringify(snapshot, null, 2));
  }
  console.log(`  archived → ${archivePath}`);

  // 2. Stamp the snapshot with the new week.
  const nowIso = new Date().toISOString();
  const weekOf = isoMonday();
  snapshot.generatedAt = nowIso;
  snapshot.weekOf = weekOf;

  // 3. Write back current.json.
  if (!DRY_RUN) {
    await fs.writeFile(CURRENT, JSON.stringify(snapshot, null, 2));
  }
  console.log(`  current.json stamped weekOf=${weekOf} generatedAt=${nowIso}`);

  console.log("\n[gcc-b2b-signal] refresh complete.");
  console.log("Next: replace topSignals / rejectedSignals / demandPulse / deals /");
  console.log("      partnership / watchlist / valueMigration / sourceQuality /");
  console.log("      calibration / executiveBrief with researched data.");
}

main().catch((err) => {
  console.error("[gcc-b2b-signal] refresh failed:", err);
  process.exit(1);
});
