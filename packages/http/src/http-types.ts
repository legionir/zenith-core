// packages/http/src/http-types.ts
//
// تایپ‌های عمومی @zenith/http — استخراج مکانیکی از http.ts بدون تغییر
// رفتار (#40، code-first: نوشته‌شده، اجرا نشده).

// ============================================================
// Types & Interfaces
// ============================================================

/** #129: رویداد پیشرفت آپلود یا دانلود HTTP. */
/** @public */
export interface HttpProgressEvent {
  loaded: number;
  total: number;
  percent: number;
}

/** @public */
export interface ZenithHttpOptions {
  /** Base URL prepended to relative paths */
  baseURL?: string;
  /** Request timeout in ms (0 = no timeout) */
  timeout?: number;
  /** Retry configuration */
  retry?: RetryConfig;
  /** Cache configuration */
  cache?: CacheConfig;
  /** Tags for cache invalidation */
  tags?: string[];
  /** Skip global interceptors for this request */
  skipInterceptors?: boolean;
  /** #129: قلاب گزارش پیشرفت آپلود */
  onUploadProgress?: (event: HttpProgressEvent) => void;
  /** #129: قلاب گزارش پیشرفت دانلود */
  onDownloadProgress?: (event: HttpProgressEvent) => void;
  /** #129: پیاده‌سازی سفارشی `fetch` برای تست یا محیط‌های خاص */
  fetchImpl?: typeof fetch;
}

export const REQUEST_CACHE_VALUES = [
  'default',
  'no-store',
  'reload',
  'no-cache',
  'force-cache',
  'only-if-cached',
] as const;

export const REQUEST_INIT_ALLOWLIST: ReadonlyArray<keyof RequestInit> = Object.freeze([
  'method',
  'headers',
  'body',
  'mode',
  'credentials',
  'cache',
  'redirect',
  'referrer',
  'referrerPolicy',
  'integrity',
  'keepalive',
  'signal',
  'priority',
  'window',
]);

// #54: Zenith-specific options live under `zenith?: ZenithHttpOptions` so standard
// `RequestInit['cache']` (`RequestCache`) and `zenith.cache` (`CacheConfig`) do not collide.
// Top-level Zenith fields remain supported as deprecated aliases for backward compatibility.
/** @public */
export interface HttpRequestOptions extends Omit<RequestInit, 'cache'> {
  /** #54: Namespace for Zenith-specific HTTP options */
  zenith?: ZenithHttpOptions;
  /**
   * Standard Fetch `RequestCache` mode (`'no-store'`, `'reload'`, ...) OR
   * legacy Zenith `CacheConfig` object (prefer `zenith: { cache: ... }`).
   */
  cache?: CacheConfig | RequestCache;
  /** @deprecated Prefer `zenith.baseURL` (#54) */
  baseURL?: string;
  /** @deprecated Prefer `zenith.timeout` (#54) */
  timeout?: number;
  /** @deprecated Prefer `zenith.retry` (#54) */
  retry?: RetryConfig;
  /** @deprecated Prefer `zenith.tags` (#54) */
  tags?: string[];
  /** @deprecated Prefer `zenith.skipInterceptors` (#54) */
  skipInterceptors?: boolean;
  /** #129: قلاب گزارش پیشرفت آپلود */
  onUploadProgress?: (event: HttpProgressEvent) => void;
  /** #129: قلاب گزارش پیشرفت دانلود */
  onDownloadProgress?: (event: HttpProgressEvent) => void;
  /** #129: پیاده‌سازی سفارشی `fetch` برای تست */
  fetchImpl?: typeof fetch;
}

/** @public */
export interface RetryConfig {
  /** Maximum number of retry attempts */
  maxAttempts?: number;
  /** Initial delay between retries in ms */
  initialDelay?: number;
  /** Multiplier for exponential backoff */
  backoffMultiplier?: number;
  /** HTTP status codes that should trigger a retry */
  retryOn?: number[];
}

/** @public */
export interface CacheConfig {
  /** Enable caching for this request */
  enabled?: boolean;
  /** Time-to-live in ms */
  ttl?: number;
  /** Cache key (defaults to URL + method) */
  key?: string;
}

/** @public */
export interface HttpResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
  config: HttpRequestOptions;
}

/** @public */
export interface HttpError extends Error {
  status?: number;
  statusText?: string;
  data?: unknown;
  config?: HttpRequestOptions;
}

import type { Signal } from '@zenith/state';

/**
 * Client facade returned by `http` (`@zenith/http`): the canonical
 * `(url, options?)` form plus the deprecated positional overloads (#55).
 * Declared explicitly (GH#56) so the `http` const's type does not leak
 * `typeof httpPost/httpPut/httpPatch` — those helpers stay module-local.
 * @public
 */
export interface HttpClient {
  get<T = unknown>(url: string, options?: HttpRequestOptions): Promise<HttpResponse<T>>;
  post<T = unknown>(
    url: string,
    options?: HttpRequestOptions & { data?: unknown },
  ): Promise<HttpResponse<T>>;
  /** @deprecated #55 — positional form; use `http.post(url, { data, ...options })`. */
  post<T = unknown>(
    url: string,
    data?: unknown,
    options?: HttpRequestOptions,
  ): Promise<HttpResponse<T>>;
  put<T = unknown>(
    url: string,
    options?: HttpRequestOptions & { data?: unknown },
  ): Promise<HttpResponse<T>>;
  /** @deprecated #55 — positional form; use `http.put(url, { data, ...options })`. */
  put<T = unknown>(
    url: string,
    data?: unknown,
    options?: HttpRequestOptions,
  ): Promise<HttpResponse<T>>;
  patch<T = unknown>(
    url: string,
    options?: HttpRequestOptions & { data?: unknown },
  ): Promise<HttpResponse<T>>;
  /** @deprecated #55 — positional form; use `http.patch(url, { data, ...options })`. */
  patch<T = unknown>(
    url: string,
    data?: unknown,
    options?: HttpRequestOptions,
  ): Promise<HttpResponse<T>>;
  delete<T = unknown>(url: string, options?: HttpRequestOptions): Promise<HttpResponse<T>>;
  /** Create a reactive resource that auto-updates on refetch. */
  resource<T = unknown>(
    url: string,
    options?: HttpRequestOptions,
  ): {
    data: Signal<T | null>;
    loading: Signal<boolean>;
    error: Signal<HttpError | null>;
    refetch: () => Promise<void>;
  };
}

/** @public */
export type RequestInterceptor = (
  config: HttpRequestOptions,
) => HttpRequestOptions | Promise<HttpRequestOptions>;

/** @public */
export type ResponseInterceptor = (response: HttpResponse) => HttpResponse | Promise<HttpResponse>;

/** @public */
export type ErrorInterceptor = (error: HttpError) => void | Promise<void>;
