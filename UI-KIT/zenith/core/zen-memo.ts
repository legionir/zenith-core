export interface ZenMemoOptions {
  maxSize?: number;
  ttlMs?: number;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number | null;
}

/**
 * ZenMemoCore - Deterministic memoization cache with LRU eviction and optional TTL.
 */
export function zenMemo<Args extends unknown[], Result>(
  fn: (...args: Args) => Result,
  keySelectorOrOptions?: ((...args: Args) => string) | ZenMemoOptions,
  maybeOptions: ZenMemoOptions = {}
): ((...args: Args) => Result) & {
  invalidate: (key?: string) => void;
  size: () => number;
} {
  const keySelector: (...args: Args) => string =
    typeof keySelectorOrOptions === 'function'
      ? keySelectorOrOptions
      : (...args) => JSON.stringify(args);
  const options: ZenMemoOptions =
    typeof keySelectorOrOptions === 'object' && keySelectorOrOptions !== null
      ? keySelectorOrOptions
      : maybeOptions;
  const maxSize = options.maxSize ?? 100;
  const ttlMs = options.ttlMs ?? null;
  const cache = new Map<string, CacheEntry<Result>>();

  const memoized = ((...args: Args): Result => {
    const key = keySelector(...args);
    const existing = cache.get(key);
    const now = Date.now();

    if (existing) {
      if (existing.expiresAt === null || existing.expiresAt > now) {
        // Refresh LRU recency
        cache.delete(key);
        cache.set(key, existing);
        return existing.value;
      }
      cache.delete(key);
    }

    const value = fn(...args);
    if (cache.size >= maxSize) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) {
        cache.delete(oldestKey);
      }
    }

    cache.set(key, {
      value,
      expiresAt: ttlMs !== null ? now + ttlMs : null,
    });
    return value;
  }) as ((...args: Args) => Result) & {
    invalidate: (key?: string) => void;
    size: () => number;
  };

  memoized.invalidate = (key?: string) => {
    if (key === undefined) {
      cache.clear();
    } else {
      cache.delete(key);
    }
  };
  memoized.size = () => cache.size;

  return memoized;
}
