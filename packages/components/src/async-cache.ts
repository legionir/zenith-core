// #144: کش کامپوننت روی @zenith/cache مهاجرت کرد و پیاده‌سازی به
// `async-loader.ts` منتقل شد؛ این فایل فقط برای سازگاری importهای موجود
// همان نام‌ها را re-export می‌کند.
export {
  cacheConfig,
  templateCache,
  inflightCache,
  errorCache,
  ERROR_CACHE_TTL_MS,
  configureComponentCache,
  clearComponentCache,
} from './async-loader';
export type { CacheEntry, ComponentCacheConfig, LoadComponentOptions } from './async-loader';
