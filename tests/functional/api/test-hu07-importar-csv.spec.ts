import { test, expect, API_URL } from '../fixtures/test-fixtures';
import type { APIRequestContext } from '@playwright/test';

interface Vaca {
  id: string;
  earTag: string;
  breed: string;
  status: string;
}

// Función común para consultar los registros de vacas.
async function consultarVacas(
  request: APIRequestContext
): Promise<Vaca[]> {

  const respuesta = await request.get(`${API_URL}/api/cows`);

  expect(respuesta.status()).toBe(200);

  const vacas = await respuesta.json();

  expect(Array.isArray(vacas)).toBe(true);

  return vacas;

}

// Función común para verificar los datos iniciales.
async function verificarDatosIniciales(
  request: APIRequestContext
): Promise<Vaca[]> {

  const vacas = await consultarVacas(request);

  expect(vacas).toHaveLength(6);

  expect(vacas.map(vaca => vaca.earTag)).toEqual([
    'BOV-001',
    'BOV-002',
    'BOV-003',
    'BOV-004',
    'BOV-005',
    'BOV-006'
  ]);

  const vacaInicial = vacas.find(vaca => vaca.earTag === 'BOV-001');

  expect(vacaInicial?.breed).toBe('Holstein');

  return vacas;

}

// Función común para enviar un archivo CSV mediante la API.
async function importarCSV(
  request: APIRequestContext,
  nombreArchivo: string,
  contenido: string
) {

  return request.post(`${API_URL}/api/import`, {
    multipart: {
      file: {
        name: nombreArchivo,
        mimeType: 'text/csv',
        buffer: Buffer.from(contenido, 'utf8')
      }
    }
  });

}

test.describe('HU-07 - Importar registros mediante CSV', () => {

  test('CPF-25 - Importar una vaca nueva', async ({ request }) => {

    // Verificar las precondiciones del caso de prueba.
    const vacasIniciales = await verificarDatosIniciales(request);

    // Paso 1. Importar un archivo CSV con una caravana nueva.
    const respuesta = await importarCSV(
      request,
      'crear-vaca.csv',
      'caravana,raza,estado\nBOV-007,Holstein,Activa'
    );

    expect(respuesta.status()).toBe(200);

    const resultado = await respuesta.json();

    expect(resultado.created).toBe(1);
    expect(resultado.updated).toBe(0);
    expect(resultado.skipped).toBe(0);

    // Paso 2. Consultar el listado y verificar el nuevo registro.
    const vacasFinales = await consultarVacas(request);

    expect(vacasFinales).toHaveLength(7);

    const vacaNueva = vacasFinales.filter(
      vaca => vaca.earTag === 'BOV-007'
    );

    expect(vacaNueva).toHaveLength(1);
    expect(vacaNueva[0].breed).toBe('Holstein');
    expect(vacaNueva[0].status).toBe('Activa');

    // Verificar que los registros iniciales se conservan.
    expect(
      vacasFinales.filter(vaca => vaca.earTag !== 'BOV-007')
    ).toEqual(vacasIniciales);

  });

  test('CPF-26 - Actualizar una vaca existente mediante CSV', async ({ request }) => {

    // Verificar las precondiciones del caso de prueba.
    const vacasIniciales = await verificarDatosIniciales(request);

    const vacaInicial = vacasIniciales.find(
      vaca => vaca.earTag === 'BOV-001'
    );

    // Paso 1. Importar un archivo CSV con una caravana existente.
    const respuesta = await importarCSV(
      request,
      'actualizar-vaca.csv',
      'caravana,raza,estado\nBOV-001,Jersey,En observación'
    );

    expect(respuesta.status()).toBe(200);

    const resultado = await respuesta.json();

    expect(resultado.created).toBe(0);
    expect(resultado.updated).toBe(1);
    expect(resultado.skipped).toBe(0);

    // Paso 2. Consultar el listado y verificar la actualización.
    const vacasFinales = await consultarVacas(request);

    expect(vacasFinales).toHaveLength(6);

    const vacaActualizada = vacasFinales.filter(
      vaca => vaca.earTag === 'BOV-001'
    );

    expect(vacaActualizada).toHaveLength(1);
    expect(vacaActualizada[0].id).toBe(vacaInicial?.id);
    expect(vacaActualizada[0].breed).toBe('Jersey');
    expect(vacaActualizada[0].status).toBe('En observación');

    // Verificar que los demás registros no se modifican.
    expect(
      vacasFinales.filter(vaca => vaca.earTag !== 'BOV-001')
    ).toEqual(
      vacasIniciales.filter(vaca => vaca.earTag !== 'BOV-001')
    );

  });

  test('CPF-27 - Rechazar CSV sin la columna caravana', async ({ request }) => {

    // Verificar las precondiciones del caso de prueba.
    const vacasIniciales = await verificarDatosIniciales(request);

    // Paso 1. Importar un CSV sin la columna obligatoria.
    const respuesta = await importarCSV(
      request,
      'sin-columna-caravana.csv',
      'raza,estado\nHolstein,Activa'
    );

    expect(respuesta.status()).toBe(400);

    const resultado = await respuesta.json();

    expect(resultado.detail).toBe(
      "El CSV debe incluir la columna 'caravana'"
    );

    // Paso 2. Verificar que no se crean ni modifican registros.
    const vacasFinales = await consultarVacas(request);

    expect(vacasFinales).toHaveLength(6);
    expect(vacasFinales).toEqual(vacasIniciales);

  });

  test('CPF-28 - Omitir fila con caravana vacía', async ({ request }) => {

    // Verificar las precondiciones del caso de prueba.
    const vacasIniciales = await verificarDatosIniciales(request);

    // Paso 1. Importar un CSV con una caravana vacía.
    const respuesta = await importarCSV(
      request,
      'caravana-vacia.csv',
      'caravana,raza,estado\n,Holstein,Activa'
    );

    expect(respuesta.status()).toBe(200);

    const resultado = await respuesta.json();

    expect(resultado.created).toBe(0);
    expect(resultado.updated).toBe(0);
    expect(resultado.skipped).toBe(1);

    expect(resultado.errors).toContain(
      'Fila 2: caravana vacía'
    );

    // Paso 2. Verificar que no se incorpora ningún registro.
    const vacasFinales = await consultarVacas(request);

    expect(vacasFinales).toHaveLength(6);
    expect(vacasFinales).toEqual(vacasIniciales);

  });

});
