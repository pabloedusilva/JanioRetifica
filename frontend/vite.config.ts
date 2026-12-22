import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/**
 * Centraliza a compilação do aplicativo e o ambiente de testes.
 * O servidor local escuta somente na máquina de desenvolvimento.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 500,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/testes/setup.ts',
    css: true,
  },
})
