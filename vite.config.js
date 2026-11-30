import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the built site works from any host or subfolder
// (Netlify drag-and-drop, GitHub Pages, a plain file:// preview, etc.)
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    // Allow tunnel hostnames through Vite's host check, so
    // `npx cloudflared tunnel --url http://localhost:5173` or
    // `ngrok http 5173` is viewable. A leading dot matches any subdomain.
    allowedHosts: [
      '.trycloudflare.com',
      '.ngrok-free.dev',
      '.ngrok-free.app',
      '.ngrok.io',
      '.ngrok.app',
    ],
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})
