import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiProxyTarget = env.VITE_PROXY_API || 'http://localhost:8000'
  const hmrClientPort = env.VITE_HMR_CLIENT_PORT
    ? Number(env.VITE_HMR_CLIENT_PORT)
    : undefined

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      watch: {
        usePolling: true,
      },
      // Proxy API/media so :5173 and :80 share the same backend (required for auth).
      proxy: {
        '/api': { target: apiProxyTarget, changeOrigin: true },
        '/media': { target: apiProxyTarget, changeOrigin: true },
      },
      hmr: hmrClientPort ? { clientPort: hmrClientPort } : undefined,
    },
    test: {
      globals: true,
      environment: 'jsdom',
    },
  }
})
