import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' keeps asset paths relative so the build works both on Vercel
// (served at the domain root) and in a nested preview path.
export default defineConfig({
  plugins: [react()],
  base: './',
})
