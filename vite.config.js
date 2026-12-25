import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Сайт лежит на https://<ник>.github.io/portfolio/, поэтому при сборке base = /portfolio/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/portfolio/' : '/',
  plugins: [react()],
}))
