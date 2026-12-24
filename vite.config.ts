import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // En développement, l'API vient du serveur Node (yarn dev:server)
  server: {
    port: 5174,
    proxy: { '/api': 'http://localhost:5173' },
  },
})
