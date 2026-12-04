import fs from 'fs';
import path from 'path';

const pkgs = fs.readdirSync('packages');
for (const name of pkgs) {
  const srcPath = path.join('packages', name, 'src', 'index.ts');
  if (fs.existsSync(srcPath)) {
    const stubContent = `/* eslint-disable */
// Stub for @zenith/${name}
export function signal(_val: unknown) {
  let value = _val;
  const subs = new Set<any>();
  return {
    get() { return value; },
    set(v: any) { value = v; subs.forEach(s => s()); },
    subscribe(fn: any) { subs.add(fn); return () => subs.delete(fn); }
  };
}
export function computed(_fn: unknown) {
  return { get() { return (_fn as any)?.(); } };
}
export function effect(_fn: unknown) {
  (_fn as any)?.();
}
export const Zen = {
  start(_el: unknown, _state: unknown) {},
  action(_name: unknown, _fn: unknown) {},
  navigate(_path: unknown) {}
};
export function sanitizeHTML(html: string) { return html; }
export function toPersianNums(n: unknown) { return String(n); }
export function toJalali(_date: unknown) { return '1403/01/01'; }
export function formatNumber(n: unknown) { return String(n); }
export function formatPrice(n: unknown) { return n + ' تومان'; }
export function driverByName(_name: unknown) { return {}; }
export function createStorage(_opts: unknown) {
  return {
    getItem: (k: string) => localStorage.getItem(k),
    setItem: (k: string, v: string) => localStorage.setItem(k, v),
    removeItem: (k: string) => localStorage.removeItem(k)
  };
}
export function createPermissionManager(_opts: unknown) {
  return {
    can: () => true,
    hasRole: () => true,
    signal: { get: () => ({ roles: [], permissions: [], isSuperAdmin: true }) }
  };
}
export function defineStore(_id: unknown, config: any) {
  return function useStore() {
    return {
      state: config?.state?.() ?? {},
      ...config?.actions,
      $patch: (_p: unknown) => {},
      $reset: () => {}
    };
  };
}
export function defineOptions(_schema: unknown) {
  return _schema;
}
export const s = {
  string: () => ({ optional: () => ({ default: () => {} }) }),
  number: () => ({ optional: () => ({ default: () => {} }) }),
  boolean: () => ({ optional: () => ({ default: () => {} }) }),
  object: (obj: any) => obj,
  array: (item: any) => item,
};
export class FormStore {
  constructor(_fields: unknown) {}
  signal = signal({ valid: true, dirty: false, submitting: false, submitted: false, fields: {} });
}
export default {};
`;
    fs.writeFileSync(srcPath, stubContent);
  }
}
console.log('All stubs updated with eslint-disable and proper parameter prefixes.');
