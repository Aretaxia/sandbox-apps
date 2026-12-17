#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const registryDir = path.join(rootDir, "registry");
const outPath = path.join(rootDir, "catalog.json");

const files = fs
  .readdirSync(registryDir)
  .filter((name) => name.endsWith(".json"))
  .toSorted((a, b) => a.localeCompare(b));

const tierRank = { official: 0, verified: 1, community: 2 };

const entries = files
  .map((file) => JSON.parse(fs.readFileSync(path.join(registryDir, file), "utf8")))
  .toSorted((a, b) => {
    const rankDiff = (tierRank[a.tier] ?? 9) - (tierRank[b.tier] ?? 9);
    if (rankDiff !== 0) return rankDiff;
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

const document = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  entries,
};

fs.writeFileSync(outPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
console.log(`Built catalog.json with ${entries.length} entries.`);
