// https://docs.expo.dev/guides/using-eslint/
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'eslint/config';
import expoConfig from 'eslint-config-expo/flat.js';
import oxlint from 'eslint-plugin-oxlint';
import reactCompiler from 'eslint-plugin-react-compiler';
import i18nPlugin from './eslint-plugins/i18n.mjs';

export default defineConfig([
  expoConfig,
  reactCompiler.configs.recommended,
  {
    ignores: [
      'dist/**',
      '.expo/**',
      'android/**',
      'ios/**',
      'web-build/**',
      'coverage/**',
      '**/*.generated.*',
      'src/lib/theme/registry.*',
      'src/uniwind-types.d.ts',
      'src/drizzle/**',
    ],
  },
  {
    // Node CommonJS scripts (e.g. scripts/art renderers).
    files: ['scripts/**/*.cjs'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    plugins: {
      i18n: i18nPlugin,
    },
    rules: {
      'i18n/no-missing-translation-key': 'warn',
      'i18n/no-literal-accessibility-text': 'error',
      // Reanimated mutates shared values via `.value` by design; the
      // compiler-powered lint can't model them and flags every write.
      'react-hooks/immutability': 'off',
      // Flags intentional patterns: the latest-ref shim in use-compose-refs
      // and LiveWaveform's ref-backed sample buffer drawn via forceRender.
      'react-hooks/refs': 'warn',
      // The "sync draft state when a modal opens" pattern trips this in ~9
      // components; restructuring them all isn't worth the regression risk.
      'react-hooks/set-state-in-effect': 'warn',
      // Uniwind silently drops className on unwrapped third-party components.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native-safe-area-context',
              importNames: ['SafeAreaView'],
              message: 'Use ~/components/ui/safe-area-view so className is applied.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/components/ui/safe-area-view.tsx'],
    rules: { 'no-restricted-imports': 'off' },
  },
  // Oxlint runs first (see .oxlintrc.json); turn off the rules it already covers.
  // Oxlint reports unused disable directives, since most name rules it now owns.
  { linterOptions: { reportUnusedDisableDirectives: 'off' } },
  ...oxlint.buildFromOxlintConfigFile(
    fileURLToPath(new URL('.oxlintrc.json', import.meta.url)),
  ),
]);
