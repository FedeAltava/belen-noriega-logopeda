import { defineConfig, devices } from '@playwright/test';

// E2E_PORT lets several runs (e.g. separate worktrees) use their own preview server.
const port = Number(process.env.E2E_PORT ?? 4321);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // iPhone 13 viewport, touch and user agent, rendered with Chromium (WebKit is not required).
      name: 'Mobile iPhone 13',
      use: { ...devices['iPhone 13'], browserName: 'chromium' },
    },
    {
      name: 'Tablet iPad Mini',
      use: { ...devices['iPad Mini'], browserName: 'chromium' },
    },
  ],
  webServer: {
    // --ignore-lock keeps Astro 7's preview in the foreground even when it detects an AI agent.
    command: `npm run build && npm run preview -- --port ${port} --ignore-lock`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
