import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('./dev/', import.meta.url)),
  server: {
    fs: { allow: [fileURLToPath(new URL('./', import.meta.url))] },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
});
