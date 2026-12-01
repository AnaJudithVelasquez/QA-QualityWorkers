
import asyncio
from io import BytesIO

import pytest
from fastapi import HTTPException, UploadFile

from app.main import import_csv


def crear_archivo_csv(contenido):
    return UploadFile(
        filename="prueba.csv",
        file=BytesIO(contenido.encode("utf-8")),
    )


def test_cpu15_csv_vacio(db_mock):
    """CPU-15: Rechazo de un archivo CSV vacío."""

    archivo = crear_archivo_csv("")

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            import_csv(file=archivo, db=db_mock)
        )

    assert error.value.status_code == 400
    assert error.value.detail == (
        "El CSV debe incluir la columna 'caravana'"
    )

    db_mock.scalar.assert_not_called()
    db_mock.add.assert_not_called()
    db_mock.commit.assert_not_called()


def test_cpu16_csv_sin_columna_caravana(db_mock):
    """CPU-16: Rechazo de un CSV sin la columna caravana."""

    archivo = crear_archivo_csv(
        "raza,estado\n"
    )

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            import_csv(file=archivo, db=db_mock)
        )

    assert error.value.status_code == 400
    assert error.value.detail == (
        "El CSV debe incluir la columna 'caravana'"
    )

    db_mock.scalar.assert_not_called()
    db_mock.add.assert_not_called()
    db_mock.commit.assert_not_called()


def test_cpu17_csv_con_columna_caravana(db_mock):
    """CPU-17: Aceptación de un CSV con la columna caravana."""

    archivo = crear_archivo_csv(
        "caravana,raza,estado\n"
    )

    resultado = asyncio.run(
        import_csv(file=archivo, db=db_mock)
    )

    assert resultado.created == 0
    assert resultado.updated == 0
    assert resultado.skipped == 0
    assert resultado.errors == []

    db_mock.scalar.assert_not_called()
    db_mock.add.assert_not_called()
    db_mock.commit.assert_called_once()
