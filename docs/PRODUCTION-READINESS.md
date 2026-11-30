# Production-readiness runbook

## Implemented

- Protected UiPath proxy endpoint: `POST /uipath/jobs`.
- Safe readiness endpoint: `GET /ready` never reports secret values.
- Demo mode is the default (`UIPATH_ENABLED=false`).
- Docker image and compose definition use a read-only container filesystem.
- Job starts are rejected until required runtime configuration is present.
- Serverless demo packaging is available through `api/index.py` and
  `vercel.json`; it uses synthetic fixtures only and does not enable UiPath.

## Organisation-owned inputs still required

1. UiPath Automation Cloud production tenant, folder, robot, and license.
2. OAuth client with least-privilege scopes.
3. External secret vault and rotation owner.
4. Approved production data source and network allowlist.
5. Business owner, reviewer group, SLA, escalation, and rollback policy.
6. UAT sign-off and security/load/disaster-recovery results.

Switch `UIPATH_ENABLED=true` only after those approvals. The public demo never accepts production credentials or authorizes stock/ERP writes.
