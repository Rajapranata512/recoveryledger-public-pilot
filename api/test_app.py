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
