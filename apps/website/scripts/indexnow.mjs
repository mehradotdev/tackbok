// Tells Bing and the other IndexNow search engines about new or changed pages.
// Google doesn't use IndexNow; it reads the sitemap.
//
// Usage (from apps/website), once the change is live: bun run indexnow /changelog
// Send only pages that changed; IndexNow asks for that.

const SITE = 'https://tackbok.org';
// Public by design: it matches public/<key>.txt, which proves we own the site.
const KEY = 'd7ab2e233904a2c26771290a60f0bc08';

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Page paths only: no other sites, blanks, queries or fragments.
const paths = [...new Set(process.argv.slice(2))];
if (!paths.length || !paths.every((path) => /^\/(?!\/)[^?#\s\\]*$/.test(path))) {
  fail('Usage: bun run indexnow /changelog /faq');
}
const urlList = paths.map((path) => SITE + path);

const keyFile = await fetch(`${SITE}/${KEY}.txt`);
if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) {
  fail('The key file is not live yet.');
}
for (const url of urlList) {
  const { status } = await fetch(url, { redirect: 'manual' });
  if (status !== 200) fail(`${url} returned ${status}, expected 200. Is it deployed?`);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, urlList }),
});
if (!response.ok) fail(`IndexNow returned ${response.status}: ${await response.text()}`);
console.log(`IndexNow accepted ${urlList.length} URL(s) (${response.status}).`);
