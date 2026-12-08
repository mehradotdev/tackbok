// @ts-check

import { readdirSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Sitemap <lastmod> only for pages that show a date: the "Last checked" date of
// the import and compare pages, and the "Last updated" date of /privacy and
// /terms. Other pages get none rather than a guess (the deploy builds use
// shallow clones, so git dates aren't reliable).
/** @param {string} path */
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
/** @type {Map<string, string>} URL path to YYYY-MM-DD */
const lastmodByPath = new Map();
for (const dir of ['import', 'compare']) {
  for (const file of readdirSync(new URL(`./src/content/${dir}/`, import.meta.url))) {
    if (!file.endsWith('.md')) continue;
    const date = read(`./src/content/${dir}/${file}`).match(
      /^lastChecked: (\d{4}-\d{2}-\d{2})$/m,
    )?.[1];
    if (date) lastmodByPath.set(`/${dir}/${file.slice(0, -3)}`, date);
  }
}
for (const page of ['privacy', 'terms']) {
  // For example: const lastUpdated = 'December 6, 2026';
  const label = read(`./src/pages/${page}.astro`).match(
    /const lastUpdated = '(.+)';/,
  )?.[1];
  const date = label ? new Date(`${label} UTC`) : undefined;
  if (date && !Number.isNaN(date.getTime())) {
    lastmodByPath.set(`/${page}`, date.toISOString().slice(0, 10));
  }
}

// https://astro.build/config
export default defineConfig({
  site: 'https://tackbok.org',
  output: 'static',
  // URLs have no trailing slash (/faq); wrangler.toml redirects /faq/ to /faq.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = lastmodByPath.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
