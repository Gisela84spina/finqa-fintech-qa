import { defineConfig } from '@playwright/test';

export default defineConfig({
  
  testDir: './tests',
  testIgnore: '**/mobile/**',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3000',
  },
  webServer: {
    command: 'node src/server.js',
    url: 'http://localhost:3000/api/v1/accounts/CTA-100/balance',
    reuseExistingServer: !process.env.CI,
  },
});
