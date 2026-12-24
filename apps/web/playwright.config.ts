import { defineConfig, devices } from '@playwright/test'

const port = process.env.PLAYWRIGHT_PORT ?? '4398'
const baseURL = `http://127.0.0.1:${port}`
const isCi = Boolean(process.env.CI)

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 2 : 0,
  workers: isCi ? 1 : '50%',
  reporter: isCi ? [['github'], ['line']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry'
  },
  // Tests the built site, so run `pnpm build` first. quality.yml does that before this task.
  webServer: {
    command: 'node scripts/serve-static.mjs',
    env: { PORT: port },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30_000
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
})
