import { test, expect, API_URL } from '../fixtures/test-fixtures';

test.describe('HU-03 - Actualizar información de una vaca', () => {

  test('CPF-13 - Actualizar información de una vaca existente', async ({ request }) => {

    // Verificar la precondición del caso de prueba.
    const consultaInicial = await request.get(`${API_URL}/api/cows/1`);

    expect(consultaInicial.status()).toBe(200);

    const vacaInicial = await consultaInicial.json();

    expect(vacaInicial.earTag).toBe('BOV-001');

    // Paso 1. Actualizar la información de la vaca.
    const actualizacion = await request.patch(`${API_URL}/api/cows/1`, {
      data: {
        breed: 'Jersey',
        status: 'Seca',
        bodyCondition: 3.5,
        milkLiters: 0
      }
    });

    expect(actualizacion.status()).toBe(200);

    // Paso 2. Consultar nuevamente el registro.
    const consultaFinal = await request.get(`${API_URL}/api/cows/1`);

    expect(consultaFinal.status()).toBe(200);

    const vacaActualizada = await consultaFinal.json();

    expect(vacaActualizada.earTag).toBe('BOV-001');
    expect(vacaActualizada.breed).toBe('Jersey');
    expect(vacaActualizada.status).toBe('Seca');
    expect(vacaActualizada.bodyCondition).toBe(3.5);
    expect(vacaActualizada.milkLiters).toBe(0);

  });

  test('CPF-14 - Rechazar actualización con caravana duplicada', async ({ request }) => {

    // Verificar las precondiciones del caso de prueba.
    const consultaInicial1 = await request.get(`${API_URL}/api/cows/1`);
    const consultaInicial2 = await request.get(`${API_URL}/api/cows/2`);

    expect(consultaInicial1.status()).toBe(200);
    expect(consultaInicial2.status()).toBe(200);

    const vacaInicial1 = await consultaInicial1.json();
    const vacaInicial2 = await consultaInicial2.json();

    expect(vacaInicial1.earTag).toBe('BOV-001');
    expect(vacaInicial2.earTag).toBe('BOV-002');

    // Paso 1. Intentar actualizar con una caravana duplicada.
    const actualizacion = await request.patch(`${API_URL}/api/cows/1`, {
      data: {
        earTag: 'BOV-002'
      }
    });

    expect(actualizacion.status()).toBe(409);

    // Paso 2. Consultar nuevamente ambos registros.
    const consultaFinal1 = await request.get(`${API_URL}/api/cows/1`);
    const consultaFinal2 = await request.get(`${API_URL}/api/cows/2`);

    expect(consultaFinal1.status()).toBe(200);
    expect(consultaFinal2.status()).toBe(200);

    const vacaFinal1 = await consultaFinal1.json();
    const vacaFinal2 = await consultaFinal2.json();

    expect(vacaFinal1.earTag).toBe('BOV-001');
    expect(vacaFinal2.earTag).toBe('BOV-002');

    // Verificar que se conserva la información original.
    expect(vacaFinal1).toEqual(vacaInicial1);
    expect(vacaFinal2).toEqual(vacaInicial2);

  });

});
