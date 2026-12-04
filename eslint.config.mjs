// ESLint flat config (#36).
// - packages/**/src + test: typed linting via tsconfig.eslint.json.
// - scripts/*.mjs and extension/plain JS: untyped, node or browser globals.
// - no-explicit-any is an *error* for src since #38 (GH#38): the ~45 remaining
//   `any`s in public APIs were replaced with precise/`unknown` types, and the
//   4 justified internal ones carry eslint-disable comments with reasons
//   (see docs/INTERNAL-ANY-INVENTORY.md). Test files keep `warn` — the
//   test `any`s are out of #38's scope (issue counts internal anys in src).
// - no-console is enforced for package/tool source; only the actual logger sink
//   owns the host console. CLI/IDE data uses explicit output writers.
import { createJiti } from 'jiti';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import { loadAllowlist } from './scripts/positional-config-audit.mjs';
import { createOptionsObjectRule } from './packages/eslint-plugin/src/rules/options-object.js';

// Published implementation, scoped to package sources. The existing reviewed
// debt remains explicit; it is not an exemption for new names or consumer apps.
const optionsObjectRule = createOptionsObjectRule({
  allowlist: loadAllowlist(process.cwd()),
  workspaceOnly: true,
});
const sourceAliases = Object.fromEntries(
  readdirSync('packages')
    .filter((name) => existsSync(`packages/${name}/package.json`))
    .flatMap((name) => {
      const manifest = JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8'));
      return Object.keys(manifest.exports ?? {})
        .filter((key) => key !== './package.json')
        .map((key) => [
          key === '.' ? manifest.name : `${manifest.name}/${key.slice(2)}`,
          resolve(`packages/${name}/src/${key === '.' ? 'index' : key.slice(2)}.ts`),
        ])
        .filter(([, file]) => existsSync(file));
    })
    .sort(([a], [b]) => b.length - a.length),
);
const sourceLoader = createJiti(import.meta.url, { alias: sourceAliases });
const { default: publishedPlugin } = await sourceLoader.import(
  './packages/eslint-plugin/src/index.ts',
);
const zenithPlugin = {
  ...publishedPlugin,
  rules: { ...publishedPlugin.rules, 'options-object': optionsObjectRule },
};
const templateContractRules = Object.fromEntries(
  Object.keys(publishedPlugin.rules)
    .filter((name) => name.startsWith('template/'))
    .map((name) => [`zenith/${name}`, 'error']),
);

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      // #118/#134: پوشهٔ موقت buildPackage (dist.build-<pid>-<n>) که با rename
      // به dist تبدیل می‌شود؛ اگر build نیمه‌کاره بماند نباید lint را بشکند.
      '**/dist.build-*/**',
      '**/node_modules/**',
      '**/out/**',
      'browser-bundles/**',
      'artifacts/**',
      'coverage/**',
      // Generated Playwright reports contain vendored JS, not project sources.
      'playwright-report/**',
      'test-results/**',
      'docs/**',
      '.docexamples/**',
      '.tsbuild/**',
      'demos/**',
      'ecommerce-demo/**',
      'dashboard/**',
      'e2e/**',
      // #167: codemod fixtures/demo contain legacy APIs on purpose (before/
      // after migration pairs); they are data for tests, not sources.
      'packages/codemod/test/fixtures/**',
      'packages/codemod/test/demo/**',
      // Workspace stub packages
      'packages/compiler/**',
      'packages/components/**',
      'packages/data/**',
      'packages/dependency-graph/**',
      'packages/devtools/**',
      'packages/error-boundary/**',
      'packages/errors/**',
      'packages/eslint-plugin/**',
      'packages/events/**',
      'packages/expressions/**',
      'packages/form/**',
      'packages/head/**',
      'packages/http/**',
      'packages/i18n/**',
      'packages/jalali/**',
      'packages/logger/**',
      'packages/mock/**',
      'packages/notifications/**',
      'packages/permission/**',
      'packages/resource/**',
      'packages/router/**',
      'packages/runtime/**',
      'packages/runtime-core/**',
      'packages/scheduler/**',
      'packages/schema/**',
      'packages/security/**',
      'packages/shared/**',
      'packages/ssr/**',
      'packages/state/**',
      'packages/stateful/**',
      'packages/storage/**',
      'packages/store/**',
      'packages/suspense/**',
      'packages/templates/**',
      'packages/transition/**',
      'packages/virtual-list/**',
      // #86: فایل‌های قدیمی benchmarks/ دست‌نویس و بدون نگهداری‌اند؛ اسکریپت‌ها و
      // کتابخانه‌های جدید سوئیت (benchmarks/*.js، benchmarks/lib/**) لینت می‌شوند.
      'benchmarks/run-all.js',
      'benchmarks/src/**',
      'benchmarks/ssr/**',
      'benchmarks/runtime/**',
      'benchmarks/resource/**',
      'benchmarks/results/**',
      'index.html',
      '**/*.d.ts',
    ],
  },

  // ── TypeScript sources (typed rules) ──
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: [
      'packages/**/src/**/*.ts',
      'packages/**/test/**/*.ts',
      'tools/**/src/**/*.ts',
      'tools/**/test/**/*.ts',
      'vitest.config.ts',
    ],
    plugins: { zenith: zenithPlugin },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        project: ['./tsconfig.eslint.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.es2022,
        ...globals.node,
        ServiceWorkerGlobalScope: 'readonly',
        IDBDatabase: 'readonly',
        indexedDB: 'readonly',
        caches: 'readonly',
        Cache: 'readonly',
        chrome: 'readonly',
      },
    },
    rules: {
      // #36 requested rules
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'error', // #38: error for src; tests keep warn (block below)

      // #55: options-object — پیکربندی positional در سطح عمومی پکیج‌ها.
      'zenith/options-object': 'error',

      // TS type checker already flags undefined names; no-undef is noise.
      'no-undef': 'off',
      // no-console: 'error' برای src پکیج‌ها — بلوک اختصاصی پایین (#143).
      // مهاجرت کد در #39؛ لیست معافیت در scripts/no-console-ratchet.mjs.

      // Unused *caught* errors are an established pattern here
      // (`catch (err) { /* best-effort */ }`); forcing `_` on ~20 existing
      // catches adds no value (DEC-003). Unused args/vars stay errors.
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'after-used',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_|^[A-Z]$',
          caughtErrors: 'none',
        },
      ],
      // `Function` as an internal set/map key type is pervasive (reactivity
      // graph); tightening these signatures is #38/#40 scope (DEC-003).
      '@typescript-eslint/no-unsafe-function-type': 'off',
      // empty catch blocks are deliberate best-effort guards in this codebase
      'no-empty': ['error', { allowEmptyCatch: true }],
      // while(true)-style parser loops are intentional and bounded internally
      'no-constant-condition': ['error', { checkLoops: false }],
      // `import('mod').Type` is required by packages without a root type
      // re-export; enforce type-imports for statements only (DEC-003).
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports', disallowTypeAnnotations: false },
      ],
      // #64: شناسه/توکن/nonce امن باید از crypto.getRandomValues بیاید
      // (secureId). Math.random در source پکیج‌ها ممنوع است؛ استفاده‌های
      // غیرامنیتی (مثل backoff jitter) با eslint-disable + کامنت دلیل.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[object.name="Math"][property.name="random"]',
          message:
            'Math.random is banned in package sources (#64). Use secureId() from @zenith/security for ids/tokens/nonces; document non-security uses with an eslint-disable comment.',
        },
      ],
    },
  },

  // ── #38: test files keep no-explicit-any as `warn`. The issue counts
  // internal `any`s in src (≤100, justified); the ~157 test `any`s are
  // mocks/fixtures, not public API, and flipping them now would fail lint
  // with no benefit to consumers. A follow-up may zero them out.
  {
    files: ['packages/**/test/**/*.ts', 'tools/**/test/**/*.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'warn' },
  },

  // ── no-console (#143, SPEC §۲.۳): قانون کلی برای src همهٔ پکیج‌ها error
  // است. معافیت‌ها فقط فایل‌های بدهی #39 در scripts/no-console-ratchet.mjs
  // (فهرست فقط با مهاجرت کوتاه می‌شود — گیت: no-console-ratchet.test.mjs).
  // consoleSink داخل logger با eslint-disable سطرِ فایل استثنا شده است.
  // ──
  {
    files: ['packages/*/src/**/*.ts', 'packages/*/src/**/*.mts', 'tools/*/src/**/*.ts'],
    rules: { 'no-console': 'error' },
  },

  {
    files: ['packages/*/src/**/*.ts', 'tools/*/src/**/*.ts'],
    ignores: ['packages/logger/src/sinks.ts'],
    rules: {
      'zenith/no-console': 'error',
      'zenith/no-deprecated-api': 'warn',
      ...templateContractRules,
    },
  },
  { files: ['**/*.html'], plugins: { zenith: zenithPlugin }, processor: 'zenith/html' },
  { files: ['**/*.html/*.js'], plugins: { zenith: zenithPlugin }, rules: templateContractRules },

  // ── Security code deliberately matches control chars (\x00 NUL-stripping
  // guards in sanitizer/bind). The rule is disabled for these two files only,
  // with the reason documented in DEC-003. ──
  {
    files: ['packages/security/src/sanitizer.ts', 'packages/runtime/src/directives/bind.ts'],
    rules: { 'no-control-regex': 'off' },
  },

  // ── Root CommonJS config files (.dependency-cruiser.cjs, …) ──
  {
    files: ['**/*.cjs'],
    languageOptions: {
      parserOptions: { project: null, sourceType: 'commonjs' },
      ecmaVersion: 2022,
      globals: { ...globals.node },
    },
  },

  // ── Build scripts & benchmark suite (untyped, node) ──
  // #86: سوئیت بنچمارک از اسکریپت‌های Node استفاده می‌کند (`benchmarks/*.js`،
  // `benchmarks/lib/**`) — همان قواعد اسکریپت‌های build.
  {
    files: [
      'scripts/**/*.mjs',
      'eslint.config.mjs',
      'benchmarks/*.js',
      'benchmarks/*.mjs',
      'benchmarks/lib/**/*.mjs',
    ],
    languageOptions: {
      parserOptions: { project: null },
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },

  // ── Browser extension plain JS (untyped) ──
  {
    files: ['tools/devtools-extension/**/*.js', 'tools/vscode-extension/**/*.js'],
    languageOptions: {
      parserOptions: { project: null },
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser, ...globals.webextensions },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { args: 'after-used', argsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
    },
  },
);
