import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built app works from any sub-path (GitHub Pages, a folder, file hosting).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
});
