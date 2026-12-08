import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['@kobalab/majiang-core', '@kobalab/majiang-ai'],
  },
  build: {
    commonjsOptions: {
      include: [/majiang-core/, /majiang-ai/, /node_modules/],
    },
  },
});
