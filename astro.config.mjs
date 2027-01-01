// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://heritage-imap.motionmediavn.com/',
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

  srcDir: './src/gateway',
  integrations: [{
    name: 'national-gateway',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        for (const page of ['index', 'map', 'heritage-mach-ban', 'places/[slug]']) {
          injectRoute({
            pattern: '/[destination]' + (page === 'index' ? '' : '/' + page),
            entrypoint: './src/pages/[destination]/' + page + '.astro',
            prerender: true,
          });
        }
        injectRoute({ pattern: '/en', entrypoint: './src/national/Preview.astro', prerender: true });
        injectRoute({ pattern: '/privileges/cashback-platinum/en', entrypoint: './src/gateway/pages/privileges/cashback-platinum.astro', prerender: true });
        for (const [path, page] of [
          ['/heritage-stories/thanh-pho-ho-chi-minh', 'CityStory'],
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
