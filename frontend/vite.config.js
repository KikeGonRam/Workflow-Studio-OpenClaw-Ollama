import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // En desarrollo, el frontend reenvía la API y el WebSocket al backend local
  // (en Docker lo hace nginx, ver nginx.conf).
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8080',
      '/socket.io': { target: 'http://127.0.0.1:8080', ws: true },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx'],
      thresholds: { statements: 85, branches: 80, functions: 85, lines: 85 },
      reporter: ['text-summary', 'text'],
    },
  },
})
