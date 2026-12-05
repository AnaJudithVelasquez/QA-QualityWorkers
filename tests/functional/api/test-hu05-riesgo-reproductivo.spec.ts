import { test, expect, API_URL } from '../fixtures/test-fixtures';
import type { APIRequestContext } from '@playwright/test';

// Función común para verificar el riesgo reproductivo.
async function verificarRiesgo(
  request: APIRequestContext,
  intervalo: number,
  nivelEsperado: string,
  recomendacionEsperada: string
): Promise<void> {

  // Verificar la precondición del caso de prueba.
  const consultaInicial = await request.get(`${API_URL}/api/cows/1`);

  expect(consultaInicial.status()).toBe(200);

  const vacaInicial = await consultaInicial.json();

  expect(vacaInicial.earTag).toBe('BOV-001');

  // Paso 1. Establecer el intervalo entre partos.
  const actualizacion = await request.patch(`${API_URL}/api/cows/1`, {
    data: {
      intervalMonths: intervalo
    }
  });

  expect(actualizacion.status()).toBe(200);

  const vacaActualizada = await actualizacion.json();

  expect(vacaActualizada.intervalMonths).toBe(intervalo);

  // Verificar que el valor se conserva en el registro.
  const consultaFinal = await request.get(`${API_URL}/api/cows/1`);

  expect(consultaFinal.status()).toBe(200);

  const vacaGuardada = await consultaFinal.json();

  expect(vacaGuardada.intervalMonths).toBe(intervalo);

  // Paso 2. Consultar el riesgo reproductivo.
  const consultaRiesgo = await request.get(`${API_URL}/api/cows/1/risk`);

  expect(consultaRiesgo.status()).toBe(200);

  const riesgo = await consultaRiesgo.json();

  // Verificar la clasificación y la recomendación.
  expect(riesgo.level).toBe(nivelEsperado);
  expect(riesgo.action).toBe(recomendacionEsperada);

}

test.describe('HU-05 - Consultar riesgo reproductivo de una vaca', () => {

  test('CPF-17 - Consultar riesgo con intervalo de 11.9 meses', async ({ request }) => {

    await verificarRiesgo(
      request,
      11.9,
      'Bajo',
      'Continuar monitoreo'
    );

  });

  test('CPF-18 - Consultar riesgo con intervalo de 12 meses', async ({ request }) => {

    await verificarRiesgo(
      request,
      12,
      'Medio',
      'Programar revisión de rutina'
    );

  });

  test('CPF-19 - Consultar riesgo con intervalo de 12.1 meses', async ({ request }) => {

    await verificarRiesgo(
      request,
      12.1,
      'Medio',
      'Programar revisión de rutina'
    );

  });

  test('CPF-20 - Consultar riesgo con intervalo de 13.9 meses', async ({ request }) => {

    await verificarRiesgo(
      request,
      13.9,
      'Medio',
      'Programar revisión de rutina'
    );

  });

  test('CPF-21 - Consultar riesgo con intervalo de 14 meses', async ({ request }) => {

    await verificarRiesgo(
      request,
      14,
      'Alto',
      'Revisar ficha y priorizar seguimiento'
    );

  });

  test('CPF-22 - Consultar riesgo con intervalo de 14.1 meses', async ({ request }) => {

    await verificarRiesgo(
      request,
      14.1,
      'Alto',
      'Revisar ficha y priorizar seguimiento'
    );

  });

});
