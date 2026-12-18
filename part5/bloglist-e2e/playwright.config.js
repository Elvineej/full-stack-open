const { defineConfig } = require('@playwright/test')
const path = require('node:path')

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90000, 
  expect: { timeout: 30000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:5182',
    channel: 'msedge',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      name: 'Backend',
      command: 'node index.js',
      cwd: path.resolve(__dirname, '../../part4/bloglist'),
      url: 'http://127.0.0.1:3005/api/blogs',
      env: {
        NODE_ENV: 'test',
        PORT: '3005',
        TEST_MONGODB_URI:
          'mongodb://127.0.0.1:27018/fso_bloglist_e2e',
      },
      reuseExistingServer: false,
      timeout: 120000,
    },
    {
      name: 'Frontend',
      command: 'npm run dev -- --host 127.0.0.1 --port 5182 --strictPort',
      cwd: path.resolve(__dirname, '../bloglist-frontend'),
      url: 'http://127.0.0.1:5182',
      env: {
        BLOG_API_TARGET: 'http://127.0.0.1:3005',
      },
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
})