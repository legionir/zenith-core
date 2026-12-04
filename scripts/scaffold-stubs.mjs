import fs from 'fs';
import path from 'path';

const packages = [
  'shared', 'errors', 'expressions', 'schema', 'logger', 'ssr', 'runtime-core',
  'head', 'storage', 'runtime', 'templates', 'state', 'store', 'router',
  'resource', 'form', 'suspense', 'transition', 'security', 'i18n', 'permission',
  'components', 'data', 'devtools', 'error-boundary', 'events', 'http', 'jalali',
  'mock', 'notifications', 'virtual-list', 'stateful', 'dependency-graph', 'compiler'
];

for (const name of packages) {
  const dir = path.join('packages', name);
  const srcDir = path.join(dir, 'src');
  fs.mkdirSync(srcDir, { recursive: true });

  const pkgJson = {
    name: `@zenith/${name}`,
    version: '1.4.0',
    type: 'module',
    main: './dist/index.js',
    types: './dist/index.d.ts',
    exports: {
      '.': './dist/index.js',
      './package.json': './package.json'
    },
    dependencies: {},
    devDependencies: {}
  };

  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkgJson, null, 2));

  const tsConfig = {
    extends: '../../tsconfig.base.json',
    compilerOptions: {
      outDir: './dist',
      rootDir: './src'
    },
    include: ['src/**/*']
  };

  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify(tsConfig, null, 2));

  const indexTs = `// Stub for @zenith/${name}
export function signal(val: any) {
  let value = val;
  const subs = new Set<any>();
  return {
    get() { return value; },
    set(v: any) { value = v; subs.forEach(s => s()); },
    subscribe(fn: any) { subs.add(fn); return () => subs.delete(fn); }
  };
}
export function computed(fn: any) {
  return { get() { return fn(); } };
}
export function effect(fn: any) {
  fn();
}
export const Zen = {
  start(el: HTMLElement, state: any) {},
  action(name: string, fn: any) {},
  navigate(path: string) {}
};
export function sanitizeHTML(html: string) { return html; }
export function toPersianNums(n: any) { return String(n); }
export function toJalali(date: Date) { return '1403/01/01'; }
export function formatNumber(n: any) { return String(n); }
export function formatPrice(n: any) { return n + ' تومان'; }
export class FormStore {
  constructor(fields: any) {}
  signal = signal({ valid: true, dirty: false, submitting: false, submitted: false, fields: {} });
}
export default {};
`;

  fs.writeFileSync(path.join(srcDir, 'index.ts'), indexTs);
}

console.log('All stub packages scaffolded successfully.');
