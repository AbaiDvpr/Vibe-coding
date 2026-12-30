import { defineConfig } from '@playwright/test';

const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = process.env.E2E_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL,
    channel: process.env.E2E_CHANNEL ?? 'chrome',
    viewport: { width: 1440, height: 900 },
  },
  webServer: process.env.E2E_URL
    ? undefined
    : {
        command: `npm run build && npm run start -- -p ${port}`,
        url: `${baseURL}/ru`,
        env: { SITE_MODE: 'preview' },
        timeout: 180_000,
      },
});
