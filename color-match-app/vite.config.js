import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // Ganti 'color-matcher' dengan nama repository yang Anda buat di Tahap 1
  base: '/color-firman/', 
})