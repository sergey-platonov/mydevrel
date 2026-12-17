// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.SITE_URL || 'https://mydevrel.ru';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  integrations: [vue()],
  vite: {
    plugins: [tailwindcss()],
  },
});
