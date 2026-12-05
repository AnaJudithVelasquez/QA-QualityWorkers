
import os
from pathlib import Path

EXPECTED_DATABASE_URL = "sqlite:////data/campoclaro.db"

if (
    os.getenv("QA_TEST_ENV") != "campoclaro-qa"
    or os.getenv("DATABASE_URL") != EXPECTED_DATABASE_URL
    or os.getenv("DATA_DIR") != "/data"
    or not Path("/.dockerenv").is_file()
):
    raise RuntimeError(
        "Restablecimiento cancelado: entorno de pruebas no autorizado."
    )

from app.database import SessionLocal
from app.models import Cow
from app.seed import DEMO_COWS

with SessionLocal() as db:
    try:
        db.query(Cow).delete(synchronize_session=False)

        for cow_id, data in enumerate(DEMO_COWS, start=1):
            db.add(Cow(id=cow_id, **data))

        db.commit()

        total = db.query(Cow).count()

        if total != len(DEMO_COWS):
            raise RuntimeError(
                "La cantidad de registros restaurados no es correcta."
            )

        print("Base de datos de pruebas restablecida correctamente.")
        print(f"Registros disponibles: {total}")

    except Exception:
        db.rollback()
        raise
