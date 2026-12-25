export type ZenBackCallback = () => boolean | void;

interface NavigationNavigateEvent extends Event {
  readonly navigationType?: string;
  readonly canIntercept?: boolean;
  intercept?: (opts?: { handler?: () => Promise<void> | void }) => void;
}

interface NavigationApiLike {
  addEventListener(type: 'navigate', listener: (ev: Event) => void): void;
  removeEventListener(type: 'navigate', listener: (ev: Event) => void): void;
}

/**
 * ZenBackHandler - LIFO hardware/browser back-button interceptor.
 * Prefers the modern Navigation API when available with popstate fallback
 * so open overlays (dialogs, sheets, sidebars, popups) dismiss in reverse order.
 */
export class ZenBackHandler {
  private static instance: ZenBackHandler;
  private stack: ZenBackCallback[] = [];
  private initialized = false;
  private mode: 'navigation' | 'popstate' | null = null;
  private ignoringNextPop = false;

  static getInstance(): ZenBackHandler {
    if (!ZenBackHandler.instance) {
      ZenBackHandler.instance = new ZenBackHandler();
    }
    return ZenBackHandler.instance;
  }

  static init(): void {
    ZenBackHandler.getInstance().init();
  }

  static destroy(): void {
    ZenBackHandler.getInstance().destroy();
  }

  static push(handler: ZenBackCallback): () => void {
    return ZenBackHandler.getInstance().push(handler);
  }

  static register(handler: ZenBackCallback): () => void {
    return ZenBackHandler.push(handler);
  }

  static get depth(): number {
    return ZenBackHandler.getInstance().stack.length;
  }

  static get activeMode(): 'navigation' | 'popstate' | null {
    return ZenBackHandler.getInstance().mode;
  }

  init(): void {
    if (typeof window === 'undefined' || this.initialized) return;
    this.initialized = true;

    const nav = (window as unknown as { navigation?: NavigationApiLike }).navigation;
    if (nav && typeof nav.addEventListener === 'function') {
      this.mode = 'navigation';
      nav.addEventListener('navigate', this.onNavigate);
    } else {
      this.mode = 'popstate';
      window.addEventListener('popstate', this.onPopState);
    }
  }

  destroy(): void {
    if (!this.initialized || typeof window === 'undefined') return;
    const nav = (window as unknown as { navigation?: NavigationApiLike }).navigation;
    if (this.mode === 'navigation' && nav && typeof nav.removeEventListener === 'function') {
      nav.removeEventListener('navigate', this.onNavigate);
    } else if (this.mode === 'popstate') {
      window.removeEventListener('popstate', this.onPopState);
    }
    this.initialized = false;
    this.mode = null;
    this.stack = [];
  }

  push(handler: ZenBackCallback): () => void {
    if (typeof window === 'undefined') {
      return () => undefined;
    }

    this.init();
    this.stack.push(handler);
    try {
      window.history.pushState({ ...(window.history.state || {}), zenBack: true }, '');
    } catch {
      // Restricted history API in sandboxed iframe
    }

    return () => {
      const idx = this.stack.indexOf(handler);
      if (idx !== -1) {
        this.stack.splice(idx, 1);
      }
    };
  }

  private readonly onNavigate = (rawEvent: Event): void => {
    const event = rawEvent as NavigationNavigateEvent;
    if (event.navigationType !== 'traverse' || this.stack.length === 0) return;

    const consumed = this.dispatchTop();
    if (consumed && event.canIntercept && typeof event.intercept === 'function') {
      try {
        event.intercept({ handler: () => Promise.resolve() });
      } catch {
        // Fallback if interception is rejected in iframe context
      }
    }
  };

  private readonly onPopState = (): void => {
    if (this.ignoringNextPop) {
      this.ignoringNextPop = false;
      return;
    }

    if (this.stack.length === 0) return;
    const consumed = this.dispatchTop();

    if (consumed && this.stack.length > 0) {
      try {
        window.history.pushState({ ...(window.history.state || {}), zenBack: true }, '');
      } catch {
        // Ignore in restricted iframe
      }
    }
  };

  private dispatchTop(): boolean {
    const handler = this.stack.pop();
    if (!handler) return false;
    const result = handler();
    return result !== false;
  }
}
