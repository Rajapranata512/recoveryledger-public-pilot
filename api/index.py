"""Vercel serverless entrypoint for the public RecoveryLedger API."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import app

__all__ = ["app"]
