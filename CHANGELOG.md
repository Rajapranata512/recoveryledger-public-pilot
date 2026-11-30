# Changelog

## v1.1.0 - Public pilot package

- Published sanitized UiPath flow source and architecture documentation.
- Added a synthetic FastAPI validation endpoint for public demonstrations.
- Added tests for request-evidence, blocked-integrity, and replay-rejection paths.
- Preserved the read-only boundary: `canExecuteStock=false`.
- SAP remains a future read-only adapter; no live SAP endpoint or credential is included.
# v1.1.2 — Serverless demo packaging

- Added Vercel-compatible FastAPI entrypoint and `vercel.json`.
- Added CORS allowlist for the public GitHub Pages origin and local development.
- Added deterministic demo audit IDs and explicit queue/task side-effect flags.
- Added timeout/replay and reproducibility tests; API suite now passes 7 tests.
- UiPath proxy remains disabled by default; no SAP, ERP, company data, or secrets are included.

