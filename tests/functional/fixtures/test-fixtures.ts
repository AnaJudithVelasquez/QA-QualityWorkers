
import { test as base, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

export const API_URL = 'http://127.0.0.1:8002';

function resetTestDatabase(): void {
  execFileSync(
    'docker',
    [
      'exec',
      '-w',
      '/app',
      'campoclaro-qa-backend',
      'python',
      '/app/reset-test-db.py',
    ],
    {
      encoding: 'utf8',
      stdio: 'pipe',
      timeout: 30000,
    }
  );
}

export const test = base.extend<{ resetDatabase: void }>({
  resetDatabase: [
    async ({ baseURL }, use) => {
      if (baseURL !== 'http://localhost:3001') {
        throw new Error(
          'Entorno no autorizado para las pruebas funcionales.'
        );
      }

      resetTestDatabase();

      try {
        await use();
      } finally {
        resetTestDatabase();
      }
    },
    { auto: true, timeout: 60000 },
  ],
});

export { expect };
