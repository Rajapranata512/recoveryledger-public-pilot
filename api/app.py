"""Small public mock API for the RecoveryLedger demo.

This API uses only synthetic fixtures. It never authorizes stock or ERP writes.
"""

import hashlib
import json
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from uipath_proxy import readiness, start_job

app = FastAPI(title="RecoveryLedger Demo API", version="1.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://rajapranata512.github.io",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["content-type"],
)

PUBLIC_FACTS = [
    {"source_dataset": "PNCP/Compras.gov.br official open data", "source_month": "2021-08", "source_hash": "922f733b72df98ab62d350bd3a45ea86103d39e68c0d19aee77fd5b928bc34a1", "procurement_id": "1527370600008202100017", "organization_id": "ORG-8e8fccf163dd0e64", "description": "Luva para procedimento não cirúrgico", "status": "Homologado", "quantity": 20, "unit_price": 1476.2, "total_value": 18399.43, "synthetic": False, "canExecuteStock": False},
    {"source_dataset": "PNCP/Compras.gov.br official open data", "source_month": "2021-08", "source_hash": "928c8b74cbcf3abb6842bc5d93cc4927d4027ff2f48d16b1ece8a5b707ade0c8", "procurement_id": "1604380600174202100007", "organization_id": "ORG-915e76732665d721", "description": "Alicate universal", "status": "Deserto", "quantity": 3, "unit_price": 53.7, "total_value": 70, "synthetic": False, "canExecuteStock": False},
    {"source_dataset": "PNCP/Compras.gov.br official open data", "source_month": "2021-08", "source_hash": "6381f7a8abc5c7055c53ddb22bd7bf08d8389bc324d0efdcc e4f8ced1d01118".replace(" ", ""), "procurement_id": "1601920600186202100003", "organization_id": "ORG-915e76732665d721", "description": "Filtro ar", "status": "Homologado", "quantity": 1, "unit_price": 22, "total_value": 4111, "synthetic": False, "canExecuteStock": False},
]


class ValidationRequest(BaseModel):
    case_id: str = Field(min_length=1)
    scenario_code: Literal[
        "PD-QTY-01", "PD-CAN-02", "PD-MUT-03", "PD-RPL-04", "PD-REJ-05", "PD-TMO-06"
    ]
    evidence_complete: bool = False
    integrity_ok: bool = True
    replay: bool = False


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "scope": "synthetic-read-only-demo"}

@app.get("/ready")
def ready() -> dict[str, object]:
    return readiness()

@app.get("/public-facts")
def public_facts() -> dict[str, object]:
    return {"mode": "public-facts", "synthetic": False, "source_dataset": "PNCP/Compras.gov.br official open data", "source_url": "https://www.gov.br/pncp/pt-br/acesso-a-informacao/dados-abertos", "manifest_sha256": "06e8f87b30f39952525492bd338ba56fb7d954dd6aef3f0904a46d0ffb84abb1", "row_count": 9697, "facts": PUBLIC_FACTS}

class UiPathJobRequest(BaseModel):
    process_key: str = Field(min_length=1)
    input_arguments: dict[str, object] = Field(default_factory=dict)

@app.post("/uipath/jobs", status_code=202)
async def create_uipath_job(request: UiPathJobRequest) -> dict[str, object]:
    return {"accepted": True, **await start_job(request.process_key, request.input_arguments)}

@app.get("/cases")
def cases() -> dict[str, object]:
    codes = ("PD-QTY-01", "PD-CAN-02", "PD-MUT-03", "PD-RPL-04", "PD-REJ-05", "PD-TMO-06")
    return {"mode": "synthetic-demo", "persistence": "stateless-demo", "cases": [{"case_id": f"RL-PNCP-{index:04d}", "scenario_code": code} for index, code in enumerate(codes, 1)]}

@app.get("/cases/{case_id}")
def case(case_id: str) -> dict[str, object]:
    return {"case_id": case_id, "mode": "synthetic-demo", "status": "available-for-validation", "source": "public-synthetic-fixture", "canExecuteStock": False}

@app.get("/audit/{audit_id}")
def audit(audit_id: str) -> dict[str, object]:
    return {"audit_id": audit_id, "mode": "synthetic-demo", "note": "Audit details are returned by POST /validate and retained in browser demo history; no company data is persisted."}

@app.post("/cases", status_code=201)
def create_case(request: ValidationRequest) -> dict[str, object]:
    return {"case_id": request.case_id, "scenario_code": request.scenario_code, "status": "received", "mode": "synthetic-demo", "persistence": "stateless-demo", "idempotency_key_present": False, "canExecuteStock": False}


@app.post("/validate")
def validate(request: ValidationRequest) -> dict[str, object]:
    if not request.integrity_ok:
        decision = "BLOCKED_INTEGRITY"
        case_status = "blocked"
    elif request.replay:
        decision = "REPLAY_REJECTED"
        case_status = "open"
    elif request.scenario_code in {"PD-QTY-01", "PD-CAN-02"} and not request.evidence_complete:
        decision = "Request evidence"
        case_status = "open"
    elif request.scenario_code == "PD-REJ-05":
        decision = "Reject correction"
        case_status = "open"
    elif request.scenario_code == "PD-TMO-06":
        decision = "Timed out and escalated"
        case_status = "escalated"
    else:
        decision = "Validated"
        case_status = "open"

    audit_source = json.dumps(request.model_dump(), sort_keys=True).encode("utf-8")
    audit_id = f"demo-{hashlib.sha256(audit_source).hexdigest()[:16]}"
    queue_side_effect = decision not in {"BLOCKED_INTEGRITY", "REPLAY_REJECTED"}

    return {
        "case_id": request.case_id,
        "scenario_code": request.scenario_code,
        "decision": decision,
        "case_status": case_status,
        "mode": "synthetic-demo",
        "audit_id": audit_id,
        "queue_side_effect": queue_side_effect,
        "task_side_effect": decision not in {"BLOCKED_INTEGRITY", "REPLAY_REJECTED", "Timed out and escalated"},
        "canExecuteStock": False,
        "companyImpactClaimed": False,
        "audit_record_created": True,
    }
