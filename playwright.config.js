import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: ['tests/*.spec.js', 'demo/tests/*.spec.js'],
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: { stderr: 'ignore', command: 'npm start', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI },
});
