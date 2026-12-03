import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    // Support older phones too (iOS 13+, Android Chrome 80+), not only the newest browsers.
    target: ['es2019', 'safari13', 'chrome80'],
    cssTarget: ['safari13', 'chrome80'],
  },
})
