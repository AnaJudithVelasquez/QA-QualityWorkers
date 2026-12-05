
import pytest

from fastapi import HTTPException

from app.main import get_cow_or_404
from app.models import Cow


def test_cpu13_identificador_existente(db_mock):
    """CPU-13: Consulta de una vaca existente."""

    vaca = Cow(
        id=1,
        ear_tag="BOV-001",
    )

    db_mock.get.return_value = vaca

    resultado = get_cow_or_404(
        db=db_mock,
        cow_id=1,
    )

    assert resultado is vaca
    assert resultado.id == 1
    assert resultado.ear_tag == "BOV-001"

    db_mock.get.assert_called_once_with(Cow, 1)


def test_cpu14_identificador_inexistente(db_mock):
    """CPU-14: Consulta de una vaca inexistente."""

    db_mock.get.return_value = None

    with pytest.raises(HTTPException) as error:
        get_cow_or_404(
            db=db_mock,
            cow_id=999,
        )

    assert error.value.status_code == 404
    assert error.value.detail == "Vaca no encontrada"

    db_mock.get.assert_called_once_with(Cow, 999)
