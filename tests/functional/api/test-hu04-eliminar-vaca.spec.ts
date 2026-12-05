import { test, expect, API_URL } from '../fixtures/test-fixtures';

test.describe('HU-04 - Eliminar una vaca', () => {

  test('CPF-15 - Eliminar una vaca existente', async ({ request }) => {

    // Verificar la precondición del caso de prueba.
    const consultaInicial = await request.get(`${API_URL}/api/cows/1`);

    expect(consultaInicial.status()).toBe(200);

    const vacaInicial = await consultaInicial.json();

    expect(String(vacaInicial.id)).toBe('1');
    expect(vacaInicial.earTag).toBe('BOV-001');

    // Paso 1. Eliminar la vaca mediante su identificador.
    const eliminacion = await request.delete(`${API_URL}/api/cows/1`);

    expect(eliminacion.status()).toBe(204);

    // Paso 2. Consultar nuevamente el listado de vacas.
    const consultaFinal = await request.get(`${API_URL}/api/cows`);

    expect(consultaFinal.status()).toBe(200);

    const vacas = await consultaFinal.json();

    expect(Array.isArray(vacas)).toBe(true);

    // Verificar que el registro eliminado no aparece en el listado.
    expect(vacas.map((vaca: { id: string }) => String(vaca.id)))
      .not.toContain('1');

    expect(vacas.map((vaca: { earTag: string }) => vaca.earTag))
      .not.toContain('BOV-001');

  });

  test('CPF-16 - Rechazar eliminación de vaca inexistente', async ({ request }) => {

    // Verificar la precondición del caso de prueba.
    const consultaInicial = await request.get(`${API_URL}/api/cows/999`);

    expect(consultaInicial.status()).toBe(404);

    // Paso 1. Intentar eliminar una vaca inexistente.
    const eliminacion = await request.delete(`${API_URL}/api/cows/999`);

    expect(eliminacion.status()).toBe(404);

    const respuesta = await eliminacion.json();

    expect(respuesta.detail).toBe('Vaca no encontrada');

  });

});
