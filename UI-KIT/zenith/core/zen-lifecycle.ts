import { ZenErrorBoundary } from './zen-error-boundary';

export type CleanupFunction = () => void;

/**
 * ZenLifecycle - Standardized component lifecycle manager.
 * Handles onMount, onUpdate, onUnmount, and onError with double-mount protection
 * and automatic error forwarding to ZenErrorBoundary.
 */
export class ZenLifecycle {
  private destructors = new Set<CleanupFunction>();
  private mountCallbacks: (() => CleanupFunction | void)[] = [];
  private updateCallbacks: ((changes: unknown) => void)[] = [];
  private errorCallbacks: ((error: Error) => void)[] = [];
  private mounted = false;

  private static instances = new WeakMap<Element | HTMLElement, ZenLifecycle>();

  static for(element: Element | HTMLElement): ZenLifecycle {
    if (!ZenLifecycle.instances.has(element)) {
      ZenLifecycle.instances.set(element, new ZenLifecycle());
    }
    return ZenLifecycle.instances.get(element)!;
  }

  get isMounted(): boolean {
    return this.mounted;
  }

  onMount(callback: () => CleanupFunction | void): void {
    if (this.mounted) {
      try {
        const cleanup = callback();
        if (typeof cleanup === 'function') {
          this.destructors.add(cleanup);
        }
      } catch (e) {
        this.triggerError(e instanceof Error ? e : new Error(String(e)));
      }
      return;
    }
    this.mountCallbacks.push(callback);
  }

  onUnmount(callback: CleanupFunction): void {
    this.destructors.add(callback);
  }

  onUpdate(callback: (changes: unknown) => void): void {
    this.updateCallbacks.push(callback);
  }

  onError(callback: (error: Error) => void): void {
    this.errorCallbacks.push(callback);
  }

  addCleanup(cleanup: CleanupFunction): void {
    this.destructors.add(cleanup);
  }

  triggerMount(): void {
    if (this.mounted) return;
    this.mounted = true;

    for (const cb of this.mountCallbacks) {
      try {
        const cleanup = cb();
        if (typeof cleanup === 'function') {
          this.destructors.add(cleanup);
        }
      } catch (e) {
        this.triggerError(e instanceof Error ? e : new Error(String(e)));
      }
    }
  }

  triggerUpdate(changes: unknown): void {
    for (const cb of this.updateCallbacks) {
      try {
        cb(changes);
      } catch (e) {
        this.triggerError(e instanceof Error ? e : new Error(String(e)));
      }
    }
  }

  triggerError(error: Error): void {
    if (this.errorCallbacks.length > 0) {
      this.errorCallbacks.forEach((cb) => cb(error));
    } else {
      ZenErrorBoundary.getInstance().notifyHandlers(error, this);
    }
  }

  destroy(): void {
    this.destructors.forEach((cleanup) => {
      try {
        cleanup();
      } catch (e) {
        console.error('Error during ZenLifecycle cleanup:', e);
      }
    });
    this.destructors.clear();
    this.mounted = false;
  }
}
