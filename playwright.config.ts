
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/functional',

  testMatch: '**/*.spec.ts',

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 30000,

  expect: {
    timeout: 10000,
  },

  reporter: [
    ['list'],
    ['html', {
      outputFolder: 'playwright-report',
      open: 'never',
    }],
    ['junit', {
      outputFile: 'test-results/functional/resultados.xml',
    }],
  ],

  outputDir: 'test-results/functional/artifacts',

  use: {
    baseURL: process.env.FRONTEND_URL || 'http://localhost:3001',

    headless: true,

    screenshot: 'only-on-failure',

    trace: 'retain-on-failure',

    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
