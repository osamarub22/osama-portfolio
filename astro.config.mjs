// @ts-check
import { defineConfig } from 'astro/config';

// Netlify exposes the production URL as process.env.URL during builds.
export default defineConfig({
  site: process.env.URL,
  output: 'static',
  image: { layout: 'constrained' },
  build: { inlineStylesheets: 'auto' },
});
