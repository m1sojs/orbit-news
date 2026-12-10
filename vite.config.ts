import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '') // reads NEWSAPI_KEY from .env.local (never sent to the browser)
  return {
    plugins: [react(), tailwindcss()],
    server: {
      // Dev twin of api/news.ts: /api/news/<endpoint> → newsapi.org/v2/<endpoint> with the key added
      proxy: {
        '/api/news': {
          target: 'https://newsapi.org/v2',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/news/, ''),
          headers: { 'X-Api-Key': env.NEWSAPI_KEY ?? '' },
        },
      },
    },
  }
})
