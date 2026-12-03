// packages/service-worker/src/sw-listeners.ts
//
// رجیستری listenerهای SW — استخراج مکانیکی از sw.ts، بدون تغییر رفتار (#40).

/**
 * رجیستری listenerهای ثبت‌شده توسط setupSW (#6، DEC-001).
 *
 * در SW واقعی global scope با هر restart دوباره ساخته می‌شود و cleanup دستی
 * لازم نیست؛ این رجیستری برای تست (mock self) و سناریوهای register مجدد در
 * همان صفحه استفاده می‌شود.
 */

/**
 * #38: شکل ساختاری رویدادهای service-worker که handlerهای zenith به آن
 * نیاز دارند. `Event` خالیِ DOM متدهای `waitUntil`/`respondWith` و
 * فیلدهای `request`/`tag`/`data`/`source` را ندارد و lib فعلی تایپ‌های
 * `ExtendableEvent`/`FetchEvent` را در scope ندارد؛ به‌جای `any`، فقط
 * همین اعضای استفاده‌شده — همه optional — تایپ می‌شوند.
 */
export type ServiceWorkerEvent = Event & {
  waitUntil?: (promise: Promise<unknown>) => void;
  request?: Request;
  respondWith?: (response: Promise<Response> | Response) => void;
  tag?: string;
  data?: unknown;
  source?: { postMessage?: (message: unknown) => void } | null;
};

const swHandlers: Array<{ type: string; handler: EventListener }> = [];

export function addSWListener(type: string, handler: EventListener) {
  swHandlers.push({ type, handler });
  self.addEventListener(type, handler);
}

/**
 * همهٔ listenerهای ثبت‌شده توسط `setupSW` را حذف می‌کند (idempotent).
 * @public
 */
export function cleanupSWListeners(): void {
  for (const h of swHandlers) {
    try {
      self.removeEventListener(h.type, h.handler);
    } catch {
      /* ignore */
    }
  }
  swHandlers.length = 0;
}
