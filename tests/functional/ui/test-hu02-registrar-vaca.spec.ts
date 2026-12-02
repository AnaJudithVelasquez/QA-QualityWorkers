import { test, expect, API_URL } from '../fixtures/test-fixtures';
import type { Page, APIRequestContext } from '@playwright/test';

// HU-02: Registrar una vaca.
// Técnica: Partición de equivalencia.
// Responsable: Ana.

// Consulta los registros disponibles en la API.
async function consultarVacas(request: APIRequestContext) {
  const respuesta = await request.get(`${API_URL}/api/cows`);

  expect(respuesta.status()).toBe(200);

  return await respuesta.json();
}

// Abre el listado de vacas sin filtros.
async function abrirListado(page: Page): Promise<void> {
  await page.goto('/');

  await page.getByRole('button', {
    name: 'Abrir demo',
    exact: true,
  }).click();

  await page.getByText('Vacas', {
    exact: true,
  }).first().click();

  await page.getByPlaceholder('Buscar por caravana...').fill('');

  await page.getByRole('combobox').selectOption({
    label: 'Todos',
  });

  await expect(page.locator('table tbody tr')).toHaveCount(6);

  for (let numero = 1; numero <= 6; numero++) {
    const caravana = `BOV-${String(numero).padStart(3, '0')}`;

    await expect(
      page.locator('table tbody tr').filter({
        hasText: caravana,
      })
    ).toHaveCount(1);
  }
}

// Registra una caravana desde la interfaz web.
async function registrarCaravana(
  page: Page,
  caravana: string
): Promise<void> {
  const ventana = page.waitForEvent('dialog');

  const clic = page.getByRole('button', {
    name: 'Registrar vaca',
    exact: true,
  }).click();

  const dialogo = await ventana;

  const tipo = dialogo.type();
  const mensaje = dialogo.message();

  await dialogo.accept(caravana);
  await clic;

  expect(tipo).toBe('prompt');
  expect(mensaje).toBe('Caravana de la nueva vaca');
}

test.describe('HU-02 - Registrar una vaca', () => {

  test('CPF-09 - Registrar caravana válida', async ({
    page,
    request,
  }) => {
    // Paso 1: Abrir el listado sin filtros.
    await abrirListado(page);

    const listadoInicial = await consultarVacas(request);

    expect(listadoInicial).toHaveLength(6);

    expect(
      listadoInicial.some(
        (vaca: { earTag: string }) => vaca.earTag === 'BOV-007'
      )
    ).toBe(false);

    // Paso 2: Registrar la nueva caravana.
    await registrarCaravana(page, 'BOV-007');

    const fila = page.locator('table tbody tr').filter({
      hasText: 'BOV-007',
    });

    await expect(fila).toHaveCount(1);
    await expect(fila).toBeVisible();

    await expect(page.locator('table tbody tr')).toHaveCount(7);

    // Paso 3: Abrir la ficha y verificar los datos.
    await fila.click();

    await expect(
      page.getByRole('heading', {
        name: 'BOV-007',
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByText(/Holstein.*Activa/)
    ).toBeVisible();

    const datosProductivos = page.locator('.metric-list');

    await expect(datosProductivos).toContainText('0.0 meses');
    await expect(datosProductivos).toContainText('3.0 / 5');
    await expect(datosProductivos).toContainText('0.0 litros');

    const eventos = datosProductivos.locator('div').filter({
      hasText: 'Eventos sanitarios',
    });

    await expect(eventos.locator('strong')).toHaveText('0');

    const paridad = page.locator('.timeline div').filter({
      hasText: 'Paridad',
    });

    await expect(paridad.locator('strong')).toHaveText('1');

    // Confirmar los datos almacenados mediante la API.
    const listadoFinal = await consultarVacas(request);

    expect(listadoFinal).toHaveLength(7);

    const vacasRegistradas = listadoFinal.filter(
      (vaca: { earTag: string }) => vaca.earTag === 'BOV-007'
    );

    expect(vacasRegistradas).toHaveLength(1);

    expect(vacasRegistradas[0]).toMatchObject({
      earTag: 'BOV-007',
      breed: 'Holstein',
      status: 'Activa',
      parity: 1,
      intervalMonths: 0,
      milkLiters: 0,
      bodyCondition: 3,
      healthEvents: 0,
    });
  });

  test('CPF-10 - Rechazar caravana vacía', async ({
    request,
  }) => {
    const listadoInicial = await consultarVacas(request);

    expect(listadoInicial).toHaveLength(6);

    // Paso 1: Enviar una caravana vacía.
    const respuesta = await request.post(`${API_URL}/api/cows`, {
      data: {
        earTag: '',
      },
    });

    expect(respuesta.status()).toBe(422);

    // Paso 2: Comparar con el listado inicial.
    const listadoFinal = await consultarVacas(request);

    expect(listadoFinal).toHaveLength(6);
    expect(listadoFinal).toEqual(listadoInicial);
  });

  test('CPF-11 - Rechazar caravana superior a 40 caracteres', async ({
    request,
  }) => {
    const listadoInicial = await consultarVacas(request);

    expect(listadoInicial).toHaveLength(6);

    const caravana = 'BOV-1234567890123456789012345678901234567';

    expect(caravana).toHaveLength(41);

    // Paso 1: Enviar una caravana de 41 caracteres.
    const respuesta = await request.post(`${API_URL}/api/cows`, {
      data: {
        earTag: caravana,
      },
    });

    expect(respuesta.status()).toBe(422);

    // Paso 2: Comparar con el listado inicial.
    const listadoFinal = await consultarVacas(request);

    expect(listadoFinal).toHaveLength(6);
    expect(listadoFinal).toEqual(listadoInicial);
  });

  test('CPF-12 - Rechazar caravana duplicada', async ({
    page,
    request,
  }) => {
    // Paso 1: Abrir el listado sin filtros.
    await abrirListado(page);

    const listadoInicial = await consultarVacas(request);

    expect(listadoInicial).toHaveLength(6);

    const registrosOriginales = listadoInicial.filter(
      (vaca: { earTag: string }) => vaca.earTag === 'BOV-001'
    );

    expect(registrosOriginales).toHaveLength(1);

    // Paso 2: Intentar registrar una caravana duplicada.
    const alertaPendiente = page.waitForEvent('dialog', {
      predicate: (dialogo) => dialogo.type() === 'alert',
    });

    const registroPendiente = registrarCaravana(page, 'BOV-001');

    const alerta = await alertaPendiente;
    const mensaje = alerta.message();

    await alerta.accept();
    await registroPendiente;

    expect(mensaje).toContain(
      'Ya existe una vaca con esa caravana'
    );

    // Paso 3: Verificar que se conserva el registro original.
    await expect(page.locator('table tbody tr')).toHaveCount(6);

    await expect(
      page.locator('table tbody tr').filter({
        hasText: 'BOV-001',
      })
    ).toHaveCount(1);

    const listadoFinal = await consultarVacas(request);

    expect(listadoFinal).toHaveLength(6);
    expect(listadoFinal).toEqual(listadoInicial);
  });
});