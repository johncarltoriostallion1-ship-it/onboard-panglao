import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'

const IMG = 'https://azrmegimaqjzyoraotpg.supabase.co/storage/v1/object/public/media/legacy'

export default defineConfig({
  plugins: [
    react(),
    // dev only: open /admin as the admin page
    { name: 'admin-route', configureServer(s) { s.middlewares.use((req, _res, next) => { if (req.url === '/admin' || req.url === '/admin/') req.url = '/admin.html'; next() }) } },
  ],
  server: { proxy: { '/img': { target: IMG, changeOrigin: true, rewrite: (p) => p.replace(/^\/img/, '') } } },
  build: { rollupOptions: { input: { main: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin.html') } } },
})
