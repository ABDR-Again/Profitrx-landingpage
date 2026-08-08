import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        thankYou: resolve(import.meta.dirname, 'thank-you-growth-audit-7k3m92/index.html')
      }
    }
  }
});
