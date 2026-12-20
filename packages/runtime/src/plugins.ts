import type { ZenApi, ZenithPlugin } from './api-types';
import { logger } from '@zenith/logger';
import { onGlobalReset } from '@zenith/errors';
import { isDevMode } from './dev-mode';
const pluginRegistry = /* @__PURE__ */ new Map<string, ZenithPlugin>();
const pluginInstallLocks = /* @__PURE__ */ new Map<string, Promise<void>>();

/** Private plugin installation; synchronous legacy timing is retained. @internal */
export function usePlugin(api: ZenApi, input: { plugin: ZenithPlugin; options?: unknown }): ZenApi {
  const { plugin, options } = input;
  if (!plugin || typeof plugin.install !== 'function') {
    logger.warn('[Zenith] Zen.use: plugin must have an install() method.');
    return api;
  }
  const pluginName = plugin.name;

  // Fast path: already installed
  if (pluginRegistry.has(pluginName)) {
    if (isDevMode()) {
      logger.warn(`[Zenith] Plugin "${pluginName}" is already installed. Skipping.`);
    }
    return api;
  }

  try {
    plugin.install(api, options);
    pluginRegistry.set(pluginName, plugin);
    if (isDevMode()) {
      logger.info(`🔌 Zenith plugin installed: ${pluginName}`);
    }
  } catch (err) {
    logger.error(
      `[Zenith] Plugin "${pluginName}" failed to install: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  return api; // برای chaining: Zen.use(a).use(b)
}

/**
 * #118: نام همهٔ پلاگین‌های نصب‌شده روی این نسخهٔ runtime.
 * @internal
 */
export function installedPluginNames(): string[] {
  return Array.from(pluginRegistry.keys());
}
/** @internal */
export function clearPluginInstallLocks(): void {
  pluginInstallLocks.clear();
}

// ─────────────────────────────────────────────────────────────────────────
// #118 — API رجیستری پلاگین با الگوی مشترکِ همهٔ رجیستری‌ها: getX/hasX/listX
// (همان شکل `getAction`/`hasAction`/`listActions` و
// `getComponent`/`hasComponent`/`listComponents`). کلید، `plugin.name` است —
// همان کلیدی که `usePlugin` برای deduplication استفاده می‌کند.
// ─────────────────────────────────────────────────────────────────────────

/**
 * #118: پلاگین نصب‌شده با نام داده‌شده را برمی‌گرداند.
 *
 * @param name نام پلاگین (`plugin.name`).
 * @returns تعریف پلاگین یا `undefined` اگر نصب نشده باشد.
 * @public
 */
export function getPlugin(name: string): ZenithPlugin | undefined {
  return pluginRegistry.get(name);
}

/**
 * #118: آیا پلاگینی با این نام نصب شده است؟
 *
 * @param name نام پلاگین (`plugin.name`).
 * @public
 */
export function hasPlugin(name: string): boolean {
  return pluginRegistry.has(name);
}

/**
 * #118: نام همهٔ پلاگین‌های نصب‌شده (به ترتیب نصب).
 *
 * @public
 */
export function listPlugins(): string[] {
  return Array.from(pluginRegistry.keys());
}

/**
 * #118: پاک‌سازی داخلی رجیستری پلاگین و قفل‌های نصب — بدون هشدار
 * منسوخ‌شدگی، چون `resetForTesting()` از همین مسیر رد می‌شود.
 * @internal
 */
export function clearPluginsInternal(): void {
  pluginRegistry.clear();
  pluginInstallLocks.clear();
}

// #118: ثبت در رجیستری ریست سراسری (L0) — اجرا با `resetForTesting()`.
/* @__PURE__ */ onGlobalReset(clearPluginsInternal);
