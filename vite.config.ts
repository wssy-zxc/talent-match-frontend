import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

const PORT = Number(process.env.PORT) || 3000

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: PORT,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: PORT,
    allowedHosts: true,
  },
})
