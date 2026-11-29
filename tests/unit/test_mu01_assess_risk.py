
from app.models import Cow
from app.risk import assess_risk


def crear_vaca(intervalo):
    return Cow(
        ear_tag="BOV-001",
        interval_months=intervalo,
        milk_liters=20.0,
        body_condition=3.0,
        health_events=0,
    )


def test_cpu01_riesgo_alto():
    """CPU-01: Clasificación de riesgo reproductivo alto."""

    vaca = crear_vaca(15.0)

    resultado = assess_risk(vaca)

    assert resultado["level"] == "Alto"
    assert resultado["score"] == 83
    assert resultado["action"] == (
        "Revisar ficha y priorizar seguimiento"
    )


def test_cpu02_riesgo_medio():
    """CPU-02: Clasificación de riesgo reproductivo medio."""

    vaca = crear_vaca(13.0)

    resultado = assess_risk(vaca)

    assert resultado["level"] == "Medio"
    assert resultado["score"] == 72
    assert resultado["action"] == (
        "Programar revisión de rutina"
    )


def test_cpu03_riesgo_bajo():
    """CPU-03: Clasificación de riesgo reproductivo bajo."""

    vaca = crear_vaca(10.0)

    resultado = assess_risk(vaca)

    assert resultado["level"] == "Bajo"
    assert resultado["score"] == 56
    assert resultado["action"] == "Continuar monitoreo"
