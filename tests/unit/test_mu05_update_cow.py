
import pytest

from fastapi import HTTPException

from app.main import update_cow
from app.models import Cow
from app.schemas import CowUpdate


def crear_vaca(identificador=1, caravana="BOV-001"):
    return Cow(
        id=identificador,
        ear_tag=caravana,
        breed="Holstein",
        birth_date="",
        status="Activa",
        parity=1,
        last_calving="",
        last_service="",
        gestation_days=0,
        interval_months=15.0,
        milk_liters=20.0,
        body_condition=3.0,
        health_events=0,
        notes="",
        demo=False,
    )


def test_cpu10_actualizar_sin_cambiar_caravana(db_mock):
    """CPU-10: Actualización de datos sin cambiar la caravana."""

    vaca = crear_vaca()

    db_mock.get.return_value = vaca

    datos = CowUpdate(
        status="Seca",
        body_condition=3.5,
        milk_liters=0.0,
    )

    resultado = update_cow(
        cow_id=1,
        payload=datos,
        db=db_mock,
    )

    assert resultado.ear_tag == "BOV-001"
    assert resultado.status == "Seca"
    assert resultado.body_condition == 3.5
    assert resultado.milk_liters == 0.0

    assert vaca.status == "Seca"
    assert vaca.body_condition == 3.5
    assert vaca.milk_liters == 0.0

    db_mock.get.assert_called_once_with(Cow, 1)
    db_mock.scalar.assert_not_called()
    db_mock.commit.assert_called_once()
    db_mock.refresh.assert_called_once_with(vaca)


def test_cpu11_actualizar_caravana_disponible(db_mock):
    """CPU-11: Actualización con una caravana disponible."""

    vaca = crear_vaca()

    db_mock.get.return_value = vaca
    db_mock.scalar.return_value = None

    datos = CowUpdate(
        ear_tag="BOV-007",
    )

    resultado = update_cow(
        cow_id=1,
        payload=datos,
        db=db_mock,
    )

    assert resultado.ear_tag == "BOV-007"
    assert vaca.ear_tag == "BOV-007"

    db_mock.get.assert_called_once_with(Cow, 1)
    db_mock.scalar.assert_called_once()
    db_mock.commit.assert_called_once()
    db_mock.refresh.assert_called_once_with(vaca)


def test_cpu12_rechazar_caravana_duplicada(db_mock):
    """CPU-12: Rechazo de una caravana perteneciente a otra vaca."""

    vaca = crear_vaca(
        identificador=1,
        caravana="BOV-001",
    )

    otra_vaca = crear_vaca(
        identificador=2,
        caravana="BOV-002",
    )

    db_mock.get.return_value = vaca
    db_mock.scalar.return_value = otra_vaca

    datos = CowUpdate(
        ear_tag="BOV-002",
    )

    with pytest.raises(HTTPException) as error:
        update_cow(
            cow_id=1,
            payload=datos,
            db=db_mock,
        )

    assert error.value.status_code == 409
    assert error.value.detail == (
        "Ya existe una vaca con esa caravana"
    )

    assert vaca.ear_tag == "BOV-001"
    assert otra_vaca.ear_tag == "BOV-002"

    db_mock.get.assert_called_once_with(Cow, 1)
    db_mock.scalar.assert_called_once()
    db_mock.commit.assert_not_called()
    db_mock.refresh.assert_not_called()
