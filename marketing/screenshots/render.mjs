import { presets, storeLocales } from './presets.mjs';
import { createRequire } from 'node:module';
import { access, readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

// Reuse the existing, locked website image dependency without changing the app.
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
// Fontconfig resolves its relative cache directory from the working directory.
// Keep that cache beside this tool even when invoked from the repository root.
const invocationDirectory = process.cwd();
process.chdir(here);
await mkdir(resolve(here, '.cache/fonts'), { recursive: true });
const fontConfig = resolve(here, 'fonts.conf');
// Set this at process startup: Bun's native image libraries may not see later
// mutations of process.env. The child inherits the exact same CLI arguments.
if (
  process.env.FONTCONFIG_FILE !== fontConfig ||
  process.env.PANGOCAIRO_BACKEND !== 'fc'
) {
  const child = spawnSync(process.execPath, process.argv.slice(1), {
    cwd: invocationDirectory,
    env: { ...process.env, FONTCONFIG_FILE: fontConfig, PANGOCAIRO_BACKEND: 'fc' },
    stdio: 'inherit',
  });
  if (child.error) throw child.error;
  process.exit(child.status ?? 1);
}
const require = createRequire(resolve(root, 'apps/website/package.json'));
const sharp = require('sharp');

const usage =
  'Usage: bun marketing/screenshots/render.mjs [--check] [--target=<name>] [--locale=<code>] [--out=<dir>]\n' +
  `  targets: ${Object.keys(presets).join(', ')}`;
const args = process.argv.slice(2);
const option = (name) => {
  const matches = args.filter((arg) => arg.startsWith(`--${name}=`));
  if (matches.length > 1) throw new Error(usage);
  return matches[0]?.slice(name.length + 3);
};
if (args.some((arg) => arg !== '--check' && !/^--(target|locale|out)=./.test(arg))) {
  throw new Error(usage);
}
const check = args.includes('--check');
const targetName = option('target');
if (targetName && !Object.hasOwn(presets, targetName)) throw new Error(usage);
const targets = targetName ? [targetName] : Object.keys(presets);
const outRoot = resolve(invocationDirectory, option('out') ?? resolve(here, 'output'));

const captionFiles = (await readdir(resolve(here, 'captions')))
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.slice(0, -5));
const localeArg = option('locale');
if (localeArg && !captionFiles.includes(localeArg)) {
  throw new Error(`No captions/${localeArg}.json`);
}
const locales = localeArg ? [localeArg] : captionFiles;
for (const locale of locales) {
  for (const name of targets) {
    const store = presets[name].store;
    if (!(storeLocales[locale]?.[store]?.length > 0))
      throw new Error(`No ${store} locales for ${locale} in presets.mjs`);
  }
}

const inputs = JSON.parse(await readFile(resolve(here, 'inputs.json'), 'utf8'));
const panels = JSON.parse(await readFile(resolve(here, 'panels.json'), 'utf8'));

const palette = {
  paper: { bg: '#F7F0E2', fg: '#34382D', sub: '#5E6152', wash: '#EBDFC3' },
  rose: { bg: '#F3E4DE', fg: '#47332E', sub: '#6E5750', wash: '#E5C8BA' },
  ink: { bg: '#283A35', fg: '#F8F0DF', sub: '#D1BD89', wash: '#3C5146' },
  sage: { bg: '#E7EBDC', fg: '#303F34', sub: '#556453', wash: '#CED8BC' },
};
const layouts = ['bottom', 'top', 'dual', 'fan', 'card'];
// Google Play takes at most 8 screenshots per slot; file names drop the "NN-".
if (panels.length < 1 || panels.length > 8) throw new Error('Expected 1–8 panels');
if (new Set(panels.map((panel) => panel.id)).size !== panels.length) {
  throw new Error('Duplicate panel IDs');
}
for (const panel of panels) {
  if (!/^\d{2}-[a-z0-9-]+$/.test(panel.id))
    throw new Error(`Invalid panel ID: ${panel.id}`);
  if (!palette[panel.theme] || !layouts.includes(panel.layout)) {
    throw new Error(`Unknown theme/layout: ${panel.id}`);
  }
  const count = { dual: 2, fan: 6, card: 0 }[panel.layout] ?? 1;
  if (panel.captures.length !== count)
    throw new Error(`Incorrect capture count: ${panel.id}`);
  const missing = targets.find((name) => panel.layout === 'fan' && !presets[name].fan);
  if (missing) throw new Error(`No fan settings for ${missing} in presets.mjs`);
}

const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const uri = (buffer) => `data:image/png;base64,${buffer.toString('base64')}`;
const pngImage = (buffer, x, y, w, h) =>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" href="${uri(buffer)}"/>`;

const googleFont = (path) => resolve(root, 'node_modules/@expo-google-fonts', path);
const figtree = {
  title: {
    family: 'Figtree Bold',
    file: resolve(root, 'apps/mobile/assets/fonts/Figtree_700Bold.ttf'),
  },
  subtitle: {
    family: 'Figtree Medium',
    file: googleFont('figtree/500Medium/Figtree_500Medium.ttf'),
  },
};
// Caption languages Figtree can't write. Without this, Pango takes the missing
// letters from another bundled font and mixes two fonts in one title.
const captionFonts = {
  ru: {
    title: { family: 'Inter Bold', file: googleFont('inter/700Bold/Inter_700Bold.ttf') },
    subtitle: {
      family: 'Inter Medium',
      file: googleFont('inter/500Medium/Inter_500Medium.ttf'),
    },
  },
};
// Pango silently uses another font when a file is missing, so stop here instead.
for (const { title, subtitle } of [figtree, ...Object.values(captionFonts)]) {
  await Promise.all([access(title.file), access(subtitle.file)]);
}

// Pango shapes and measures the real text with the bundled fonts. Returns the
// rendered PNG and its size; the caller places it.
async function shapeText(text, font, size, color, maxWidth) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('Empty copy');
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escape(text)}</span>`,
      font: `${font.family} ${size}`,
      fontfile: font.file,
      width: Math.floor(maxWidth),
      wrap: 'word',
      align: 'centre',
      rgba: true,
      dpi: 72,
      spacing: Math.round(size * 0.12),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  if (info.width > maxWidth) throw new Error(`Copy overflows its layout: ${text}`);
  return { data, width: info.width, height: info.height };
}

// Wraps to the narrowest width that keeps the same number of lines, so a
// wrapped subtitle has even lines instead of one word left on the last line.
async function shapeBalanced(text, font, size, color, maxWidth) {
  const widest = await shapeText(text, font, size, color, maxWidth);
  let best = widest;
  let [low, high] = [maxWidth / 2, maxWidth];
  while (high - low > 8) {
    const mid = (low + high) / 2;
    // A word wider than `mid` overflows and throws: also too narrow.
    const shaped = await shapeText(text, font, size, color, mid).catch(() => null);
    if (!shaped || shaped.height > widest.height) low = mid;
    else [best, high] = [shaped, mid];
  }
  return best;
}

// Title, with an optional subtitle under it, centred on the canvas. Fails
// rather than shrinking text.
async function caption(copy, fonts, colors, width, scale, maxHeight) {
  const maxWidth = width - 120;
  const title = await shapeText(
    copy.title,
    fonts.title,
    Math.round(100 * scale),
    colors.fg,
    maxWidth,
  );
  if (!copy.subtitle) {
    if (title.height > maxHeight) {
      throw new Error(
        `Copy overflows its layout (${title.height}px > ${maxHeight}px): ${copy.title}`,
      );
    }
    const place = (y) =>
      pngImage(title.data, (width - title.width) / 2, y, title.width, title.height);
    return { height: title.height, place };
  }
  const subtitle = await shapeBalanced(
    copy.subtitle,
    fonts.subtitle,
    Math.round(42 * scale),
    colors.sub,
    maxWidth,
  );
  const gap = Math.round(26 * scale);
  const height = title.height + gap + subtitle.height;
  if (height > maxHeight) {
    throw new Error(
      `Copy overflows its layout (${height}px > ${maxHeight}px): ${copy.title}`,
    );
  }
  const place = (y) =>
    pngImage(title.data, (width - title.width) / 2, y, title.width, title.height) +
    pngImage(
      subtitle.data,
      (width - subtitle.width) / 2,
      y + title.height + gap,
      subtitle.width,
      subtitle.height,
    );
  return { height, place };
}

// Status bar height in pixels per capture set; frameless cards crop it off.
const statusBar = { ios: 162, android: 64, tablet: 52 };

async function capture(key, input, frame) {
  const entry = inputs[input]?.[key];
  if (!entry || typeof entry.file !== 'string')
    throw new Error(`Missing input: ${input}/${key}`);
  // Raw captures are shared with the website; see the README there.
  const base = resolve(root, 'apps/website/src/assets/screenshots');
  const path = resolve(base, entry.file);
  const rel = relative(base, path);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel))
    throw new Error('Input escapes the screenshots directory');
  const data = await readFile(path);
  const metadata = await sharp(data).metadata();
  const [minWidth, minHeight] = input === 'tablet' ? [1640, 2360] : [1080, 2340];
  if (
    metadata.width < minWidth ||
    metadata.height < minHeight ||
    metadata.height <= metadata.width
  ) {
    throw new Error(`Undersized or wrong orientation: ${entry.file}`);
  }
  let region = { left: 0, top: 0, width: metadata.width, height: metadata.height };
  if (entry.crop) {
    const { left, top, width, height } = entry.crop;
    if (
      ![left, top, width, height].every(Number.isInteger) ||
      left < 0 ||
      top < 0 ||
      width <= 0 ||
      height <= 0 ||
      left + width > metadata.width ||
      top + height > metadata.height
    ) {
      throw new Error(`Invalid capture crop: ${input}/${key}`);
    }
    region = { left, top, width, height };
  }
  const card = frame === 'card';
  if (card) {
    // A frameless card shows no status bar. It is measured on the full capture,
    // so an entry crop that already starts below it loses nothing more.
    const skip = Math.max(0, statusBar[input] - region.top);
    region = { ...region, top: region.top + skip, height: region.height - skip };
    if (region.height <= 0) throw new Error(`Crop is only status bar: ${input}/${key}`);
  }
  let image = sharp(data).rotate();
  if (region.width !== metadata.width || region.height !== metadata.height)
    image = image.extract(region);
  const { data: png, info } = await image.png().toBuffer({ resolveWithObject: true });
  // The emulator's screen has square corners, so Android draws the clock right
  // in the corner; a tighter radius keeps it visible. Its status bar is also
  // shorter than iOS's, so the camera moves up to stay inside it.
  const android = input === 'android' && !card;
  return {
    png,
    ratio: info.height / info.width,
    corner: android ? 0.05 : undefined,
    camera: android ? { y: 0.026, r: 0.018 } : { y: 0.06, r: 0.022 },
  };
}

// A generic device drawn from plain shapes (no Apple or Samsung artwork), as in
// apps/website/scripts/frame-screenshots.mjs, or (`kind` 'card') a frameless
// rounded card. `screenWidth` is in canvas units.
const bezelOf = (kind) => ({ phone: 0.03, tablet: 0.035, card: 0 })[kind];
let clipId = 0;
function device(shot, kind, x, y, screenWidth) {
  const phone = kind === 'phone';
  const id = `screen-${clipId++}`;
  const screenHeight = screenWidth * shot.ratio;
  if (kind === 'card') {
    const r = screenWidth * 0.045;
    let svg = `<rect x="${x + 10}" y="${y + 22}" width="${screenWidth}" height="${screenHeight}" rx="${r}" fill="#000" opacity=".14"/>`;
    svg += `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${screenWidth}" height="${screenHeight}" rx="${r}"/></clipPath></defs>`;
    svg += `<g clip-path="url(#${id})">${pngImage(shot.png, x, y, screenWidth, screenHeight)}</g>`;
    svg += `<rect x="${x + 1}" y="${y + 1}" width="${screenWidth - 2}" height="${screenHeight - 2}" rx="${r}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="2"/>`;
    return { svg, width: screenWidth, height: screenHeight };
  }
  const bezel = screenWidth * bezelOf(kind);
  const radius = screenWidth * (shot.corner ?? (phone ? 0.115 : 0.04));
  const bodyWidth = screenWidth + bezel * 2;
  const bodyHeight = screenHeight + bezel * 2;
  const outer = radius + bezel;
  const button = screenWidth * 0.008;
  let svg = `<rect x="${x + 14}" y="${y + 30}" width="${bodyWidth}" height="${bodyHeight}" rx="${outer}" fill="#000" opacity=".16"/>`;
  if (phone) {
    svg += `<rect x="${x + bodyWidth - 2}" y="${y + bodyHeight * 0.17}" width="${button + 2}" height="${bodyHeight * 0.12}" rx="${button}" fill="#3a3d42"/>`;
    svg += `<rect x="${x + bodyWidth - 2}" y="${y + bodyHeight * 0.33}" width="${button + 2}" height="${bodyHeight * 0.07}" rx="${button}" fill="#3a3d42"/>`;
  }
  svg += `<defs><linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b5f66"/><stop offset=".5" stop-color="#2b2e33"/><stop offset="1" stop-color="#4a4e55"/></linearGradient><clipPath id="${id}"><rect x="${x + bezel}" y="${y + bezel}" width="${screenWidth}" height="${screenHeight}" rx="${radius}"/></clipPath></defs>`;
  svg += `<rect x="${x}" y="${y}" width="${bodyWidth}" height="${bodyHeight}" rx="${outer}" fill="url(#${id}-edge)"/>`;
  svg += `<rect x="${x + 3}" y="${y + 3}" width="${bodyWidth - 6}" height="${bodyHeight - 6}" rx="${outer - 3}" fill="#121315"/>`;
  svg += `<g clip-path="url(#${id})">${pngImage(shot.png, x + bezel, y + bezel, screenWidth, screenHeight)}</g>`;
  if (phone) {
    // Hole-punch camera, centred in the status bar.
    const r = screenWidth * shot.camera.r;
    svg += `<circle cx="${x + bodyWidth / 2}" cy="${y + bezel + screenWidth * shot.camera.y}" r="${r}" fill="#0b0c0e" stroke="#fff" stroke-opacity=".1"/>`;
  }
  return { svg, width: bodyWidth, height: bodyHeight };
}
const deviceSize = (ratio, kind, screenWidth) => {
  const bezel = screenWidth * bezelOf(kind);
  return { width: screenWidth + bezel * 2, height: screenWidth * ratio + bezel * 2 };
};

// Three overlapping cards, the middle one straight and in front, the outer ones
// turned by `turn` degrees. `edge` is where the front card ends, on the caption
// side; `up` puts the fan above the caption. The outer cards stay `drop` further
// from the caption, measured on their turned corners.
async function fan(shots, kind, settings, edge, up, canvas) {
  const { front, side, spread, turn, drop } = settings;
  const [left, middle, right] = shots;
  const reach = deviceSize(middle.ratio, kind, front).height;
  if (up ? edge - reach > 0 : edge + reach < canvas.height)
    throw new Error('Fan stops short of the canvas edge: widen its cards');
  const card = async (shot, screenWidth, offset, degrees, y) => {
    // Shrink the capture first: six full-size ones make the SVG too large.
    const png = await sharp(shot.png)
      .resize(Math.ceil(screenWidth * canvas.scale))
      .png()
      .toBuffer();
    const size = deviceSize(shot.ratio, kind, screenWidth);
    const angle = (Math.abs(degrees) * Math.PI) / 180;
    const turned = size.height * Math.cos(angle) + size.width * Math.sin(angle);
    const centerY = up ? y - turned / 2 : y + turned / 2;
    const centerX = canvas.width / 2 + offset;
    const { svg } = device(
      { ...shot, png },
      kind,
      centerX - size.width / 2,
      centerY - size.height / 2,
      screenWidth,
    );
    return `<g transform="rotate(${degrees} ${centerX} ${centerY})">${svg}</g>`;
  };
  const outer = up ? edge - drop : edge + drop;
  const tilt = up ? turn : -turn;
  return (
    await Promise.all([
      card(left, side, -spread, tilt, outer),
      card(right, side, spread, -tilt, outer),
      card(middle, front, 0, 0, edge),
    ])
  ).join('');
}

async function compose(panel, copy, fonts, target) {
  // Compose at 1080 wide; the export is scaled to the target's exact size.
  const width = 1080;
  const height = Math.round((width * target.height) / target.width);
  const colors = palette[panel.theme];
  const tablet = target.device === 'tablet';
  const scale = tablet ? 0.9 : 1;
  const shots = await Promise.all(
    panel.captures.map((key) => capture(key, target.input, target.frame)),
  );
  const card = target.frame === 'card';
  const margin = Math.round(height * 0.055);
  const gap = Math.round(height * 0.03);
  let content = `<circle cx="${width - 60}" cy="${height - 160}" r="${width * 0.42}" fill="${colors.wash}"/>`;
  let layout = panel.layout;
  // Tablets show one whole screen under the caption: on their wider canvases a
  // bleed leaves an empty gap. The dual panel uses its first shot.
  if (tablet && !['card', 'fan'].includes(layout)) layout = 'whole';

  if (layout === 'card') {
    const text = await caption(copy, fonts, colors, width, scale, height * 0.3);
    content += text.place(margin * 1.4);
    const cardTop = margin * 1.4 + text.height + gap * 2;
    const cardHeight = height - cardTop - margin * 1.6;
    const cardWidth = Math.min(width - 160, cardHeight * 0.85);
    const cardX = (width - cardWidth) / 2;
    content += `<rect x="${cardX + 12}" y="${cardTop + 24}" width="${cardWidth}" height="${cardHeight}" rx="56" fill="#000" opacity=".18"/><rect x="${cardX}" y="${cardTop}" width="${cardWidth}" height="${cardHeight}" rx="56" fill="#E3D5AE" stroke="#D1BD89" stroke-width="3"/>`;
    const icon = await sharp(resolve(root, 'apps/mobile/assets/icons/ios-light.png'))
      .png()
      .toBuffer();
    const iconSize = Math.min(cardWidth * 0.62, cardHeight * 0.5);
    const iconY = cardTop + cardHeight * 0.14;
    content += pngImage(icon, (width - iconSize) / 2, iconY, iconSize, iconSize);
    const name = await shapeText(
      'Tackbok',
      figtree.title,
      Math.round(96 * scale),
      '#1F1F1A',
      cardWidth - 80,
    );
    const nameY = iconY + iconSize + cardHeight * 0.06;
    content += pngImage(
      name.data,
      (width - name.width) / 2,
      nameY,
      name.width,
      name.height,
    );
    if (copy.tagline) {
      const tagline = await shapeText(
        copy.tagline,
        fonts.subtitle,
        Math.round(50 * scale),
        '#6B5824',
        cardWidth - 80,
      );
      const taglineY = nameY + name.height + cardHeight * 0.03;
      if (taglineY + tagline.height > cardTop + cardHeight - 40)
        throw new Error(`Tagline overflows the card: ${copy.tagline}`);
      content += pngImage(
        tagline.data,
        (width - tagline.width) / 2,
        taglineY,
        tagline.width,
        tagline.height,
      );
    }
  } else if (layout === 'fan') {
    // One fan bleeds off the top, the other off the bottom, and the caption sits
    // between them.
    const text = await caption(copy, fonts, colors, width, scale, height * 0.26);
    const textY = (height - text.height) / 2;
    const kind = card ? 'card' : target.device;
    const canvas = { width, height, scale: target.width / width };
    const space = target.fan.gap;
    content += await fan(
      shots.slice(0, 3),
      kind,
      target.fan,
      textY - space,
      true,
      canvas,
    );
    content += await fan(
      shots.slice(3),
      kind,
      target.fan,
      textY + text.height + space,
      false,
      canvas,
    );
    content += text.place(textY);
  } else if (layout === 'whole') {
    const text = await caption(copy, fonts, colors, width, scale, height * 0.25);
    content += text.place(margin);
    const shot = shots[0];
    const kind = card ? 'card' : 'tablet';
    const top = margin + text.height + gap * 1.4;
    const room = height - top - margin;
    const screenWidth = Math.min(
      width - 120,
      room / deviceSize(shot.ratio, kind, 1).height,
    );
    const frame = deviceSize(shot.ratio, kind, screenWidth);
    const y = top + (room - frame.height) / 2;
    content += device(shot, kind, (width - frame.width) / 2, y, screenWidth).svg;
  } else if (layout === 'bottom' || layout === 'top') {
    // The device bleeds off one edge and the caption sits on the other. The
    // device grows (within limits) until at least `bleed` of it runs off.
    const text = await caption(copy, fonts, colors, width, scale, height * 0.25);
    const shot = shots[0];
    const kind = card ? 'card' : 'phone';
    const [minWidth, maxWidth, bleed] = [820, 1000, 0.12];
    const room = height - margin - text.height - gap * 1.4;
    const unit = deviceSize(shot.ratio, kind, 1);
    const screenWidth = Math.min(
      maxWidth,
      Math.max(minWidth, room / (1 - bleed) / unit.height),
    );
    const frame = deviceSize(shot.ratio, kind, screenWidth);
    const x = (width - frame.width) / 2;
    // It always sits one gap from the caption: on tall canvases (6.9"/6.3"
    // iPhone) it hits `maxWidth` and bleeds less rather than leave a gap there.
    if (layout === 'bottom') {
      content += text.place(margin);
      const y = margin + text.height + gap * 1.4;
      content += device(shot, kind, x, y, screenWidth).svg;
    } else {
      const textY = height - margin - text.height;
      const y = textY - gap * 1.4 - frame.height;
      content += device(shot, kind, x, y, screenWidth).svg;
      content += text.place(textY);
    }
  } else {
    // Dual: the first phone bleeds off the top, the second off the bottom, and
    // the caption sits between them.
    const text = await caption(copy, fonts, colors, width, scale, height * 0.22);
    const textY = (height - text.height) / 2;
    const screenWidth = 640;
    const kind = card ? 'card' : 'phone';
    const upper = deviceSize(shots[0].ratio, kind, screenWidth);
    const lower = deviceSize(shots[1].ratio, kind, screenWidth);
    const offset = 70;
    content += device(
      shots[0],
      kind,
      (width - upper.width) / 2 - offset,
      textY - gap * 1.4 - upper.height,
      screenWidth,
    ).svg;
    content += device(
      shots[1],
      kind,
      (width - lower.width) / 2 + offset,
      textY + text.height + gap * 1.4,
      screenWidth,
    ).svg;
    content += text.place(textY);
  }

  const background = `<rect width="${width}" height="${height}" fill="${colors.bg}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${target.width}" height="${target.height}" viewBox="0 0 ${width} ${height}"><title>${escape(copy.title.replaceAll('\n', ' '))}</title>${background}${content}</svg>`;
  return sharp(Buffer.from(svg), { density: 72 * (target.width / width) })
    .resize(target.width, target.height)
    .flatten({ background: colors.bg })
    .removeAlpha()
    .png()
    .toBuffer();
}

// Render everything first, so a validation or render failure leaves existing
// exports untouched. (A disk error while writing can still leave a mixed set.)
const rendered = [];
for (const locale of locales) {
  const copy = JSON.parse(
    await readFile(resolve(here, 'captions', `${locale}.json`), 'utf8'),
  );
  for (const panel of panels) {
    const text = copy[panel.id];
    if (
      !text?.title ||
      ('subtitle' in text && !text.subtitle) ||
      ('tagline' in text && !text.tagline)
    )
      throw new Error(`Missing caption: ${locale}/${panel.id}`);
  }
  const fonts = captionFonts[locale] ?? figtree;
  for (const name of targets) {
    const target = presets[name];
    for (const [index, panel] of panels.entries()) {
      const png = await compose(panel, copy[panel.id], fonts, target);
      rendered.push({ locale, name, target, panel, order: index + 1, png });
    }
  }
}

// Output layout for manual upload (see README): store → locale → device size,
// files numbered in display order, plus contact sheets for review.
if (!check) {
  // Clear the PNGs in every folder this run writes, so a renamed or dropped
  // panel can't linger and be uploaded with the new set.
  const folders = new Set(
    rendered.flatMap((item) =>
      storeLocales[item.locale][item.target.store].flatMap((storeLocale) =>
        item.target.folders.map((folder) =>
          resolve(outRoot, item.target.store, storeLocale, folder),
        ),
      ),
    ),
  );
  for (const folder of folders) {
    const files = await readdir(folder).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    for (const file of files.filter((name) => name.endsWith('.png')))
      await rm(resolve(folder, file));
  }
  for (const item of rendered) {
    const name = `${String(item.order).padStart(2, '0')}-${item.panel.id.slice(3)}`;
    for (const storeLocale of storeLocales[item.locale][item.target.store]) {
      for (const folder of item.target.folders) {
        // The locale and size are in the name too, so a file dragged out of
        // its folder still says where it belongs: 01-journal-en-US-iphone-6.3.png
        const file = `${name}-${storeLocale}-${folder}.png`;
        const path = resolve(outRoot, item.target.store, storeLocale, folder, file);
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, item.png);
      }
    }
  }
  for (const locale of locales) {
    for (const name of targets) {
      const items = rendered.filter(
        (item) => item.locale === locale && item.name === name,
      );
      const target = presets[name];
      const tw = 300;
      const th = Math.round((tw * target.height) / target.width);
      const thumbs = await Promise.all(
        items.map(async (item, i) => ({
          input: await sharp(item.png).resize(tw, th).toBuffer(),
          left: i * (tw + 16),
          top: 0,
        })),
      );
      await mkdir(resolve(outRoot, 'contact-sheets'), { recursive: true });
      await sharp({
        create: {
          width: items.length * (tw + 16) - 16,
          height: th,
          channels: 3,
          background: '#FFFFFF',
        },
      })
        .composite(thumbs)
        .png()
        .toFile(resolve(outRoot, 'contact-sheets', `${locale}-${name}.png`));
    }
  }
}
console.log(
  `${check ? 'Validated' : `Rendered to ${outRoot}:`} ${rendered.length} panels (${locales.join(', ')}; ${targets.join(', ')}).`,
);
