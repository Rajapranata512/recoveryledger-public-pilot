# RecoveryLedger v1.1 — Architecture

```text
PNCP public archives
        |
        v
Python ingestion -> manifest / SHA-256 / quarantine
        |
        v
SQL + DuckDB/Parquet curated facts
        |
        +--> synthetic UAT overlay (label + seed + source lineage)
        |
        v
UiPath Studio Web / Orchestrator
  Manual trigger
        -> PNCP Public Fact Validator
        -> Validation Gate
           |-- Blocked -> Decision Ledger / Data Fabric (no queue/task)
           |-- Validated -> Queue sandbox
                         -> Human review / Action Center
                         -> Request evidence / Reject / Timeout / Error
                         -> Decision Ledger / Data Fabric
        |
        v
Power BI: coverage, readiness, human review, UAT outcomes
```

Optional SAP extension (read-only, not required for the public-data pilot):

```text
SAP S/4HANA OData/Fiori (reachable gateway required)
        -> UiPath SAP OData connection
        -> read-only Validation Gate input
        -> Data Fabric decision ledger
```

The student SAP GUI session is not an HTTP/OData endpoint. Until a reachable gateway or BTP Cloud Connector is provisioned, the extension remains a documented prototype and does not alter the pilot release boundary.

Safety boundary: every demo scenario keeps `canExecuteStock=false`, `caseClosed=false` unless a separately evidenced policy permits closure, and synthetic overlays never overwrite public facts.

