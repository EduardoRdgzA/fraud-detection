import json
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Make `api` and `src` importable the same way uvicorn does (cwd = backend/).
BACKEND_DIR = Path(__file__).parent
sys.path.insert(0, str(BACKEND_DIR))

from api.main import app  # noqa: E402

NON_FEATURE_KEYS = {"y_prob", "y_true", "label"}


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="session")
def example_features():
    """A complete, valid 30-feature payload taken from the first bundled case."""
    cases = json.loads((BACKEND_DIR / "models" / "example_cases.json").read_text())
    case = cases[0]
    return {k: v for k, v in case.items() if k not in NON_FEATURE_KEYS}
