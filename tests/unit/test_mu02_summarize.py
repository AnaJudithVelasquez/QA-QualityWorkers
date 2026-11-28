import pytest

from app.models import Cow
from app.risk import summarize


def test_cpu_04_indicadores_con_vacas():
    """CPU-04: calcular indicadores con vacas registradas."""

    cows = [
        Cow(
            ear_tag="BOV-001",
            interval_months=15.0,
            milk_liters=30.0,
            body_condition=3.0,
            health_events=0,
        ),
        Cow(
            ear_tag="BOV-002",
            interval_months=13.0,
            milk_liters=25.0,
            body_condition=3.0,
            health_events=0,
        ),
        Cow(
            ear_tag="BOV-003",
            interval_months=8.0,
            milk_liters=20.0,
            body_condition=3.0,
            health_events=0,
        ),
    ]

    resultado = summarize(cows)

    assert resultado["total"] == 3
    assert resultado["high"] == 1
    assert resultado["medium"] == 1
    assert resultado["low"] == 1
    assert resultado["average_interval"] == pytest.approx(12.0)
    assert resultado["average_milk"] == pytest.approx(25.0)


def test_cpu_05_indicadores_sin_vacas():
    """CPU-05: calcular indicadores sin vacas registradas."""

    resultado = summarize([])

    assert resultado["total"] == 0
    assert resultado["high"] == 0
    assert resultado["medium"] == 0
    assert resultado["low"] == 0
    assert resultado["average_interval"] == 0.0
    assert resultado["average_milk"] == 0.0