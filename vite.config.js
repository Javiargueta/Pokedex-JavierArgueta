import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/Pokedex-JavierArgueta/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'docs',
  },
})
