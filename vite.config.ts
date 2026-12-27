import vue from '@vitejs/plugin-vue';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  plugins: [vue()],
  build: {
    chunkSizeWarningLimit: 1600
  },
  server: {
    // Native Windows file events are unreliable on the P: network share.
    watch: {
      usePolling: process.platform === 'win32',
      interval: 500
    }
  },
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(import.meta.dirname, 'src') },
      { find: '@pages', replacement: path.resolve(import.meta.dirname, 'src/pages') },
      { find: '@comp', replacement: path.resolve(import.meta.dirname, 'src/components') }
    ]
  }
});
