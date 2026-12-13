import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yahiaabusaif.github.io',
  trailingSlash: 'always',
  redirects: {
    '/blog/technichal-documentation-does-it-really/': '/blog/technical-documentation-does-it-really/',
    '/blog/llm-recap-2026/': '/blog/the-llm-challenges-we-are-taking-into-2027/',
  },
});
