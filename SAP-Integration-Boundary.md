# SAP integration extension — RecoveryLedger v1.1

## Scope

This is a separate, read-only extension. RecoveryLedger v1.1 remains a public-data simulation; the SAP layer consumes redacted PR read-back evidence and returns a readiness decision. It does not create a PO, goods receipt, invoice, payment, stock adjustment, or ERP correction.

## Architecture

```text
SAP S/4HANA sandbox read-back (ME53N/OData later)
          |
          v
redacted PR item + evidence_id
          |
          v
Python SAP readiness adapter
  - lineage gate
  - source-of-supply completeness
  - account/quantity consistency
  - synthetic vs observed label
          |
          v
UiPath human-review route / Data Fabric ledger
          |
          v
Power BI readiness and evidence views
```

## Implemented now

- A deterministic adapter at `RecoveryLedger-Pilot/sap-extension/p2p_readiness.py`.
- Four tests covering observed blocked, synthetic human-approval, missing lineage, and no-write guardrails.
- Existing SAP portfolio fixture and validator pass: 2 records and 10 evaluation cases.
- Output always includes `canExecuteStock=false`, `write_authorized=false`, `companyImpactClaimed=false`, and a read-only claim boundary.
- Student practice-system access was activated on 2026-11-27 for **Hands-on Practice for Business Processes in SAP S/4HANA Sourcing & Procurement** (SAP S/4HANA 2023, system S4500). The portal showed access available until 2026-12-05 and provided a setup guide. The guide remains in Downloads; credentials are not copied into source, logs, or the release package.
- Setup-guide metadata is available for a manual connection, but internal hostnames, client details, user patterns, and training credentials are intentionally excluded from this public repository. A learning-system session must be opened first; UiPath Integration Service also requires a reachable endpoint, so the Fiori/HTTP URL shown by the opened session must be entered manually.
- Live student session verified on 2026-11-28: the remote SAP GUI displayed a purchase requisition (`10000578`) with procurement items, quantities, plants, and delivery dates. This confirms the S4500 P2P training data is reachable; it is not production data and no change was submitted.

## One-to-two-week extension plan

1. **Days 1–2:** agree SAP sandbox read-only fields and evidence IDs; no production credentials.
2. **Days 3–4:** add a redacted CSV/OData import adapter and schema contract tests.
3. **Days 5–6:** connect UiPath to the adapter output; route `BLOCKED` to human review.
4. **Days 7–8:** add replay, mutation, timeout, and SAP-connection-error tests.
5. **Days 9–10:** refresh Power BI, capture runtime evidence, and package the extension.

## Completion boundary

The extension may be described as a **SAP read-only readiness prototype**. It must not be described as a live Joule deployment or production ERP integration until a separately authorized sandbox run produces runtime evidence.

