import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  optimizeDeps: {
    // Only exclude packages that reference @tensorflow/tfjs-node (Node.js native bindings)
    // which would crash esbuild. The webgl/core packages are safe to pre-bundle.
    exclude: [
      'upscaler',
      '@upscalerjs/esrgan-slim',
    ],
  },
  build: {
    chunkSizeWarningLimit: 10000,
    rollupOptions: {
      external: (id: string) => id.includes('@tensorflow/tfjs-node'),
    },
  },
  resolve: {
    alias: {
      '@tensorflow/tfjs-node': '/src/stubs/tfjs-node-stub.ts',
    },
  },
})
