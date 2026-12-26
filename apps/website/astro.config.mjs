// @ts-check

import { readdirSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Sitemap <lastmod> only for pages that show a date: the "Last checked" date of
// the import and compare pages, the "Last updated" date of /privacy and /terms,
// and the newest release on /changelog. Other pages get none rather than a guess
// (the deploy builds use shallow clones, so git dates aren't reliable).
/** @param {string} path */
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
/**
 * A real calendar date as YYYY-MM-DD, or undefined.
 * @param {string | undefined} value
 */
const isoDay = (value) => {
  const date = value
    ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : `${value} UTC`)
    : null;
  const day =
    date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : undefined;
  // Reject dates that roll over, such as 2026-02-31.
  return day && (!/^\d{4}-/.test(value ?? '') || day === value) ? day : undefined;
};
/** @type {Map<string, string>} URL path to YYYY-MM-DD */
const lastmodByPath = new Map();
/** @param {string} path @param {string | undefined} day */
const addLastmod = (path, day) => {
  if (day) lastmodByPath.set(path, day);
  else console.warn(`[sitemap] No date found for ${path}, so it gets no <lastmod>.`);
};
for (const dir of ['import', 'compare']) {
  for (const file of readdirSync(new URL(`./src/content/${dir}/`, import.meta.url))) {
    if (!file.endsWith('.md')) continue;
    const match = read(`./src/content/${dir}/${file}`).match(
      /^lastChecked:\s*['"]?(\d{4}-\d{2}-\d{2})['"]?\s*$/m,
    );
    addLastmod(`/${dir}/${file.slice(0, -3)}`, isoDay(match?.[1]));
  }
}
for (const page of ['privacy', 'terms']) {
  // For example: const lastUpdated = 'December 6, 2026';
  const match = read(`./src/pages/${page}.astro`).match(
    /const lastUpdated = ['"](.+)['"];/,
  );
  addLastmod(`/${page}`, isoDay(match?.[1]));
}

/**
 * The newest release's date, from the built page: releases are read from GitHub
 * during the build, and the sitemap is written after the pages.
 */
const changelogDay = () => {
  let day;
  try {
    const page = read('./dist/changelog.html');
    day = isoDay(page.match(/<time datetime="([^"]+)"/)?.[1]);
  } catch {
    // An error thrown here would drop the whole sitemap, not only this date.
  }
  if (!day)
    console.warn('[sitemap] No date found for /changelog, so it gets no <lastmod>.');
  return day;
};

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
        const path = new URL(item.url).pathname;
        const lastmod = path === '/changelog' ? changelogDay() : lastmodByPath.get(path);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
