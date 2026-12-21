import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// base path matches the GitHub Pages project URL in production builds;
// dev server stays at / so local preview works unchanged.
// Two pages: the original site (index.html) and NACRE-12 (nacre/index.html).
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/ironman-portfolio/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        nacre: resolve(import.meta.dirname, 'nacre/index.html'),
      },
    },
  },
}))
