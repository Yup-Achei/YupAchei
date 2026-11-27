import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Arquivo separado do vite.config.ts para o teste não carregar o plugin do Tailwind.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      // Entra tudo de src/, mesmo o que nenhum teste importa: é assim que o Sonar mede.
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
      // projectRoot na raiz do repositório, para o Sonar achar os arquivos do lcov.
      reporter: ['text-summary', ['lcovonly', { projectRoot: '..' }]],
    },
  },
})
