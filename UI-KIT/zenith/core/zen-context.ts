export interface ZenContextProviderHandle<T> {
  update(nextValue: T): void;
  dispose(): void;
}

interface ContextRequestDetail<T> {
  callback: (value: T) => void;
  subscribe?: (register: (listener: (value: T) => void) => () => void) => void;
}

/**
 * ZenContext - Reactive DOM-based context propagation without prop drilling.
 * Supports reactive updates, cleanup/unprovide, Shadow DOM crossing, and SSR defaults.
 */
export class ZenContext {
  private static ssrDefaults = new Map<string, unknown>();

  /**
   * Register a global/SSR default value for a context ID.
   */
  static setDefault<T>(contextId: string, value: T): void {
    this.ssrDefaults.set(contextId, value);
  }

  /**
   * Provides a context value at a given DOM element.
   * Returns a handle to reactively update descendants or dispose listeners cleanly.
   */
  static provide<T>(
    element: Element | HTMLElement,
    contextId: string,
    initialValue: T
  ): ZenContextProviderHandle<T> {
    let currentValue = initialValue;
    const subscribers = new Set<(value: T) => void>();

    const eventName = `zen-context-request-${contextId}`;
    const listener = (rawEvent: Event) => {
      const e = rawEvent as CustomEvent<ContextRequestDetail<T>>;
      if (e.detail && typeof e.detail.callback === 'function') {
        e.detail.callback(currentValue);
        if (typeof e.detail.subscribe === 'function') {
          e.detail.subscribe((cb) => {
            subscribers.add(cb);
            return () => subscribers.delete(cb);
          });
        }
        e.stopPropagation();
      }
    };

    element.addEventListener(eventName, listener);

    return {
      update(nextValue: T) {
        if (Object.is(currentValue, nextValue)) return;
        currentValue = nextValue;
        subscribers.forEach((cb) => cb(currentValue));
      },
      dispose() {
        element.removeEventListener(eventName, listener);
        subscribers.clear();
      },
    };
  }

  /**
   * Consumes the nearest ancestor context value synchronously.
   */
  static consume<T>(element: Element | HTMLElement | null | undefined, contextId: string): T | undefined {
    if (!element || typeof CustomEvent === 'undefined') {
      return this.ssrDefaults.get(contextId) as T | undefined;
    }

    let value: T | undefined = this.ssrDefaults.get(contextId) as T | undefined;
    const event = new CustomEvent<ContextRequestDetail<T>>(`zen-context-request-${contextId}`, {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: {
        callback: (contextValue: T) => {
          value = contextValue;
        },
      },
    });

    element.dispatchEvent(event);
    return value;
  }

  /**
   * Consumes a context value AND subscribes to reactive updates from the ancestor provider.
   */
  static subscribe<T>(
    element: Element | HTMLElement,
    contextId: string,
    onChange: (value: T) => void
  ): () => void {
    if (typeof CustomEvent === 'undefined') {
      const fallback = this.ssrDefaults.get(contextId) as T | undefined;
      if (fallback !== undefined) onChange(fallback);
      return () => undefined;
    }

    let unsubscribe: (() => void) | undefined;

    const event = new CustomEvent<ContextRequestDetail<T>>(`zen-context-request-${contextId}`, {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: {
        callback: (contextValue: T) => {
          onChange(contextValue);
        },
        subscribe: (register) => {
          unsubscribe = register(onChange);
          return () => unsubscribe?.();
        },
      },
    });

    element.dispatchEvent(event);
    return () => unsubscribe?.();
  }
}

export interface TypedZenContext<T> {
  readonly id: string;
  readonly defaultValue: T;
  provide(element: Element | HTMLElement, initialValue?: T): ZenContextProviderHandle<T>;
  consume(element: Element | HTMLElement | null | undefined): T;
  subscribe(element: Element | HTMLElement, onChange: (value: T) => void): () => void;
}

let nextContextCounter = 0;

/**
 * Creates a strongly typed context token with SSR-safe defaults.
 */
export function createZenContext<T>(defaultValue: T, id?: string): TypedZenContext<T> {
  const contextId = id || `zen-ctx-${++nextContextCounter}`;
  ZenContext.setDefault(contextId, defaultValue);
  return {
    id: contextId,
    defaultValue,
    provide: (element, initialValue = defaultValue) =>
      ZenContext.provide<T>(element, contextId, initialValue),
    consume: (element) => ZenContext.consume<T>(element, contextId) ?? defaultValue,
    subscribe: (element, onChange) => ZenContext.subscribe<T>(element, contextId, onChange),
  };
}
