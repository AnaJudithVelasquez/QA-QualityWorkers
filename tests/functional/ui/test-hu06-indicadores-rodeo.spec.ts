import { test, expect, API_URL } from '../fixtures/test-fixtures';
import type { Page, APIRequestContext } from '@playwright/test';

// HU-06: Consultar indicadores generales del rodeo.
// Técnica: Tabla de decisión.
// Responsable: Ana.

// Consulta los registros de la base de pruebas.
async function consultarVacas(request: APIRequestContext) {
  const respuesta = await request.get(`${API_URL}/api/cows`);

  expect(respuesta.status()).toBe(200);

  return await respuesta.json();
}

// Abre el dashboard y verifica los cuatro indicadores.
async function abrirInicio(page: Page): Promise<void> {
  await page.goto('/');

  await page.getByRole('button', {
    name: 'Abrir demo',
    exact: true,
  }).click();

  await expect(
    page.getByRole('heading', {
      name: 'Buenos días, operador',
      exact: true,
    })
  ).toBeVisible();

  await expect(page.locator('.kpi')).toHaveCount(4);

  const indicadores = [
    'Vacas monitoreadas',
    'Riesgo alto',
    'Intervalo promedio',
    'Producción promedio',
  ];

  for (const indicador of indicadores) {
    await expect(
      page.locator('.kpi-label').getByText(indicador, {
        exact: true,
      })
    ).toBeVisible();
  }
}

// Verifica el valor mostrado en un indicador.
async function verificarIndicador(
  page: Page,
  nombre: string,
  valor: string | RegExp
): Promise<void> {
  const indicador = page.locator('.kpi').filter({
    has: page.locator('.kpi-label').getByText(nombre, {
      exact: true,
    }),
  });

  await expect(indicador).toHaveCount(1);
  await expect(indicador.locator('strong')).toHaveText(valor);
}

test.describe('HU-06 - Consultar indicadores generales del rodeo', () => {

  test('CPF-23 - Consultar indicadores con vacas en riesgo Alto', async ({
    page,
    request,
  }) => {
    // Verificar las precondiciones.
    const vacas = await consultarVacas(request);

    expect(vacas).toHaveLength(6);

    expect(
      vacas.map((vaca: { earTag: string }) => vaca.earTag)
    ).toEqual([
      'BOV-001',
      'BOV-002',
      'BOV-003',
      'BOV-004',
      'BOV-005',
      'BOV-006',
    ]);

    // Paso 1: Abrir Inicio y verificar los indicadores.
    await abrirInicio(page);

    // Paso 2: Comparar cantidades y promedios.
    await verificarIndicador(page, 'Vacas monitoreadas', '6');
    await verificarIndicador(page, 'Riesgo alto', '2');
    await verificarIndicador(page, 'Intervalo promedio', '11.8 m');
    await verificarIndicador(page, 'Producción promedio', '24.3 L');
  });

  test('CPF-24 - Consultar indicadores sin vacas en riesgo Alto', async ({
    page,
    request,
  }) => {
    // Preparar la base aislada de pruebas.
    const vacasIniciales = await consultarVacas(request);

    expect(vacasIniciales).toHaveLength(6);

    const caravanasRetirar = ['BOV-001', 'BOV-005'];

    for (const caravana of caravanasRetirar) {
      const registros = vacasIniciales.filter(
        (vaca: { earTag: string }) => vaca.earTag === caravana
      );

      expect(registros).toHaveLength(1);

      const respuesta = await request.delete(
        `${API_URL}/api/cows/${registros[0].id}`
      );

      expect(respuesta.status()).toBe(204);
    }

    // Verificar las precondiciones del caso.
    const vacasRestantes = await consultarVacas(request);

    expect(vacasRestantes).toHaveLength(4);

    expect(
      vacasRestantes.map(
        (vaca: { earTag: string }) => vaca.earTag
      )
    ).toEqual([
      'BOV-002',
      'BOV-003',
      'BOV-004',
      'BOV-006',
    ]);

    // Paso 1: Abrir Inicio y verificar los indicadores.
    await abrirInicio(page);

    // Paso 2: Comparar cantidades y promedios.
    await verificarIndicador(page, 'Vacas monitoreadas', '4');
    await verificarIndicador(page, 'Riesgo alto', '0');
    await verificarIndicador(page, 'Intervalo promedio', /^10\.[23] m$/);
    await verificarIndicador(page, 'Producción promedio', '23.6 L');
  });
});