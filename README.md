# Sandbox Apps & Registry

Official Sandbox DLCs and the community Discover catalog for [Sandbox](https://github.com/Aretaxia/sandbox-desktop).

## Structure
- `apps/` — Official first-party Sandbox DLCs (e.g. `apps/sandbox-design`)
- `registry/` — One JSON metadata file per Discover listing (`<extension-id>.json`)
- `scripts/` — Validation and `catalog.json` generator
- `.github/workflows/` — Automated PR validation, `catalog-dist` publishing, and app tarball releases

## Local Development With Base Sandbox
1. Build `catalog.json`:
   ```sh
   node scripts/validate-catalog.mjs && node scripts/build-catalog.mjs
   ```
2. Start Base Sandbox with:
   ```sh
   SANDBOX_CATALOG_URL=/path/to/sandbox-apps/catalog.json vp run dev
   ```
   Base Sandbox will automatically resolve `subpath` entries directly against your local `sandbox-apps` checkout for instant iteration.

## Submitting a Community Extension
1. Host your extension in your own public GitHub repository with a valid `sandbox-extension.json`.
2. Add `registry/<your-extension-id>.json` pinned to a release `.tgz` (`sha256-...`) or a 40-character `commitSha`.
3. Open a Pull Request here — CI validates your manifest and merges automatically into `catalog-dist/catalog.json`.
