#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const registryDir = path.join(rootDir, "registry");

const ID_RE = /^[a-z0-9][a-z0-9._-]*$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const SHA256_RE = /^sha256-(?:[a-f0-9]{64}|[A-Za-z0-9+/=]{43,44})$/i;
const COMMIT_RE = /^[a-f0-9]{40}$/i;
const VALID_TIERS = new Set(["official", "verified", "community"]);

const files = fs.readdirSync(registryDir).filter((name) => name.endsWith(".json"));
const seenIds = new Set();
let errors = 0;

function fail(file, message) {
  console.error(`[${file}] ${message}`);
  errors += 1;
}

for (const file of files) {
  const fullPath = path.join(registryDir, file);
  let entry;
  try {
    entry = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (error) {
    fail(file, `Invalid JSON: ${error.message}`);
    continue;
  }

  if (file !== `${entry.id}.json`) {
    fail(file, `Filename must match id "${entry.id}.json"`);
  }
  if (!entry.id || !ID_RE.test(entry.id)) {
    fail(file, `Invalid extension id "${entry.id}"`);
  }
  if (seenIds.has(entry.id)) {
    fail(file, `Duplicate extension id "${entry.id}"`);
  }
  seenIds.add(entry.id);

  if (!VALID_TIERS.has(entry.tier)) {
    fail(file, `Invalid tier "${entry.tier}"`);
  }
  if (entry.id.startsWith("sandbox.") && entry.tier !== "official") {
    fail(file, `The "sandbox.*" namespace is reserved for official extensions`);
  }
  if (!entry.version || !SEMVER_RE.test(entry.version)) {
    fail(file, `Invalid semver "${entry.version}"`);
  }
  if (!Array.isArray(entry.permissions)) {
    fail(file, `"permissions" must be an array`);
  }
  if (!entry.source || typeof entry.source !== "object") {
    fail(file, `Missing "source" object`);
    continue;
  }
  if (entry.source.type === "tarball") {
    if (!/^https:\/\//i.test(entry.source.url ?? "")) {
      fail(file, `tarball source.url must be https://`);
    }
    if (!SHA256_RE.test(entry.source.integrity ?? "")) {
      fail(file, `tarball source.integrity must be sha256-<hex|base64>`);
    }
  } else if (entry.source.type === "git") {
    if (!COMMIT_RE.test(entry.source.commitSha ?? "")) {
      fail(file, `git source.commitSha must be a 40-character commit SHA (never a branch name)`);
    }
  } else if (entry.source.type === "manifest") {
    if (!/^https:\/\//i.test(entry.source.manifestUrl ?? "")) {
      fail(file, `manifest source.manifestUrl must be https://`);
    }
  } else {
    fail(file, `Unsupported remote catalog source.type "${entry.source.type}"`);
  }
}

if (errors > 0) {
  process.exit(1);
}
console.log(`Validated ${files.length} registry entries successfully.`);
