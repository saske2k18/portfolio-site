const { defineConfig } = require('@playwright/test');

// A separate test origin avoids attaching to a different worktree's review server.
const port = process.env.PORTFOLIO_TEST_PORT || '4397';
const baseURL = 'http://127.0.0.1:' + port;

module.exports = defineConfig({
  testDir: './tests',
  outputDir: './artifacts/playwright-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: './artifacts/playwright-report', open: 'never' }]
  ],
  fullyParallel: Boolean(process.env.CI),
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 1,
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    reducedMotion: 'reduce'
  },
  webServer: {
    command: 'node server.js',
    url: baseURL,
    env: { PORT: port },
    reuseExistingServer: !process.env.CI,
    timeout: 30000
  }
});
