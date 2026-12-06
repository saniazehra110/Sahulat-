import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

function normalizeSameOriginProxy(proxy) {
  const rewrite = (proxyReq, req) => {
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && host && (origin === `https://${host}` || origin === `http://${host}`)) {
      proxyReq.setHeader('origin', 'http://localhost:3000');
    }
  };
  proxy.on('proxyReq', rewrite);
  proxy.on('proxyReqWs', rewrite);
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
    allowedHosts: ['.run.app', 'localhost', '127.0.0.1'],
    hmr: process.env.DISABLE_HMR !== 'true',
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: normalizeSameOriginProxy,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
        changeOrigin: true,
        configure: normalizeSameOriginProxy,
      },
    },
  },
});
