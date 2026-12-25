# Portable Engineering Harness Blueprint — Root Rules

Before doing any work in this repository, read `engineering-harness-blueprint/AGENTS.md` and `engineering-harness-blueprint/BLUEPRINT_STATUS.yaml` (sole source of truth for version and status).

## INVIOLABLE COMPLETION GATE

**NO task, update, or propagation is complete** until `node scripts/verify-all.mjs` exits `0`.

Specifically:
1. **No half-done skill installs:** Adding a skill name to `skills-registry.v1.json` or `roles-catalog.json` is **NOT** done. Every skill referenced in any pillar or registry MUST be physically downloaded and installed at its exact `installed_path` with real content (`>= 100` bytes).
2. **If `node scripts/verify-all.mjs` fails, STOP and fix the root cause** — never skip, silence, or declare work finished before all checks pass (`verify-blueprint.mjs`, `test-v1-hardening.mjs`, `verify-phase-a.mjs`, and full `skills-registry.v1.json` physical check).
3. Always verify the real target directory path exists on disk before running any update.
4. **`git push --no-verify` and `git commit --no-verify` are strictly prohibited.** Never bypass local Git hooks under any circumstances; fix the failing check instead.
