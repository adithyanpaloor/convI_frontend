import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://d9rd4m99-8000.inc1.devtunnels.ms',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
