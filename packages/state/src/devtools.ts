// packages/state/src/devtools.ts
//
// IMP-05 (v1.3.0): DevTools Helper — بررسی یکپارچه پرچم DevTools.
//
// این ماژول یک تابع واحد برای بررسی فعال بودن DevTools ارائه می‌دهد.
// قبلاً هر ماژول (registry.ts, batch.ts) به‌صورت جداگانه `globalThis as any`
// را چک می‌کرد که منجر به تکرار کد و ناسازگاری می‌شد.
//
// استفاده:
//   import { isDevtoolsEnabled } from './devtools';
//   if (isDevtoolsEnabled()) { ... }

/**
 * بررسی می‌کند که آیا DevTools فعال است یا خیر.
 *
 * دو راه برای فعال‌سازی:
 *   1. `globalThis.__ZENITH_DEVTOOLS__ = true` — فعال‌سازی صریح DevTools
 *   2. `globalThis.__ZENITH_DEV__ !== false` — پیش‌فرض در محیط development
 *
 * @returns true اگر DevTools فعال باشد.
 */
export function isDevtoolsEnabled(): boolean {
  const explicit: unknown = Reflect.get(globalThis, '__ZENITH_DEVTOOLS__');
  // #57: the dev flag as `globalThis.__ZENITH_DEV__` (not `Reflect.get`
  // with a string key) so the production build's esbuild `define` replaces
  // it with `false`. `__ZENITH_DEVTOOLS__` stays a runtime read: it has no
  // build-time define and hosts toggle it live.
  const dev: unknown = globalThis.__ZENITH_DEV__;
  // Precedence (repo-wide contract, cf. devtools-core isTrackingEnabled,
  // devtools api.ts, graph.ts, walker-telemetry.ts — all treat an explicit
  // __ZENITH_DEVTOOLS__ === false as disabling):
  //   1. explicit __ZENITH_DEVTOOLS__ === false always disables, even when
  //      __ZENITH_DEV__ is true (runtime-channels pins this);
  //   2. explicit __ZENITH_DEVTOOLS__ === true always enables;
  //   3. otherwise the native dev flag decides — and an *unknown* dev flag
  //      (undefined, i.e. never set) means "development by default", so it
  //      must NOT be treated as false.
  if (explicit === false) return false;
  if (explicit === true) return true;
  return dev !== false;
}
