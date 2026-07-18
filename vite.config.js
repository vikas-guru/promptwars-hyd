import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: { port: 5173, host: true },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{js,ts}'],
    coverage: { provider: 'v8', include: ['src/lib/**/*.js'] },
  },
})
