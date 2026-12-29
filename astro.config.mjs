// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://heritage-vietnam-imap.minhtudo.chatgpt.site/',
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  vite: {
    server: {
      allowedHosts: true,
    },
    preview: {
      allowedHosts: true,
    },
  },
  // Share the original design system without generating the Hanoi site's pages.
  srcDir: './src/gateway',
  integrations: [{
    name: 'national-gateway',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({ pattern: '/en', entrypoint: './src/national/Preview.astro', prerender: true });
        for (const [path, page] of [
          ['/heritage-listing', 'Listing'],
          ['/am-thuc', 'Cuisine'],
          ['/luu-tru', 'Stays'],
        ]) {
          for (const suffix of ['', '/en']) {
            injectRoute({ pattern: path + suffix, entrypoint: './src/national/' + page + '.astro', prerender: true });
          }
        }
      },
    },
  }],
});
