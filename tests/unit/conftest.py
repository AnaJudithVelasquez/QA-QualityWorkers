import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest


# Ubicación del repositorio original de CampoClaro.
QA_ROOT = Path(__file__).resolve().parents[2]

CAMPOCLARO_ROOT = Path(
    os.getenv(
        "CAMPOCLARO_ROOT",
        str(QA_ROOT.parent / "vaky")
    )
).resolve()

BACKEND_ROOT = CAMPOCLARO_ROOT / "backend"


# Verificar que el código original esté disponible.
if not (BACKEND_ROOT / "app" / "main.py").is_file():
    raise RuntimeError(
        "No se encuentra el backend de CampoClaro. "
        "Verifique la ubicación del repositorio original."
    )


# Directorio temporal exclusivo para las pruebas.
TEST_DATA_DIR = TemporaryDirectory(
    prefix="campoclaro-unit-"
)

os.environ["DATA_DIR"] = TEST_DATA_DIR.name
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["ANTHROPIC_API_KEY"] = ""


# Permitir la importación del backend original.
sys.path.insert(0, str(BACKEND_ROOT))


@pytest.fixture
def db_mock():
    """Simula una sesión de base de datos."""
    from unittest.mock import MagicMock
    from sqlalchemy.orm import Session

    return MagicMock(spec=Session)