import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    {
      name: 'copy-to-root-index',
      closeBundle() {
        const builtApp = path.resolve(__dirname, 'dist/app.html')
        const distIndex = path.resolve(__dirname, 'dist/index.html')
        const rootIndex = path.resolve(__dirname, 'index.html')
        if (fs.existsSync(builtApp)) {
          fs.copyFileSync(builtApp, distIndex)
          fs.copyFileSync(builtApp, rootIndex)
        }
      },
    },
  ],
  build: {
    rollupOptions: {
      input: 'app.html',
    },
  },
})
