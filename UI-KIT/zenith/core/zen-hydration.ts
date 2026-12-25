export type HydrationStrategy = 'immediate' | 'visible' | 'idle' | 'interaction';

export interface HydrationOptions {
  strategy?: HydrationStrategy;
  rootMargin?: string;
  events?: string[];
  timeoutMs?: number;
}

/**
 * ZenHydration - Progressive client-side hydration scheduler for SSR/SSG elements.
 */
export class ZenHydration {
  static hydrate(
    element: Element | HTMLElement,
    callback: () => void | Promise<void>,
    options: HydrationOptions = {}
  ): () => void {
    if (typeof window === 'undefined') {
      return () => undefined;
    }

    const strategy = options.strategy || 'immediate';
    let hydrated = false;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    const run = () => {
      if (hydrated || disposed) return;
      hydrated = true;
      element.setAttribute('data-zen-hydrated', 'true');
      cleanups.forEach((fn) => fn());
      cleanups.length = 0;
      void callback();
    };

    if (strategy === 'immediate') {
      queueMicrotask(run);
    } else if (strategy === 'visible') {
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              run();
            }
          },
          { rootMargin: options.rootMargin ?? '100px 0px' }
        );
        observer.observe(element);
        cleanups.push(() => observer.disconnect());
      } else {
        queueMicrotask(run);
      }
    } else if (strategy === 'idle') {
      if ('requestIdleCallback' in window) {
        const id = (
          window as Window & {
            requestIdleCallback: (cb: () => void, opts?: { timeout?: number }) => number;
            cancelIdleCallback: (id: number) => void;
          }
        ).requestIdleCallback(run, { timeout: options.timeoutMs ?? 2000 });
        cleanups.push(() =>
          (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(id)
        );
      } else {
        const timer = setTimeout(run, options.timeoutMs ?? 200);
        cleanups.push(() => clearTimeout(timer));
      }
    } else if (strategy === 'interaction') {
      const events = options.events ?? ['pointerdown', 'keydown', 'focusin'];
      events.forEach((evt) => {
        element.addEventListener(evt, run, { once: true, passive: true });
        cleanups.push(() => element.removeEventListener(evt, run));
      });
    }

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
      cleanups.length = 0;
    };
  }
}
