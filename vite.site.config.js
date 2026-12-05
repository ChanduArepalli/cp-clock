// Builds the small website (site/) into dist-site/ (hosted on Netlify).
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { cpSync } from 'node:fs';

// the website shares the app's Draco decoder (public/draco) for compressed 3D models
const copyDraco = {
  name: 'copy-draco',
  closeBundle() {
    cpSync(resolve(__dirname, 'public/draco'), resolve(__dirname, 'dist-site/draco'), { recursive: true });
  },
};

export default defineConfig({
  root: resolve(__dirname, 'site'),
  base: './',
  publicDir: resolve(__dirname, 'site/public'),
  plugins: [copyDraco],
  server: { port: 5180, fs: { allow: [resolve(__dirname)] } },
  build: {
    outDir: resolve(__dirname, 'dist-site'),
    emptyOutDir: true,
    target: 'es2021',
    rollupOptions: {
      input: { index: resolve(__dirname, 'site/index.html'), characters: resolve(__dirname, 'site/characters.html') },
    },
  },
});
