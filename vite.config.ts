import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    outDir: 'dist/client',
    rollupOptions: { input: { app: resolve('index.html'), lab: resolve('lab.html') } },
  },
})
