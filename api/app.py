"""Small public mock API for the RecoveryLedger demo.

This API uses only synthetic fixtures. It never authorizes stock or ERP writes.
"""

from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel, Field
from uipath_proxy import readiness, start_job

app = FastAPI(title="RecoveryLedger Demo API", version="1.1.0")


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

class UiPathJobRequest(BaseModel):
    process_key: str = Field(min_length=1)
    input_arguments: dict[str, object] = Field(default_factory=dict)

@app.post("/uipath/jobs", status_code=202)
async def create_uipath_job(request: UiPathJobRequest) -> dict[str, object]:
    return {"accepted": True, **await start_job(request.process_key, request.input_arguments)}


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

    return {
        "case_id": request.case_id,
        "scenario_code": request.scenario_code,
        "decision": decision,
        "case_status": case_status,
        "canExecuteStock": False,
        "companyImpactClaimed": False,
        "audit_record_created": True,
    }
