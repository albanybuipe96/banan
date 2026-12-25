// End-to-end tests (Playwright): they build the web version, open it in Chromium
// and use it the way a person would.
//
// Locally you can point to an existing Chrome instead of downloading one:
//   CHROME_PATH=/path/to/chrome npm run test:e2e
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // several tests type whole lessons, which takes GitHub's machines longer than the usual 30 s
  timeout: 90_000,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4175',
    trace: 'retain-on-failure',
    acceptDownloads: true,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        launchOptions: {
          ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
          env: { ...process.env, LANG: process.env.LANG || 'C.UTF-8' },
        },
      },
    },
  ],
  webServer: {
    command: 'npm run build:web && npx vite preview --config vite.web.config.mts',
    url: 'http://localhost:4175',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
