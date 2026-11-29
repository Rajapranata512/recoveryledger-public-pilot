"""Protected UiPath Orchestrator proxy; disabled unless explicitly configured."""
import os
from typing import Any
import httpx

class UiPathConfig:
    enabled = os.getenv("UIPATH_ENABLED", "false").lower() == "true"
    orchestrator_url = os.getenv("UIPATH_ORCHESTRATOR_URL", "").rstrip("/")
    tenant = os.getenv("UIPATH_TENANT", "")
    folder = os.getenv("UIPATH_FOLDER", "")
    client_id = os.getenv("UIPATH_CLIENT_ID", "")
    client_secret = os.getenv("UIPATH_CLIENT_SECRET", "")
    @classmethod
    def ready(cls) -> bool:
        return cls.enabled and all([cls.orchestrator_url, cls.tenant, cls.folder, cls.client_id, cls.client_secret])

def readiness() -> dict[str, Any]:
    return {"enabled": UiPathConfig.enabled, "configured": UiPathConfig.ready(), "mode": "uipath-proxy" if UiPathConfig.ready() else "demo-only", "secrets_present": False}

async def start_job(process_key: str, input_arguments: dict[str, Any]) -> dict[str, Any]:
    if not UiPathConfig.ready():
        raise RuntimeError("UiPath proxy is not configured; demo mode remains active")
    token_url = os.getenv("UIPATH_TOKEN_URL", "https://cloud.uipath.com/identity_/connect/token")
    jobs_path = os.getenv("UIPATH_JOBS_PATH", "/odata/Jobs/UiPath.Server.Configuration.OData.StartJobs")
    async with httpx.AsyncClient(timeout=20) as client:
        token_response = await client.post(token_url, data={"grant_type":"client_credentials","client_id":UiPathConfig.client_id,"client_secret":UiPathConfig.client_secret,"scope":"OR.Jobs"})
        token_response.raise_for_status()
        token = token_response.json()["access_token"]
        response = await client.post(f"{UiPathConfig.orchestrator_url}{jobs_path}", headers={"Authorization":f"Bearer {token}","X-UIPATH-TenantName":UiPathConfig.tenant,"X-UIPATH-OrganizationUnitId":UiPathConfig.folder}, json={"startInfo":{"ReleaseKey":process_key,"InputArguments":input_arguments}})
        response.raise_for_status()
        body = response.json()
        return {"job_id": body.get("Id"), "state": body.get("State", "Pending"), "read_only": True}
