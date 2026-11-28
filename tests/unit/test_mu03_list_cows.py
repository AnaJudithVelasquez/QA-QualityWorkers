from app.models import Cow
from app.main import list_cows


def crear_vaca(identificador, caravana, intervalo):
    """Construye un registro para las pruebas."""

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
        interval_months=intervalo,
        milk_liters=20.0,
        body_condition=3.0,
        health_events=0,
        notes="",
        demo=False,
    )


def test_cpu_06_consultar_vacas_sin_filtros(db_mock):
    """CPU-06: consultar todos los registros sin filtros."""

    cows = [
        crear_vaca(1, "BOV-001", 15.0),
        crear_vaca(2, "BOV-002", 13.0),
        crear_vaca(3, "BOV-003", 8.0),
    ]

    db_mock.scalars.return_value.all.return_value = cows

    resultado = list_cows(
        db=db_mock,
        search=None,
        level=None,
    )

    assert len(resultado) == 3

    assert [cow.ear_tag for cow in resultado] == [
        "BOV-001",
        "BOV-002",
        "BOV-003",
    ]

    db_mock.scalars.assert_called_once()

    consulta = db_mock.scalars.call_args.args[0]

    assert consulta.whereclause is None


def test_cpu_07_consultar_vacas_con_filtros(db_mock):
    """CPU-07: consultar por caravana y nivel de riesgo."""

    cow = crear_vaca(1, "BOV-001", 15.0)

    db_mock.scalars.return_value.all.return_value = [cow]

    resultado = list_cows(
        db=db_mock,
        search="001",
        level="Alto",
    )

    assert len(resultado) == 1
    assert resultado[0].ear_tag == "BOV-001"
    assert resultado[0].risk.level == "Alto"

    db_mock.scalars.assert_called_once()

    consulta = db_mock.scalars.call_args.args[0]

    assert consulta.whereclause is not None
    assert "%001%" in consulta.compile().params.values()