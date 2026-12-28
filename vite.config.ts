import vue from '@vitejs/plugin-vue';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  plugins: [vue()],
  build: {
    copyPublicDir: !isSsrBuild,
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
}));
