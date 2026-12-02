
import { test, expect } from '../fixtures/test-fixtures';
import type { Page } from '@playwright/test';

// HU-01: Consultar y buscar vacas.
// Técnica: Tabla de decisión.
// Responsable: Ana.

// Datos esperados según el diseño de pruebas.
const vacasReferencia = [
  ['BOV-001', 'Holstein', 'En observación', 'Alto', '14.2', '2.5', '31.5'],
  ['BOV-002', 'Jersey', 'Activa', 'Bajo', '11.8', '3.1', '22.4'],
  ['BOV-003', 'Pardo Suizo', 'Seca', 'Medio', '13.1', '2.9', '18.6'],
  ['BOV-004', 'Holstein', 'Activa', 'Bajo', '8.7', '3.4', '28.2'],
  ['BOV-005', 'Jersey', 'En observación', 'Alto', '15.6', '2.4', '19.8'],
  ['BOV-006', 'Holstein', 'Activa', 'Bajo', '7.4', '3.3', '25.1'],
];

async function aplicarFiltros(
  page: Page,
  busqueda: string,
  riesgo: string
): Promise<void> {
  await page.getByPlaceholder('Buscar por caravana...').fill(busqueda);

  await page.getByRole('combobox').selectOption({
    label: riesgo,
  });
}

async function verificarVacas(
  page: Page,
  caravanas: string[],
  riesgo?: string
): Promise<void> {
  const filas = page.locator('table tbody tr');

  await expect(filas).toHaveCount(caravanas.length);

  for (const caravana of caravanas) {
    const fila = filas.filter({ hasText: caravana });

    await expect(fila).toHaveCount(1);
    await expect(fila).toBeVisible();

    if (riesgo) {
      await expect(
        fila.getByText(riesgo, { exact: true })
      ).toBeVisible();
    }
  }
}

async function verificarSinResultados(page: Page): Promise<void> {
  await expect(
    page.getByText('No se encontraron vacas con esos filtros.', {
      exact: true,
    })
  ).toBeVisible();

  await expect(
    page.locator('table tbody tr').filter({
      hasText: /BOV-\d+/,
    })
  ).toHaveCount(0);
}

test.describe('HU-01 - Consultar y buscar vacas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', {
      name: 'Abrir demo',
      exact: true,
    }).click();

    await page.getByText('Vacas', {
      exact: true,
    }).first().click();

    await expect(
      page.getByPlaceholder('Buscar por caravana...')
    ).toBeVisible();

    await expect(
      page.locator('table tbody tr').filter({
        hasText: /BOV-\d+/,
      })
    ).toHaveCount(6);
  });

  test('CPF-01 - Consultar vacas sin filtros', async ({ page }) => {
    await aplicarFiltros(page, '', 'Todos');

    await verificarVacas(
      page,
      vacasReferencia.map((vaca) => vaca[0])
    );

    for (const datos of vacasReferencia) {
      const [
        caravana,
        raza,
        estado,
        riesgo,
        intervalo,
        condicion,
        produccion,
      ] = datos;

      const fila = page.locator('table tbody tr').filter({
        hasText: caravana,
      });

      await expect(fila).toContainText(caravana);
      await expect(fila).toContainText(raza);
      await expect(fila).toContainText(estado);
      await expect(fila).toContainText(riesgo);
      await expect(fila).toContainText(`${intervalo} m`);
      await expect(fila).toContainText(`${condicion} / 5`);
      await expect(fila).toContainText(`${produccion} L/día`);
    }
  });

  test('CPF-02 - Buscar caravana existente', async ({ page }) => {
    await aplicarFiltros(page, '001', 'Todos');

    await verificarVacas(page, ['BOV-001']);
  });

  test('CPF-03 - Buscar caravana inexistente', async ({ page }) => {
    await aplicarFiltros(page, 'BOV-999', 'Todos');

    await verificarSinResultados(page);
  });

  test('CPF-04 - Filtrar vacas con riesgo Alto', async ({ page }) => {
    await aplicarFiltros(page, '', 'Alto');

    await verificarVacas(
      page,
      ['BOV-001', 'BOV-005'],
      'Alto'
    );
  });

  test('CPF-05 - Filtrar vacas con riesgo Medio', async ({ page }) => {
    await aplicarFiltros(page, '', 'Medio');

    await verificarVacas(page, ['BOV-003'], 'Medio');
  });

  test('CPF-06 - Filtrar vacas con riesgo Bajo', async ({ page }) => {
    await aplicarFiltros(page, '', 'Bajo');

    await verificarVacas(
      page,
      ['BOV-002', 'BOV-004', 'BOV-006'],
      'Bajo'
    );
  });

  test('CPF-07 - Combinar búsqueda y riesgo compatibles', async ({ page }) => {
  // Paso 2: Buscar la caravana.
   await aplicarFiltros(page, '002', 'Todos');

   await verificarVacas(page, ['BOV-002']);

  // Paso 3: Aplicar el filtro de riesgo.
   await aplicarFiltros(page, '002', 'Bajo');

   await verificarVacas(page, ['BOV-002'], 'Bajo');
  });

  test('CPF-08 - Combinar búsqueda y riesgo incompatibles', async ({ page }) => {
  // Paso 2: Buscar la caravana.
    await aplicarFiltros(page, '001', 'Todos');

    await verificarVacas(page, ['BOV-001']);

  // Paso 3: Aplicar el filtro de riesgo.
    await aplicarFiltros(page, '001', 'Bajo');

    await verificarSinResultados(page);
  });
});
