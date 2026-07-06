import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2018',
    cssMinify: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          data: ['./src/data/brands.js', './src/data/brands-new.js'],
        },
      },
    },
  },
});
