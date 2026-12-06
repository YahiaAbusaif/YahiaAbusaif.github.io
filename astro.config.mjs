import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yahiaabusaif.github.io',
  trailingSlash: 'always',
  redirects: {
    '/blog/technichal-documentation-does-it-really/': '/blog/technical-documentation-does-it-really/',
  },
});
