// #144: کش داده روی @zenith/cache مهاجرت کرد و پیاده‌سازی به
// `fetcher.ts` منتقل شد؛ این فایل فقط برای سازگاری importهای موجود
// (مثلاً تست cache-options) همان نام‌ها را re-export می‌کند.
export {
  getCachedData,
  setCachedData,
  clearFetchCache,
  registerInvalidateHook,
  invalidateFetchCache,
  processFetchWithCache,
  readFetchCache,
} from './fetcher';
export type {
  ProcessFetchWithCacheOptions,
  FetchCacheReadOptions,
  FetchCacheWriteOptions,
} from './fetcher';
