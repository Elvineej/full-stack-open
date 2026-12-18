import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './testSetup.js',
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.BLOG_API_TARGET || 'http://127.0.0.1:3004',
        changeOrigin: true
      }
    }
  }
})
