/**
 * Status bar icon style that reads on top of a bar whose text is `foreground`:
 * light icons where the text is light, dark icons where it is dark. Home uses it
 * so the clock and battery match the header title (#312). Anything that is not
 * a hex colour (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`; alpha ignored) returns
 * `fallback`.
 */
export function statusBarStyleFor(
  foreground: unknown,
  fallback: 'light' | 'dark',
): 'light' | 'dark' {
  if (typeof foreground !== 'string') return fallback;
  const match = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(foreground.trim());
  if (!match) return fallback;
  const hex = match[1]!;
  const full =
    hex.length <= 4 ? [...hex.slice(0, 3)].map((c) => c + c).join('') : hex.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const s = parseInt(full.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Above this, the colour contrasts more with black than with white.
  return luminance > 0.179 ? 'light' : 'dark';
}
