import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const preinstalled = process.env.PW_CHROMIUM ?? '/opt/pw-browsers/chromium';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: {
    launchOptions: existsSync(preinstalled) ? { executablePath: preinstalled } : {},
    baseURL: 'http://localhost:5179', viewport: { width: 1400, height: 900 }, trace: 'off',
  },
  webServer: { command: 'npx vite --port 5179 --strictPort', url: 'http://localhost:5179', reuseExistingServer: true, timeout: 60_000 },
});
