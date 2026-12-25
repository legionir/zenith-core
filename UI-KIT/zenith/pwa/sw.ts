export interface CacheStrategyItem {
  match: RegExp | string | ((request: Request) => boolean);
  strategy: 'cache-first' | 'network-first' | 'stale-while-revalidate' | 'network-only' | 'cache-only';
  cacheName: string;
  maxAge?: number;
  timeout?: number;
}

export class ZenCacheStrategy {
  private static registeredStrategies: CacheStrategyItem[] = [];

  static register(strategies: CacheStrategyItem[]): void {
    this.registeredStrategies = [...this.registeredStrategies, ...strategies];

    if (typeof self !== 'undefined' && 'addEventListener' in self) {
      self.addEventListener('fetch', (event: unknown) => {
        const fetchEvent = event as { request: Request; respondWith: (p: Promise<Response>) => void };
        const request = fetchEvent.request;
        const matchedStrategy = this.findMatchingStrategy(request);

        if (matchedStrategy) {
          fetchEvent.respondWith(this.handleRequest(fetchEvent, matchedStrategy));
        }
      });
    }
  }

  private static findMatchingStrategy(request: Request): CacheStrategyItem | null {
    const url = request.url;

    for (const item of this.registeredStrategies) {
      if (item.match instanceof RegExp) {
        if (item.match.test(url)) return item;
      } else if (typeof item.match === 'string') {
        if (url.includes(item.match)) return item;
      } else if (typeof item.match === 'function') {
        if (item.match(request)) return item;
      }
    }

    return null;
  }

  private static async handleRequest(fetchEvent: { request: Request }, item: CacheStrategyItem): Promise<Response> {
    const request = fetchEvent.request;

    switch (item.strategy) {
      case 'cache-first':
        return this.cacheFirst(request, item.cacheName);
      case 'network-first':
        return this.networkFirst(request, item.cacheName, item.timeout);
      case 'stale-while-revalidate':
        return this.staleWhileRevalidate(request, item.cacheName);
      case 'network-only':
        return fetch(request);
      case 'cache-only':
        return (await caches.match(request)) || new Response('Not cached', { status: 404 });
      default:
        return fetch(request);
    }
  }

  private static async cacheFirst(request: Request, cacheName: string): Promise<Response> {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    try {
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        const cache = await caches.open(cacheName);
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      return new Response('Offline: Resource not in cache', { status: 408 });
    }
  }

  private static async networkFirst(request: Request, cacheName: string, timeoutMs?: number): Promise<Response> {
    const cachePromise = caches.match(request);
    
    // Create timeout fallback if provided
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = timeoutMs 
      ? new Promise<Response>((resolve) => {
          timeoutId = setTimeout(async () => {
            const cached = await cachePromise;
            if (cached) {
              resolve(cached);
            }
          }, timeoutMs);
        })
      : null;

    try {
      const networkPromise = (async () => {
        const networkResponse = await fetch(request);
        if (timeoutId) clearTimeout(timeoutId);
        
        if (networkResponse.ok) {
          const cache = await caches.open(cacheName);
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      })();

      if (timeoutPromise) {
        return Promise.race([networkPromise, timeoutPromise]);
      }
      return await networkPromise;
    } catch {
      if (timeoutId) clearTimeout(timeoutId);
      const cached = await cachePromise;
      if (cached) {
        return cached;
      }
      return new Response('Offline: Network request failed and no cache hit', { status: 503 });
    }
  }

  private static async staleWhileRevalidate(request: Request, cacheName: string): Promise<Response> {
    const cachedResponse = await caches.match(request);
    
    // Dynamic background revalidation
    const networkFetchPromise = fetch(request).then(async (networkResponse) => {
      if (networkResponse.ok) {
        const cache = await caches.open(cacheName);
        await cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    }).catch((err) => {
      console.warn('[ZenCacheStrategy] Background fetch failed inside stale-while-revalidate:', err);
    });

    return cachedResponse || (await networkFetchPromise as Response) || new Response('Offline', { status: 504 });
  }
}
