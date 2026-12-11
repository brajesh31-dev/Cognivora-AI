import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { bundleNotices } from './scripts/bundle-notices.js'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), bundleNotices()],
})
