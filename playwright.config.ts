import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:43761', channel: process.platform === 'win32' ? 'chrome' : undefined },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 43761 --strictPort', url: 'http://127.0.0.1:43761', reuseExistingServer: false },
})
