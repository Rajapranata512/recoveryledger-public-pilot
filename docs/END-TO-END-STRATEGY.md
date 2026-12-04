# RecoveryLedger end-to-end web strategy

## Product boundary

RecoveryLedger is a public, read-only evidence-recovery web application. The current deployment is intentionally self-service and synthetic: visitors can submit one of six fixtures, receive a deterministic decision, inspect the audit identifier, and verify that no stock or ERP action is authorized.

The application must not imply SAP or company production connectivity until an organisation supplies an approved read-only data source, identity model, retention policy, and operating owner.

## Target architecture

```text
Browser UI
  -> serverless API (validation contract)
  -> deterministic validation engine
  -> audit/ledger persistence (production phase)
  -> read-only analytics and evidence exports
```

### Current public slice

- Frontend: static Operations Console on Vercel/GitHub Pages.
- API: Node serverless fallback with `/health`, `/ready`, `/cases`, `/validate`, and `/audit` contracts.
- Validation: six official synthetic fixtures; all paths return `canExecuteStock=false`.
- Browser audit history: local-only, explicitly labelled as demo storage.
- UiPath: evidence and adapter boundary; no public token or SAP credential is exposed.
- Intake lifecycle: browser sends an idempotency key to `POST /cases`, then calls `POST /validate`; the returned audit result is stored locally for review.

### Production evolution (requires separate approval)

1. Replace browser-local history with Postgres/Supabase or another approved database.
2. Add identity and roles: analyst, reviewer, supervisor, administrator.
3. Add server-side idempotency keys, rate limits, structured logs, retention, and backups.
4. Add a queue worker only behind an authenticated backend; keep blocked and replay paths side-effect free.
5. Add monitoring, alerting, error budgets, and a rollback procedure.
6. Run security review, load test, UAT, data-owner approval, and a measured pilot before any enterprise claim.

## API contract

| Method | Route | Purpose | Current boundary |
|---|---|---|---|
| GET | `/api/health` | liveness | public demo |
| GET | `/api/ready` | integration readiness | UiPath proxy disabled unless configured |
| GET | `/api/cases` | fixture catalog | synthetic, stateless |
| POST | `/api/cases` | accept a case reference | synthetic, no persistence |
| POST | `/api/validate` | deterministic decision | read-only; no ERP write |
| GET | `/api/cases/{id}` | case lookup contract | synthetic availability response |
| GET | `/api/audit/{id}` | audit lookup contract | response points to browser history in demo |

## Acceptance gates for the web product

- A visitor can submit each six fixture codes without credentials.
- The response shows decision, case status, audit ID, queue/task side-effect flags, and `canExecuteStock=false`.
- PD-MUT-03 stops before queue/task; PD-RPL-04 has no second side effect; PD-TMO-06 is escalated.
- Invalid scenario input returns a 422 response.
- Browser history can be cleared and contains no secret or company identifier.
- API tests, syntax checks, secret scan, and deployment smoke test pass.
- Production mode is not enabled by environment variable alone; it requires the controls and approvals above.
