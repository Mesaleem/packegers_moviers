import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In development, /api requests are forwarded to the Laravel server,
// so the browser never needs CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    fs: { allow: ['.', '../api/resources/seo'] },
    proxy: {
      '/sitemap.xml': 'http://127.0.0.1:8000',
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
