import pytest
from uipath_proxy import UiPathConfig, readiness, start_job

def test_proxy_is_disabled_by_default(monkeypatch):
    monkeypatch.setattr(UiPathConfig, "enabled", False)
    assert readiness()["mode"] == "demo-only"
    assert readiness()["secrets_present"] is False

@pytest.mark.anyio
async def test_job_start_requires_configuration(monkeypatch):
    monkeypatch.setattr(UiPathConfig, "enabled", False)
    with pytest.raises(RuntimeError, match="not configured"):
        await start_job("demo-process", {"case_id":"demo-001"})
