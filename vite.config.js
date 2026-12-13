import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5177,
    proxy: {
      '^/api/': {
        target: `http://127.0.0.1:${process.env.NEXORA_API_PORT || 3001}`,
        configure(proxy) {
          proxy.on('proxyReq', (proxyRequest, request) => {
            proxyRequest.setHeader('X-Forwarded-Host', request.headers.host)
            proxyRequest.setHeader('X-Forwarded-Proto', 'http')
          })
        },
      },
    },
  },
})