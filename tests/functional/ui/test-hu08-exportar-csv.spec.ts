import { test, expect } from '../fixtures/test-fixtures';
import { readFile } from 'node:fs/promises';

// Encabezados establecidos en el criterio de aceptación.
const ENCABEZADOS_ESPERADOS = [
  'id',
  'caravana',
  'raza',
  'fecha_nacimiento',
  'estado',
  'paridad',
  'ultimo_parto',
  'ultimo_servicio',
  'dias_gestacion',
  'intervalo_meses',
  'produccion_litros',
  'condicion_corporal',
  'eventos_sanitarios',
  'notas',
  'riesgo',
  'score'
];

// Registros de referencia establecidos en el diseño.
const CARAVANAS_ESPERADAS = [
  'BOV-001',
  'BOV-002',
  'BOV-003',
  'BOV-004',
  'BOV-005',
  'BOV-006'
];

// Función para interpretar el contenido CSV.
function leerCSV(contenido: string): string[][] {

  const filas: string[][] = [];

  let fila: string[] = [];
  let campo = '';
  let entreComillas = false;

  contenido = contenido.replace(/^\uFEFF/, '');

  for (let i = 0; i < contenido.length; i++) {

    const caracter = contenido[i];

    if (caracter === '"') {

      if (entreComillas && contenido[i + 1] === '"') {
        campo += '"';
        i++;
      } else {
        entreComillas = !entreComillas;
      }

    } else if (caracter === ',' && !entreComillas) {

      fila.push(campo);
      campo = '';

    } else if (
      (caracter === '\n' || caracter === '\r') &&
      !entreComillas
    ) {

      if (caracter === '\r' && contenido[i + 1] === '\n') {
        i++;
      }

      fila.push(campo);
      filas.push(fila);

      fila = [];
      campo = '';

    } else {

      campo += caracter;

    }

  }

  if (entreComillas) {
    throw new Error('El archivo CSV contiene comillas sin cerrar.');
  }

  if (campo !== '' || fila.length > 0) {
    fila.push(campo);
    filas.push(fila);
  }

  return filas;

}

test.describe('HU-08 - Exportar registros mediante CSV', () => {

  test('CPF-29 - Exportar y verificar registros mediante CSV', async ({ page }, testInfo) => {

    // Paso 1. Abrir CampoClaro e ingresar a Datos.
    await page.goto('/');

    await page.getByRole('button', {
      name: 'Abrir demo',
      exact: true
    }).click();

    await page.getByText('Datos', {
      exact: true
    }).first().click();

    const botonExportar = page.getByRole('button', {
      name: 'Exportar CSV',
      exact: true
    });

    await expect(botonExportar).toBeVisible();
    await expect(botonExportar).toBeEnabled();

    // Paso 2. Seleccionar Exportar CSV y capturar la descarga.
    const descargaPendiente = page.waitForEvent('download');

    await botonExportar.click();

    const descarga = await descargaPendiente;

    expect(descarga.suggestedFilename()).toBe(
      'campoclaro-vacas.csv'
    );

    expect(await descarga.failure()).toBeNull();

    // Conservar el archivo descargado como evidencia.
    const rutaArchivo = testInfo.outputPath(
      'campoclaro-vacas.csv'
    );

    await descarga.saveAs(rutaArchivo);

    await testInfo.attach('Archivo CSV exportado', {
      path: rutaArchivo,
      contentType: 'text/csv'
    });

    // Paso 3. Leer el archivo y verificar los seis registros.
    const contenido = await readFile(rutaArchivo, 'utf8');

    const filas = leerCSV(contenido);

    expect(filas).toHaveLength(7);

    const encabezados = filas[0];
    const registros = filas.slice(1);

    expect(registros).toHaveLength(6);

    const caravanas = registros.map(registro => registro[1]);

    expect(caravanas).toEqual(CARAVANAS_ESPERADAS);

    // Verificar una fila por vaca y 16 campos por registro.
    expect(new Set(caravanas).size).toBe(6);

    for (const registro of registros) {
      expect(registro).toHaveLength(16);
    }

    // Paso 4. Verificar los encabezados del archivo.
    expect(encabezados).toHaveLength(16);

    expect(encabezados).toEqual(ENCABEZADOS_ESPERADOS);

  });

});
