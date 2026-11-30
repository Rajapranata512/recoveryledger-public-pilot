# RecoveryLedger Public-Data Pilot v1.1

<!-- Vercel uses the static/Other preset; the public demo API is served by api/index.js. -->

RecoveryLedger is a UiPath-orchestrated, public-data-backed evidence and exception-management pilot. It validates procurement evidence, routes uncertain cases to human review, prevents replay side effects, records timeout/error outcomes, and exports an auditable ledger for BI consumption.

## Public scope

- UiPath remains the orchestration layer.
- Python/SQL validation is deterministic for the published fixtures.
- All demo scenarios are read-only and keep `canExecuteStock=false`.
- Public evidence uses PNCP-derived facts and explicitly labelled synthetic overlays.
- SAP is documented as a bounded future read-only adapter; this release does not claim a live SAP OData connection.

## Contents

- `release/RecoveryLedger-v1.1-Public-Source.zip` - sanitized UiPath source package (flow/project files only; no bindings, tenant snapshots, or runtime logs).
- `release/RecoveryLedger-v1.1-Public-Source.sha256` - SHA-256 checksum for the public source package.
- `RecoveryLedger-Case-Study.md` - problem, controls, outcomes, and claim boundaries.
- `RecoveryLedger-Architecture.md` - system and data-flow architecture.
- `RecoveryLedger-Demo-Script.md` - 3-5 minute demonstration script.
- `SAP-Integration-Boundary.md` - read-only SAP adapter boundary and limitations.
- `Project-Documentation.md` - project governance and release documentation.
- `api/` - synthetic FastAPI validation service and tests.
- `fixtures/official-uat.json` - six public UAT fixture examples.
- `.github/workflows/ci.yml` - automated API tests, compile check, and safety boundary check.
- `docs/PRODUCTION-READINESS.md` - protected UiPath proxy and go-live gates.

## Quick start: public demo API

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r api/requirements.txt
uvicorn api.app:app --reload
```

Open `http://127.0.0.1:8000/docs`, or run:

```powershell
python -m pytest api -q
```

### Public serverless deployment (optional)

The API is also packaged for a serverless deployment. Import this repository
into a Vercel project; `api/index.py` exposes the FastAPI app and `vercel.json`
selects the Python runtime. No environment variables are required for the
synthetic demo. The endpoint remains read-only and CORS is limited to the
published GitHub Pages origin plus local development origins.

After deployment, test the public endpoint with:

```powershell
Invoke-RestMethod -Method Post -Uri "https://<your-function-domain>/api/validate" `
  -ContentType "application/json" `
  -Body '{"case_id":"demo-001","scenario_code":"PD-QTY-01"}'
```

This serverless path does not connect to UiPath, SAP, or company data. The
protected `/uipath/jobs` bridge remains disabled unless an organisation-owned
backend supplies approved secrets.

The API accepts only the six synthetic scenario codes. It always returns `canExecuteStock: false` and does not connect to SAP, an ERP, or a production database. To use the endpoint from UiPath, configure an HTTP Request activity against the local or organisation-approved API URL and keep the connection read-only.

## UiPath production bridge

`POST /uipath/jobs` is a backend-only proxy. It is disabled by default and reads `UIPATH_*` values from a deployment secret store. The browser never receives the client secret. See `api/.env.example`, `docker-compose.yml`, and `docs/PRODUCTION-READINESS.md` before any organisation-approved pilot.

## Verification snapshot

- 6 UAT fixtures represented.
- 9,697 public-data cases and 58,182 synthetic scenarios.
- QA failures: 0 in the published verification snapshot.
- Node regression: 5/5 test files passed.
- Package verifier and public-pilot verifier passed.

## Reproducibility

The public source ZIP contains the flow/project files needed to inspect the automation. The complete locally verified evidence archive remains a local handoff artifact and is not uploaded because it contains internal runtime metadata. Do not add credentials, tokens, cookies, private SAP endpoints, or production data to this repository.

## Disclaimer

This is a portfolio/sandbox implementation, not a production ERP integration or a measured company pilot. Claims of business impact require a separate organisation-approved pilot with baseline and assisted observations.

