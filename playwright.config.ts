import { defineConfig, devices } from '@playwright/test'

const previewPort = Number(process.env.PLAYWRIGHT_PORT ?? 4328)
const baseURL = `http://127.0.0.1:${previewPort}/`

export default defineConfig({
  testDir: './tests',
  ...(process.env.VISUAL
    ? {
        testMatch: 'visual.ts',
        snapshotPathTemplate: '{testDir}/views/{arg}{ext}',
        updateSnapshots: 'none' as const,
      }
    : {}),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Each browser gets its own runner. Leave CPU time for software WebGL.
  ...(process.env.CI ? { workers: 2 } : {}),
  webServer: {
    // Keep the server in the foreground and independent of any local preview.
    command: `${process.env.PLAYWRIGHT_SKIP_BUILD === '1' ? '' : 'bun run build && '}bun run preview --ignore-lock --host 127.0.0.1 --port ${previewPort}`,
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
    // Pipe the server's own output into Playwright's. Without this, a dying
    // `build`/`preview` inside the webServer reads as a silent 120 s poll
    // timeout with zero diagnostics (exactly how the CI deploys broke).
    stdout: 'pipe',
    stderr: 'pipe',
  },
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  // Chromium is the always-on project — the local loop (and the Stop hook,
  // which runs the suite on every stop) stays fast. Firefox + WebKit run in
  // CI, or locally via CROSS_BROWSER=1 (`$env:CROSS_BROWSER='1'; bun run test`).
  // Running all three locally by default tripled the suite and WebKit-on-
  // Windows wedged under parallel load.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(process.env.CI || process.env.CROSS_BROWSER
      ? [
          {
            name: 'firefox',
            use: {
              ...devices['Desktop Firefox'],
              // Headless Firefox has no WebGL path at all on GPU-less Linux
              // (tryNativeGL → EXHAUSTED_DRIVERS even with webgl.force-enabled),
              // so the Atlas's three.js canvas throws and the console-error
              // gate rightly fails. The documented recipe: run Firefox headed
              // under xvfb (CI wraps the test step in xvfb-run), where mesa's
              // llvmpipe provides software GL. Local runs stay headless —
              // desktop Firefox has real WebGL.
              ...(process.env.CI ? { headless: false } : {}),
              launchOptions: {
                firefoxUserPrefs: {
                  'webgl.force-enabled': true,
                  'webgl.disabled': false,
                },
              },
            },
          },
          {
            name: 'webkit',
            // Two WebKit processes on one runner can starve animation frames.
            ...(process.env.CI ? { workers: 1 } : {}),
            use: { ...devices['Desktop Safari'] },
          },
        ]
      : []),
  ],
})
