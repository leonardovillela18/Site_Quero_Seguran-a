import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api/cotacoes-agro': {
        target: 'https://www.paginarural.com.br',
        changeOrigin: true,
        rewrite: () => '/indicadores',
        configure(proxy) {
          proxy.on('proxyReq', request => {
            request.removeHeader('cookie');
            request.removeHeader('authorization');
          });
          proxy.on('proxyRes', response => {
            delete response.headers['set-cookie'];
            response.headers['content-type'] = 'text/plain; charset=utf-8';
            response.headers['x-content-type-options'] = 'nosniff';
          });
        },
      },
    },
  },
});
