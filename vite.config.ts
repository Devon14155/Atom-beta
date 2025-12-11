import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve('.'),
    },
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          // Split heavy PDF library
          pdf: ['pdfjs-dist'],
          // Split AI SDKs
          ai: ['@google/genai'],
          // Split Vendor libs
          vendor: ['react', 'react-dom', 'react-router-dom'],
          // Split UI utilities
          ui: ['lucide-react', 'clsx']
        }
      }
    }
  }
});