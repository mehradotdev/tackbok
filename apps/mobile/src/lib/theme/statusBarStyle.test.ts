import { statusBarStyleFor } from './statusBarStyle';
import { THEME_DEFINITIONS, resolveThemeVariables } from './theme-tokens';

const homeStyle = (id: string) => {
  const theme = THEME_DEFINITIONS.find((definition) => definition.id === id)!;
  return statusBarStyleFor(
    resolveThemeVariables(theme)['--color-header-foreground'],
    'dark',
  );
};

it('picks icons that match the header title', () => {
  expect(statusBarStyleFor('#ffffff', 'dark')).toBe('light');
  expect(statusBarStyleFor('#fff', 'dark')).toBe('light');
  expect(statusBarStyleFor('#000000', 'light')).toBe('dark');
  expect(statusBarStyleFor('#1c140c', 'light')).toBe('dark');
  // Alpha is ignored.
  expect(statusBarStyleFor('#ffffff80', 'dark')).toBe('light');
  expect(statusBarStyleFor('#000a', 'light')).toBe('dark');
});

it('falls back for values it cannot read', () => {
  expect(statusBarStyleFor(undefined, 'light')).toBe('light');
  expect(statusBarStyleFor(12, 'dark')).toBe('dark');
  expect(statusBarStyleFor('rgb(0, 0, 0)', 'light')).toBe('light');
});

it('follows the header, not the variant, in the themes that disagree', () => {
  const differs = THEME_DEFINITIONS.filter(
    (theme) => homeStyle(theme.id) !== (theme.variant === 'dark' ? 'light' : 'dark'),
  ).map((theme) => theme.id);
  // The four the owner reported, plus KitchenWiz (a green header on a light
  // theme); a new theme joining them is fine, just check it.
  expect(differs.sort()).toEqual([
    'bea',
    'giuseppe',
    'kitchenwiz',
    'kristen',
    'new-year',
  ]);
});

it('reads every theme header colour without falling back', () => {
  for (const theme of THEME_DEFINITIONS) {
    const foreground = resolveThemeVariables(theme)['--color-header-foreground'];
    expect([theme.id, statusBarStyleFor(foreground, 'light')]).toEqual([
      theme.id,
      statusBarStyleFor(foreground, 'dark'),
    ]);
  }
});
