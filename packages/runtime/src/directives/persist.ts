// packages/runtime/src/directives/persist.ts
//
// FEATURE (v1.0.0): دایرکتیو zen-persist — ذخیرهٔ مقدار zen-model در @zenith/storage.
//
// کاربرد:
//   <input zen-model="$user.name" zen-persist="user-name-key" />
//
// این دایرکتیو مقدار zen-model را در storage ذخیره می‌کند و هنگام بارگذاری مجدد,
// مقدار ذخیره‌شده را روی مسیر zen-model اعمال می‌کند.
//
// dispose: timer را پاک می‌کند، listener را حذف می‌کند و storage.subscribe را لغو می‌کند.

import { getInputConfig } from './model';
import { getDefaultStorage } from '@zenith/storage';
import { logger } from '@zenith/logger';
import type { BindContext } from '@zenith/runtime-core';

/**
 * اعمال مقدار روی مسیر در state/context (مثل $user.name).
 * @returns true اگر با موفقیت اعمال شد.
 */
function applyPath(
  state: Record<string, unknown>,
  context: Record<string, unknown> | undefined,
  path: string,
  value: unknown,
): boolean {
  const parts = path.split(/[.\[]/).filter(Boolean).map((p) => p.replace(/['"]/g, '').replace(/\]$/, ''));
  if (parts.length === 0) return false;

  let target: Record<string, unknown> | undefined = context;
  for (let i = 0; i < parts.length - 1; i++) {
    target = target?.[parts[i]] as Record<string, unknown> | undefined;
    if (!target) break;
  }

  if (target && parts.length > 1) {
    target[parts[parts.length - 1]] = value;
    return true;
  }

  // Fallback: set on state root
  const rootKey = parts[0].replace(/^\$/, '');
  if (rootKey in state) {
    (state as Record<string, unknown>)[rootKey] = value;
    return true;
  }

  return false;
}

/**
 * پردازش دایرکتیو zen-persist روی یک عنصر.
 *
 * @param el عنصر HTML (حاوی zen-persist و zen-model).
 * @param ctx BindContext (expr نام کلید storage است، context شامل state).
 * @returns تابع Dispose برای پاکسازی timer/listener/subscribe.
 *
 * @public
 */
export function processPersist(
  el: HTMLElement,
  ctx: BindContext,
): () => void {
  const { context, state } = ctx;
  const key = ctx.expr;
  const debounceMs = 300;

  // مسیر model از attribute zen-model روی همین عنصر.
  const modelPath = el.getAttribute('zen-model');
  if (!modelPath) {
    logger.warn('zen-persist: zen-model attribute not found on element');
    return () => {};
  }

  // ── hydrate: مقدار ذخیره‌شده (اگر هست) روی مسیر zen-model اعمال می‌شود ──
  const stored = getDefaultStorage().get<unknown>(key);
  if (stored !== undefined) {
    if (!applyPath(state, context, modelPath, stored)) {
      logger.warn('zen-persist: signal path not found for zen-model', { path: modelPath });
    }
  }

  // ── ذخیره با debounce (timer واحد) ──
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: unknown;
  const flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    getDefaultStorage().set(key, pending);
  };

  const configInput = getInputConfig(el);
  const onEvent = () => {
    pending = configInput.readValue();
    if (debounceMs <= 0) flush();
    else if (timer === null) timer = setTimeout(flush, debounceMs);
  };
  el.addEventListener(configInput.eventName, onEvent);

  // ── تب دیگر نوشت ⇒ همین‌جا هم reflect شود ──
  const offTab = getDefaultStorage().subscribe<unknown>(key, (payload) => {
    if (payload.origin !== 'tab') return;
    if (!applyPath(state, context, modelPath, payload.value)) {
      logger.warn('zen-persist: signal path not found for zen-model', { path: modelPath });
    }
  });

  return () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    el.removeEventListener(configInput.eventName, onEvent);
    offTab();
  };
}
