import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const bareBase = (): Plugin => ({
  name: 'owner-bare-base',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (request.url === '/owner') request.url = '/owner/';
      else if (request.url?.startsWith('/owner?')) request.url = `/owner/${request.url.slice(6)}`;
      next();
    });
  },
});

export default defineConfig({
  base: '/owner/',
  plugins: [bareBase(), react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
