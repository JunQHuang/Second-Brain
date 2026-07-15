import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { saveApiPlugin } from './server/save-api.js'

export default defineConfig({
  plugins: [react(), saveApiPlugin()],
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
})
