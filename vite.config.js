import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { bundleNotices } from './scripts/bundle-notices.js'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    bundleNotices(),
    {
      name: 'local-demo-content-policy',
      apply: 'build',
      transformIndexHtml() {
        return [{
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'",
          },
          injectTo: 'head-prepend',
        }]
      },
    },
  ],
})
