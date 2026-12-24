// Test a disposable copy; never modify the real inputs or exports.
import assert from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  cp,
  symlink,
  readFile,
  writeFile,
  rm,
  readdir,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { presets } from './presets.mjs';

const source = dirname(fileURLToPath(import.meta.url));
const root = resolve(source, '../..');
const sharp = createRequire(resolve(root, 'apps/website/package.json'))('sharp');
const temp = await mkdtemp(resolve(tmpdir(), 'tackbok-screenshots-'));
const fixture = resolve(temp, 'marketing/screenshots');
const run = (...args) =>
  spawnSync(process.execPath, [resolve(fixture, 'render.mjs'), ...args], {
    encoding: 'utf8',
  });
const succeeded = (result) => assert.equal(result.status, 0, result.stderr);
const failed = (result, pattern) => {
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, pattern);
};
try {
  await mkdir(fixture, { recursive: true });
  for (const name of [
    'render.mjs',
    'presets.mjs',
    'inputs.json',
    'panels.json',
    'fonts.conf',
    'captions',
  ]) {
    await cp(resolve(source, name), resolve(fixture, name), { recursive: true });
  }
  await cp(
    resolve(root, 'apps/website/src/assets/screenshots'),
    resolve(temp, 'apps/website/src/assets/screenshots'),
    { recursive: true },
  );
  await mkdir(resolve(temp, 'apps/mobile/assets'), { recursive: true });
  await symlink(
    resolve(root, 'apps/mobile/assets/icons'),
    resolve(temp, 'apps/mobile/assets/icons'),
  );
  await mkdir(resolve(temp, 'apps/website'), { recursive: true });
  await writeFile(resolve(temp, 'apps/website/package.json'), '{}');
  await symlink(resolve(root, 'node_modules'), resolve(temp, 'node_modules'));
  await symlink(
    resolve(root, 'apps/mobile/assets/fonts'),
    resolve(temp, 'apps/mobile/assets/fonts'),
  );

  failed(run('--target=unknown'), /Usage:/);
  failed(run('--locale=xx'), /No captions/);
  succeeded(run('--check'));
  await assert.rejects(readdir(resolve(fixture, 'output')), { code: 'ENOENT' });
  succeeded(run('--locale=en'));
  const output = resolve(fixture, 'output');
  const panelCount = JSON.parse(
    await readFile(resolve(fixture, 'panels.json'), 'utf8'),
  ).length;
  const pngs = async (folder) =>
    (await readdir(resolve(output, folder)))
      .filter((file) => file.endsWith('.png'))
      .sort();
  for (const [name, size] of Object.entries(presets)) {
    for (const folder of size.folders) {
      const path = `${size.store}/en-US/${folder}`;
      const files = await pngs(path);
      assert.equal(files.length, panelCount, path);
      assert.match(
        files[0],
        new RegExp(`^01-[a-z-]+-en-US-${folder.replace('.', '\\.')}\\.png$`),
      );
      for (const file of files) {
        const metadata = await sharp(resolve(output, path, file)).metadata();
        assert.equal(metadata.width, size.width, file);
        assert.equal(metadata.height, size.height, file);
        assert.equal(metadata.hasAlpha, false, file);
      }
    }
    await readFile(resolve(output, `contact-sheets/en-${name}.png`));
  }
  const inputPath = resolve(fixture, 'inputs.json');
  const original = await readFile(inputPath, 'utf8');
  // A sentinel shows whether a failing run wrote anything: a real rewrite would
  // replace it, even with identical panel bytes.
  const sentinelPath = resolve(
    output,
    'app-store/en-US/iphone-6.3',
    (await pngs('app-store/en-US/iphone-6.3'))[0],
  );
  await writeFile(sentinelPath, 'sentinel');
  const inputs = JSON.parse(original);
  inputs.tablet.revisit.file = 'ipad/missing.webp';
  await writeFile(inputPath, JSON.stringify(inputs));
  failed(run(), /missing\.webp/);
  assert.equal(await readFile(sentinelPath, 'utf8'), 'sentinel');
  inputs.ios.timeline.file = '../../../package.json';
  await writeFile(inputPath, JSON.stringify(inputs));
  failed(run('--target=iphone-63'), /Input escapes/);
  const cropInputs = JSON.parse(original);
  cropInputs.android.timeline.crop = { left: 0, top: 0, width: 99999, height: 10 };
  await writeFile(inputPath, JSON.stringify(cropInputs));
  failed(run('--target=play-phone'), /Invalid capture crop/);
  await writeFile(inputPath, original);
  const panelsPath = resolve(fixture, 'panels.json');
  const originalPanels = await readFile(panelsPath, 'utf8');
  const panels = JSON.parse(originalPanels);
  const fan = panels.find((panel) => panel.layout === 'fan');
  fan.captures.pop();
  await writeFile(panelsPath, JSON.stringify(panels));
  failed(run('--target=iphone-63'), /Incorrect capture count/);
  await writeFile(panelsPath, originalPanels);
  const captionsPath = resolve(fixture, 'captions/en.json');
  const captions = JSON.parse(await readFile(captionsPath, 'utf8'));
  const firstId = Object.keys(captions)[0];
  const cardTitle = captions['08-yours'].title;
  const fanTitle = captions[fan.id].title;
  captions[fan.id].title = 'One line';
  await writeFile(captionsPath, JSON.stringify(captions));
  failed(run('--target=iphone-63', '--locale=en'), /Fan stops short/);
  captions[fan.id].title = fanTitle;
  captions['08-yours'].tagline = '';
  await writeFile(captionsPath, JSON.stringify(captions));
  failed(run('--target=iphone-63'), /Missing caption/);
  captions['08-yours'] = { title: cardTitle, tagline: 'Long tagline '.repeat(100) };
  await writeFile(captionsPath, JSON.stringify(captions));
  failed(run('--target=iphone-63'), /overflows/);
  captions['08-yours'] = { title: cardTitle };
  captions[firstId].title = 'Very long headline '.repeat(100);
  await writeFile(captionsPath, JSON.stringify(captions));
  failed(run('--target=iphone-63'), /overflows/);
  delete captions[firstId];
  await writeFile(captionsPath, JSON.stringify(captions));
  failed(run('--target=iphone-63'), /Missing caption/);
  assert.equal(await readFile(sentinelPath, 'utf8'), 'sentinel');
  console.log(
    'Passed: every export size and store folder, opaque PNGs, check-only mode, invalid target and locale, missing input, path bounds, crop bounds, fan capture count and reach, text and tagline overflow, missing caption or tagline, and validation failures preserving exports.',
  );
} finally {
  await rm(temp, { recursive: true, force: true });
}
