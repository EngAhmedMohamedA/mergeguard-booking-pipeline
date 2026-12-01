import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const port = Number(process.env.PORT || 3000);

// Local runs read DEMO_TOKEN from .env (git-ignored).
// On the GitHub runner there is no .env: the secret comes from the step env.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: `http://localhost:${port}`,
  },
  webServer: {
    command: 'npm run start',
    // Check an app-specific route so Playwright never reuses an unrelated
    // service that happens to answer on port 3000.
    url: `http://localhost:${port}/api/slots`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
