import pytest

from fastapi import HTTPException

from app.models import Cow
from app.schemas import CowCreate
from app.main import create_cow


def test_cpu_08_registrar_caravana_unica(db_mock):
    """CPU-08: registrar una vaca con caravana única."""

    payload = CowCreate(ear_tag="BOV-007")

    db_mock.scalar.return_value = None

    def simular_refresh(cow):
        cow.id = 7

    db_mock.refresh.side_effect = simular_refresh

    resultado = create_cow(
        payload=payload,
        db=db_mock,
    )

    assert resultado.ear_tag == "BOV-007"
    assert resultado.id == "7"

    db_mock.scalar.assert_called_once()
    db_mock.add.assert_called_once()
    db_mock.commit.assert_called_once()
    db_mock.refresh.assert_called_once()

    vaca_registrada = db_mock.add.call_args.args[0]

    assert isinstance(vaca_registrada, Cow)
    assert vaca_registrada.ear_tag == "BOV-007"

    db_mock.refresh.assert_called_once_with(vaca_registrada)


def test_cpu_09_rechazar_caravana_duplicada(db_mock):
    """CPU-09: rechazar una caravana existente."""

    payload = CowCreate(ear_tag="BOV-001")

    db_mock.scalar.return_value = Cow(
        id=1,
        ear_tag="BOV-001",
    )

    with pytest.raises(HTTPException) as error:
        create_cow(
            payload=payload,
            db=db_mock,
        )

    assert error.value.status_code == 409

    assert error.value.detail == (
        "Ya existe una vaca con esa caravana"
    )

    db_mock.scalar.assert_called_once()
    db_mock.add.assert_not_called()
    db_mock.commit.assert_not_called()
    db_mock.refresh.assert_not_called()