// Builds the small website (site/) into dist-site/ for GitHub Pages.
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'site'),
  base: './',
  publicDir: resolve(__dirname, 'site/public'),
  server: { port: 5180, fs: { allow: [resolve(__dirname)] } },
  build: {
    outDir: resolve(__dirname, 'dist-site'),
    emptyOutDir: true,
    target: 'es2021',
  },
});
