// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from "@tailwindcss/vite";
import kodaDark, { rainbowDelimiters } from './themes/koda-dark.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import callouts from './lib/callouts.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://antsav.me',
  integrations: [
    react(),
    mdx(),
  ],
  markdown: {
    processor: satteri({ mdastPlugins: [callouts] }),
    shikiConfig: {
      theme: kodaDark,
      transformers: [rainbowDelimiters],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
