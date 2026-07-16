import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          motion: ['framer-motion'],
          charts: ['chart.js', 'react-chartjs-2', 'chartjs-plugin-zoom'],
          pdf: ['jspdf', 'jspdf-autotable'],
        },
      },
    },
  },
})
