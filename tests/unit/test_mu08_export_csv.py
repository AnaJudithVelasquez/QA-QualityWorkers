
import asyncio
import csv
from io import StringIO

from app.main import export_csv
from app.models import Cow


ENCABEZADO_ESPERADO = [
    "id",
    "caravana",
    "raza",
    "fecha_nacimiento",
    "estado",
    "paridad",
    "ultimo_parto",
    "ultimo_servicio",
    "dias_gestacion",
    "intervalo_meses",
    "produccion_litros",
    "condicion_corporal",
    "eventos_sanitarios",
    "notas",
    "riesgo",
    "score",
]


def crear_vaca(
    identificador,
    caravana,
    raza,
    estado,
    intervalo,
    produccion,
    condicion,
):
    return Cow(
        id=identificador,
        ear_tag=caravana,
        breed=raza,
        birth_date="",
        status=estado,
        parity=1,
        last_calving="",
        last_service="",
        gestation_days=0,
        interval_months=intervalo,
        milk_liters=produccion,
        body_condition=condicion,
        health_events=0,
        notes="",
        demo=False,
    )


async def leer_respuesta_csv(respuesta):
    contenido = []

    async for fragmento in respuesta.body_iterator:
        if isinstance(fragmento, bytes):
            fragmento = fragmento.decode("utf-8")

        contenido.append(fragmento)

    texto = "".join(contenido)

    return list(csv.reader(StringIO(texto)))


def test_cpu18_exportar_csv_con_registros(db_mock):
    """CPU-18: Exportación de un CSV con dos registros."""

    vaca_1 = crear_vaca(
        identificador=1,
        caravana="BOV-001",
        raza="Holstein",
        estado="En observación",
        intervalo=14.2,
        produccion=31.5,
        condicion=2.5,
    )

    vaca_2 = crear_vaca(
        identificador=2,
        caravana="BOV-002",
        raza="Jersey",
        estado="Activa",
        intervalo=11.8,
        produccion=22.4,
        condicion=3.1,
    )

    db_mock.scalars.return_value = [vaca_1, vaca_2]

    respuesta = export_csv(db=db_mock)

    filas = asyncio.run(
        leer_respuesta_csv(respuesta)
    )

    assert respuesta.status_code == 200
    assert respuesta.media_type == "text/csv"
    assert respuesta.headers["content-disposition"] == (
        'attachment; filename="campoclaro-vacas.csv"'
    )

    assert len(filas) == 3
    assert filas[0] == ENCABEZADO_ESPERADO

    assert filas[1] == [
        "1", "BOV-001", "Holstein", "",
        "En observación", "1", "", "", "0",
        "14.2", "31.5", "2.5", "0", "",
        "Alto", "79",
    ]

    assert filas[2] == [
        "2", "BOV-002", "Jersey", "",
        "Activa", "1", "", "", "0",
        "11.8", "22.4", "3.1", "0", "",
        "Bajo", "66",
    ]

    db_mock.scalars.assert_called_once()
    db_mock.commit.assert_not_called()


def test_cpu19_exportar_csv_sin_registros(db_mock):
    """CPU-19: Exportación de un CSV sin registros."""

    db_mock.scalars.return_value = []

    respuesta = export_csv(db=db_mock)

    filas = asyncio.run(
        leer_respuesta_csv(respuesta)
    )

    assert respuesta.status_code == 200
    assert respuesta.media_type == "text/csv"
    assert respuesta.headers["content-disposition"] == (
        'attachment; filename="campoclaro-vacas.csv"'
    )

    assert len(filas) == 1
    assert filas[0] == ENCABEZADO_ESPERADO

    db_mock.scalars.assert_called_once()
    db_mock.commit.assert_not_called()
