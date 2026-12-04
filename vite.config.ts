import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // unkernel finds its kernel with new URL('./unkernel.wasm', import.meta.url); pre-bundling
  // it into .vite/deps breaks that relative path in dev.
  optimizeDeps: { exclude: ['unkernel'] },
})
