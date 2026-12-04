from fastapi.testclient import TestClient

from app import app


client = TestClient(app)


def test_qty_requests_evidence_without_stock_authority():
    response = client.post(
        "/validate",
        json={"case_id": "demo-001", "scenario_code": "PD-QTY-01"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["decision"] == "Request evidence"
    assert body["canExecuteStock"] is False


def test_mutation_stops_before_side_effect():
    body = client.post(
        "/validate",
        json={
            "case_id": "demo-003",
            "scenario_code": "PD-MUT-03",
            "integrity_ok": False,
        },
    ).json()
    assert body["decision"] == "BLOCKED_INTEGRITY"
    assert body["canExecuteStock"] is False


def test_replay_is_rejected():
    body = client.post(
        "/validate",
        json={
            "case_id": "demo-004",
            "scenario_code": "PD-RPL-04",
            "replay": True,
        },
    ).json()
    assert body["decision"] == "REPLAY_REJECTED"
    assert body["queue_side_effect"] is False
    assert body["task_side_effect"] is False


def test_timeout_escalates_without_orphan_task():
    body = client.post(
        "/validate",
        json={"case_id": "demo-006", "scenario_code": "PD-TMO-06"},
    ).json()
    assert body["decision"] == "Timed out and escalated"
    assert body["case_status"] == "escalated"
    assert body["task_side_effect"] is False


def test_response_is_reproducible_and_marked_synthetic():
    payload = {"case_id": "demo-001", "scenario_code": "PD-QTY-01"}
    first = client.post("/validate", json=payload).json()
    second = client.post("/validate", json=payload).json()
    assert first["audit_id"] == second["audit_id"]
    assert first["mode"] == "synthetic-demo"
    assert first["companyImpactClaimed"] is False

def test_case_contract_is_explicitly_read_only():
    response = client.get("/cases")
    assert response.status_code == 200
    body = response.json()
    assert body["persistence"] == "stateless-demo"
    assert len(body["cases"]) == 6

def test_case_and_audit_lookup_do_not_claim_company_data():
    case_body = client.get("/cases/WEB-DEMO-001").json()
    audit_body = client.get("/audit/demo-example").json()
    assert case_body["canExecuteStock"] is False
    assert case_body["source"] == "public-synthetic-fixture"
    assert "no company data" in audit_body["note"]

def test_case_intake_contract():
    response = client.post("/cases", json={"case_id": "WEB-DEMO-002", "scenario_code": "PD-CAN-02"})
    assert response.status_code == 201
    assert response.json()["status"] == "received"
    assert response.json()["persistence"] == "stateless-demo"

def test_public_facts_are_real_and_separate_from_synthetic_controls():
    body = client.get("/public-facts").json()
    assert body["mode"] == "public-facts"
    assert body["synthetic"] is False
    assert body["row_count"] == 9697
    assert body["facts"][0]["canExecuteStock"] is False
    assert body["facts"][0]["source_dataset"].startswith("PNCP/")
