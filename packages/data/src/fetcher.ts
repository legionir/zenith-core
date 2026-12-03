// packages/data/src/fetcher.ts
//
// پردازشگر zen-fetch — فاز ۸.
//
// این دایرکتیو URL را می‌گیرد، یک Signal محلی برای مدیریت وضعیت
// (Loading/Error/Success) می‌سازد، درخواست API را ارسال می‌کند، و آن Signal
// را به Context محلی اضافه می‌کند تا در Expressionها قابل دسترسی باشد.
//
// ── سینتکس ──
//   <div zen-fetch="`/api/products/${$route.params.id}`" zen-state="product">
//     <div zen-if="$product.loading">Loading...</div>
//     <div zen-if="$product.error">Error: <span zen-text="$product.error"></span></div>
//     <div zen-if="!$product.loading && !$product.error">
//       <h2 zen-text="$product.data.name"></h2>
//     </div>
//   </div>
//
// ── ویژگی‌های اضافی (v1.3.0+) ──
//   zen-fetch-method | متد HTTP (GET, POST, PUT, DELETE). پیش‌فرض: GET
//   zen-fetch-body   | بدنه درخواست (برای POST/PUT).
//   zen-fetch-params | Expression شی پارامترهای query string.
//   zen-fetch-cache  | TTL کش به میلی‌ثانیه. پیش‌فرض: 0 (بدون کش)
//
// ── نکات طراحی ──
//
// 1) Reactive URL:
//    اگر URL به یک Signal وابسته باشد (مثلا `$route.params.id`)، وقتی آن
//    Signal تغییر کند، fetch باید دوباره انجام شود. ما این کار را با یک
//    Effect انجام می‌دهیم که URL را watch می‌کند.
//
// 2) State Shape:
//    Signal محلی شامل سه فیلد است:
//      { loading: boolean, error: string | null, data: unknown | null }
//
// 3) Race Condition:
//    اگر URL سریع تغییر کند، چند fetch همزمان ممکن است رخ دهد. ما با یک
//    flag `currentFetchId` فقط نتیجه‌ی آخرین fetch را اعمال می‌کنیم.
//
// 4) Memory Leak Prevention:
//    Effect که URL را watch می‌کند باید در dispose کامپوننت/والد dispose شود.
//    ما dispose را در آرایه parentDisposes قرار می‌دهیم.
//    همچنین AbortController پس از اتمام هر fetch پاک می‌شود (BUG-DAT-01).

import { signal, effect } from '@zenith/state';
import { compileExpression } from '@zenith/expressions';
import { deprecate } from '@zenith/errors';
import { logger } from '@zenith/logger';
import { s, validate } from '@zenith/schema';
import { createCache } from '@zenith/cache';
import { initialFetchState, isValidUrl, buildFetchContext } from './fetch-helpers';
import type { FetchState } from './fetch-helpers';
import { performFetch } from './fetch-perform';
interface CacheEntry {
  data: unknown;
  timestamp: number;
}

/** حداکثر تعداد entries در کش (eviction policy ساده). */
const _CACHE_MAX_SIZE = 100;

// ظرفیت و پاک‌سازی LRU به عهدهٔ @zenith/cache؛ TTL همچنان پارامتری است
// ( getCachedData(url, ttl) معنی قدیمی را حفظ می‌کند: entry از ttl
// گذشته باشد ⇒ null). entry در @zenith/cache با ttl='never' ذخیره می‌شود
// و اعتبارسنجی سن همین‌جا انجام می‌گیرد تا معیار دقیقاً مثل قبل بماند.
const _fetchCache = createCache<CacheEntry>({ ttl: 'never', maxSize: _CACHE_MAX_SIZE });

/**
 * دریافت داده از کش در صورت معتبر بودن (داخل TTL).
 *
 * @param url کلید کش (معمولاً URL کامل).
 * @param ttl  زمان اعتبار به میلی‌ثانیه.
 * @returns داده‌ی کش‌شده یا `null`.
 */
/** Cache age limit in milliseconds. @public */
export interface FetchCacheReadOptions {
  ttl: number;
}
/** Cache invalidation tags; omitted tags derive from URL segments. @public */
export interface FetchCacheWriteOptions {
  tags?: string[];
}
const readSchema = s.object({ ttl: s.number({ min: 0 }) });
const writeSchema = s.object({ tags: s.optional(s.array(s.string())) });
/** Read an untyped cache value; narrow or decode at the consumer boundary. @public */
export function getCachedData(url: string, options: FetchCacheReadOptions): unknown | null;
/** @public @deprecated Use getCachedData(url, { ttl }). */
export function getCachedData(url: string, ttl: number): unknown | null;
export function getCachedData(
  url: string,
  options: FetchCacheReadOptions | number,
): unknown | null {
  if (typeof options === 'number')
    deprecate('ZEN-DEPR-072', 'getCachedData(url, ttl)', 'getCachedData(url, { ttl })');
  const ttl =
    typeof options === 'number'
      ? options
      : validate<FetchCacheReadOptions>(readSchema, options, {
          name: 'FetchCacheReadOptions',
          mode: 'throw',
          strict: true,
          coerce: false,
        }).ttl;
  return readFetchCache(url, { ttl });
}
/** Raw age-based lookup for existing engine configuration, without legacy warnings. @internal */
export function readFetchCache(url: string, options: FetchCacheReadOptions): unknown | null;
/** @internal @deprecated #55 — امضای positional؛ از `readFetchCache(url, { ttl })` استفاده کنید (ZEN-DEPR-070، حذف در ۲.۰). */
export function readFetchCache(url: string, ttl: number): unknown | null;
export function readFetchCache(
  url: string,
  ttlOrOptions: number | FetchCacheReadOptions,
): unknown | null {
  if (typeof ttlOrOptions === 'number') {
    deprecate('ZEN-DEPR-070', 'readFetchCache(url, ttl)', 'readFetchCache(url, { ttl })');
  }
  const ttl = typeof ttlOrOptions === 'number' ? ttlOrOptions : ttlOrOptions.ttl;
  // peek: بدون تغییر ترتگی؛ انقضای پارامتری اینجاست (entry خودش never است)
  const entry = _fetchCache.peek(url);
  if (entry && Date.now() - entry.timestamp < ttl) {
    return entry.data;
  }
  return null;
}

/**
 * ذخیره‌سازی داده در کش.
 * اگر کش از حداکثر ظرفیت بیشتر شود، @zenith/cache قدیمی‌ترین را حذف می‌کند.
 *
 * @param url  کلید کش.
 * @param data داده‌ای که کش می‌شود.
 */
/** @public */
export function setCachedData(url: string, data: unknown, options?: FetchCacheWriteOptions): void;
/** @public @deprecated Use setCachedData(url, data, { tags }). */
export function setCachedData(url: string, data: unknown, tags?: string[]): void;
export function setCachedData(
  url: string,
  data: unknown,
  options: FetchCacheWriteOptions | string[] = {},
): void {
  if (Array.isArray(options))
    deprecate(
      'ZEN-DEPR-073',
      'setCachedData(url, data, tags)',
      'setCachedData(url, data, { tags })',
    );
  const tags = Array.isArray(options)
    ? options
    : validate<FetchCacheWriteOptions>(writeSchema, options, {
        name: 'FetchCacheWriteOptions',
        mode: 'throw',
        strict: true,
        coerce: false,
      }).tags;
  const autoTags = tags ?? url.split('/').filter(Boolean);
  _fetchCache.set(url, { data, timestamp: Date.now() }, { tags: autoTags });
}

/**
 * پاک کردن کامل کش.
 */
/** @public */
export function clearFetchCache(): void {
  _fetchCache.clear();
}

const _invalidateHooks = new Set<(tags: string[]) => void>();

/**
 * #130: ثبت یک قلاب باطل‌سازی سراسری برای هماهنگ‌سازی کش‌های `data`، `resource` و `http`.
 */
/** @public */
export function registerInvalidateHook(fn: (tags: string[]) => void): () => void {
  _invalidateHooks.add(fn);
  let removed = false;
  return () => {
    if (removed) return;
    removed = true;
    _invalidateHooks.delete(fn);
  };
}

/**
 * #130: باطل‌سازی سراسری کش بر اساس تگ‌ها (`invalidate(tags)`).
 */
/** @public */
export function invalidateFetchCache(tags?: string | string[]): void {
  if (!tags) {
    _fetchCache.clear();
    for (const hook of _invalidateHooks) hook([]);
    return;
  }
  const tagList = Array.isArray(tags) ? tags : [tags];
  _fetchCache.invalidate(tagList);
  for (const key of _fetchCache.keys()) {
    if (tagList.some((t) => key.includes(t))) {
      _fetchCache.delete(key);
    }
  }
  for (const hook of _invalidateHooks) hook(tagList);
}

/**
 * تابع کمکی برای fetch با کش (مشابه SWR).
 *
 * اگر در TTL داده موجود باشد، بلافاصله Promise.resolve برمی‌گرداند و هم‌زمان
 * یک درخواست مجدد در پس‌زمینه انجام می‌دهد (stale-while-revalidate).
 *
 * @param url URL درخواست.
 * @param ttl زمان اعتبار کش به میلی‌ثانیه (پیش‌فرض: ۳۰ ثانیه).
 * @returns Promise داده.
 
 * @public
 */
export interface ProcessFetchWithCacheOptions {
  /** زمان اعتبار کش به میلی‌ثانیه. @default 30000 */
  ttl?: number;
}

// #116: نام process* گمراه‌کننده است — این یک utility داده است که Promise
// برمی‌گرداند، نه ثبت cleanup؛ در PROCESS_NAME_ALLOWLIST گیت cleanup-hygiene
// ثبت شده است.
/** @public */
export function processFetchWithCache(
  url: string,
  options?: ProcessFetchWithCacheOptions,
): Promise<unknown>;
/** @deprecated #55 — امضای positional؛ از `processFetchWithCache(url, { ttl })` استفاده کنید (ZEN-DEPR-066).  @public */
export function processFetchWithCache(url: string, ttl?: number): Promise<unknown>;
export function processFetchWithCache(
  url: string,
  ttlOrOptions: number | ProcessFetchWithCacheOptions = {},
): Promise<unknown> {
  if (typeof ttlOrOptions === 'number') {
    deprecate(
      'ZEN-DEPR-066',
      'processFetchWithCache(url, ttl)',
      'processFetchWithCache(url, { ttl })',
    );
  }
  const ttl = typeof ttlOrOptions === 'number' ? ttlOrOptions : (ttlOrOptions.ttl ?? 30000);
  const cached = readFetchCache(url, { ttl });
  if (cached !== null) {
    // بازگشت فوری داده + به‌روزرسانی در پس‌زمینه
    fetch(url)
      .then((res) => res.json())
      .then((data) => setCachedData(url, data))
      .catch(() => {
        /* سکوت — داده قدیمی هنوز موجود است */
      });
    return Promise.resolve(cached);
  }
  return fetch(url).then(async (res) => {
    const data = await res.json();
    setCachedData(url, data);
    return data;
  });
}
export type { FetchState };

// ═══════════════════════════════════════════════════════════════════════
// Process fetch directive (point d'entrée)
// ═══════════════════════════════════════════════════════════════════════

/**
 * پردازش دایرکتیو zen-fetch.
 *
 * این تابع نقطه‌ی ورود اصلی سیستم Data Fetching است. توسط walker فراخوانی
 * می‌شود وقتی به عنصری با attribute `zen-fetch` می‌رسد.
 *
 * مراحل:
 *   1) نام state را از `zen-state` (یا پیش‌فرض "data") می‌گیرد.
 *   2) یک Signal محلی برای fetch state می‌سازد.
 *   3) Context محلی می‌سازد که `$<stateName>` به آن Signal اشاره می‌کند.
 *   4) فرزندان را با Context محلی process می‌کند.
 *   5) یک Effect ایجاد می‌کند که URL را watch می‌کند و fetch را انجام می‌دهد.
 *
 * @param el              عنصری که zen-fetch روی آن است.
 * @param expr            Expression URL (مثلا `"/api/users"` یا `"/api/products/${$route.params.id}"`).
 * @param context         Context والد.
 * @param processChildren callback برای walk فرزندان.
 *                        امضا: (node, context, disposes) => void
 * @param disposes        آرایه‌ی dispose functions والد (سازگاری — #116).
 * @returns Cleanup تابعی idempotent (#116: همهٔ `process*` → `Cleanup`).
 
 * @public
 */
export function processFetch(
  el: HTMLElement,
  expr: string,
  context: Record<string, unknown>,
  processChildren: (
    node: HTMLElement,
    context: Record<string, unknown>,
    disposes: (() => void)[],
  ) => void,
  disposes: (() => void)[],
): () => void {
  // ── ۱. گرفتن attributeها ──
  // HTML attribute names case-insensitive هستند و DOM آن‌ها را lowercase می‌کند.
  const stateName = el.getAttribute('zen-state') || 'data';

  // BUG-DAT-03: متد HTTP (GET, POST, PUT, DELETE)
  const method =
    (el.getAttribute('zen-fetch-method')?.toUpperCase() as RequestInit['method']) ?? 'GET';
  // BUG-DAT-03: بدنه درخواست (برای POST/PUT)
  const body = el.getAttribute('zen-fetch-body') ?? null;

  // IMP-DAT-02: TTL کش (0 = بدون کش)
  const cacheTtlAttr = el.getAttribute('zen-fetch-cache');
  const cacheTtl = cacheTtlAttr ? parseInt(cacheTtlAttr, 10) : 0;

  // IMP-DAT-01: کامپایل expression پارامترهای query string
  const paramsExpr = el.getAttribute('zen-fetch-params');
  const paramsEvalFn = paramsExpr ? compileExpression(paramsExpr) : null;

  // ── ۲. ساخت Signal محلی ──
  const fetchStateSignal = signal<FetchState>(initialFetchState());

  // ── ۳. ساخت Context محلی ──
  const localContext = buildFetchContext(context, stateName, fetchStateSignal);

  // ── ۴. Process فرزندان با Context محلی ──
  // نکته: فرزندان باید قبل از Effect پردازش شوند تا Effectهای آن‌ها (مثل
  // zen-if که به $product.loading وابسته است) ایجاد شوند و بتوانند به
  // fetchStateSignal subscribe کنند.
  const childDisposes: (() => void)[] = [];
  for (const child of Array.from(el.children)) {
    processChildren(child as HTMLElement, localContext, childDisposes);
  }

  // ── ۵. Effect: watch URL و fetch ──
  // این Effect هر بار که URL (و وابستگی‌هایش) تغییر می‌کند، اجرا می‌شود.
  // نکته: fetch به‌صورت async انجام می‌شود اما Effect خودش synchronous است.
  let currentFetchId = 0;
  // AbortController فعلی. در هر fetch جدید، قبلی abort می‌شود.
  let currentAbortController: AbortController | null = null;

  // FEATURE (v1.0.0): compile-once — expr فقط یک‌بار parse می‌شود.
  const evalFn = compileExpression(expr);

  const disposeEffect = effect(() => {
    // ارزیابی URL در parentContext (نه localContext).
    // چرا parentContext؟ چون URL ممکن است به `$route` وابسته باشد که در
    // parentContext موجود است. اگر در localContext ارزیابی کنیم، ممکن است
    // به `$product` (که خودمان ساختیم) دسترسی پیدا کند که منطقی نیست.
    let url: unknown;
    try {
      url = evalFn(context);
    } catch (err) {
      logger.error(
        `[Zenith Fetch] Failed to evaluate URL expression "${expr}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      fetchStateSignal.set({
        loading: false,
        error: `Invalid URL expression: ${(err as Error).message}`,
        data: null,
      });
      return;
    }

    // BUG-DAT-04: اعتبارسنجی نوع — باید string باشد
    if (typeof url !== 'string') {
      logger.error(`[Zenith Fetch] URL expression must evaluate to string. Got: ${typeof url}`);
      fetchStateSignal.set({
        loading: false,
        error: `URL must be a string, got ${typeof url}`,
        data: null,
      });
      return;
    }

    // BUG-DAT-04: اعتبارسنجی فرمت — باید URL معتبر باشد
    if (!isValidUrl(url)) {
      logger.error(`[Zenith Fetch] Malformed URL: ${String(url)}`);
      fetchStateSignal.set({
        loading: false,
        error: `Malformed URL: ${url}`,
        data: null,
      });
      return;
    }

    // IMP-DAT-01: افزودن پارامترهای query string پویا
    let finalUrl = url;
    if (paramsEvalFn) {
      try {
        const params = paramsEvalFn(context);
        if (params && typeof params === 'object' && !Array.isArray(params)) {
          const query = new URLSearchParams();
          for (const [key, value] of Object.entries(params)) {
            query.append(key, String(value));
          }
          const qs = query.toString();
          if (qs) {
            finalUrl += (finalUrl.includes('?') ? '&' : '?') + qs;
          }
        }
      } catch (err) {
        // پارامترهای نامعتبر — با warn ادامه بده بدون پارامتر
        logger.warn(
          `[Zenith Fetch] Failed to evaluate params expression: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
    }

    // IMP-DAT-02: بررسی کش — اگر داده معتبر در کش هست، skip fetch
    if (cacheTtl > 0) {
      const cached = readFetchCache(finalUrl, { ttl: cacheTtl });
      if (cached !== null) {
        fetchStateSignal.set({ loading: false, error: null, data: cached });
        return; // از fetch صرف‌نظر کن
      }
    }

    // ── لغو fetch قبلی با AbortController ──
    // این کار از هدررفت bandwidth جلوگیری می‌کند: اگر URL سریع تغییر کند،
    // fetch قدیمی به‌جای کامل شدن در پس‌زمینه، لغو می‌شود.
    if (currentAbortController) {
      currentAbortController.abort();
    }

    // شروع fetch جدید. ID و AbortController جدید ذخیره می‌کنیم.
    const fetchId = ++currentFetchId;
    const abortController = new AbortController();
    currentAbortController = abortController;

    void performFetch({
      url: finalUrl,
      signal: fetchStateSignal,
      fetchId,
      getCurrentFetchId: () => currentFetchId,
      abortController,
      method,
      body,
    });
  });

  // ── ۶. ثبت dispose ──
  // این dispose:
  //   1) fetch در حال انجام را abort می‌کند (صرفه‌جویی bandwidth).
  //   2) Effect را dispose می‌کند (جلوگیری از fetch بعد از unmount).
  //   3) تمام effectهای فرزندان را dispose می‌کند.
  // #116 cleanup protocol: Cleanup idempotent برگردانده می‌شود و همزمان
  // به آرایهٔ disposes اضافه می‌شود (سازگاری با گذشته).
  const cleanup = (): void => {
    currentFetchId++; // جلوگیری از اعمال نتیجه‌ی fetch در حال انجام.
    // abort fetch در حال انجام.
    if (currentAbortController) {
      currentAbortController.abort();
      currentAbortController = null;
    }
    disposeEffect();
    for (const d of childDisposes) {
      try {
        d();
      } catch (err) {
        logger.error(
          `[Zenith Fetch] Error during child dispose: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
    }
    childDisposes.length = 0;
  };
  let cleaned = false;
  const idempotentCleanup = (): void => {
    if (cleaned) return;
    cleaned = true;
    cleanup();
  };
  disposes.push(idempotentCleanup);
  return idempotentCleanup;
}

/**
 * @deprecated #119 — نام `invalidate` با `@zenith/resource.invalidate`
 * (باطل‌سازی Resourceها) هم‌نام و مبهم بود. از `invalidateFetchCache`
 * استفاده کنید (ZEN-DEPR-046؛ حذف در ۲.۰).
 
 * @public
 */
export function invalidate(tags?: string | string[]): void {
  deprecate('ZEN-DEPR-046', 'invalidate (@zenith/data)', 'invalidateFetchCache');
  invalidateFetchCache(tags);
}
