import { getErrorHistory, reportError, type ZenithError } from '@zenith-core/errors';

export type ErrorHandler = (error: Error, component?: unknown) => void;

/**
 * ZenErrorBoundary - A utility to handle and isolate errors gracefully.
 * Catch synchronous and asynchronous errors globally or execute functions safely.
 */
export class ZenErrorBoundary {
  private static instance: ZenErrorBoundary;
  private handlers = new Set<ErrorHandler>();
  private setupDone = false;
  private globalHandler?: ErrorHandler;

  private constructor() {
    this.setupGlobalListeners();
  }

  static getInstance(): ZenErrorBoundary {
    if (!ZenErrorBoundary.instance) {
      ZenErrorBoundary.instance = new ZenErrorBoundary();
    }
    return ZenErrorBoundary.instance;
  }

  static setGlobalHandler(handler: ErrorHandler) {
    ZenErrorBoundary.getInstance().globalHandler = handler;
  }

  /**
   * Catch synchronous and asynchronous errors globally if they aren't caught
   */
  private setupGlobalListeners() {
    if (typeof window === 'undefined' || this.setupDone) return;

    window.addEventListener('error', (event) => {
      this.notifyHandlers(event.error || new Error(event.message));
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.notifyHandlers(event.reason instanceof Error ? event.reason : new Error(String(event.reason)));
    });
    
    this.setupDone = true;
  }

  /**
   * Register a custom error handler
   * @returns Unsubscribe function
   */
  catch(handler: ErrorHandler): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  /**
   * Executing a function safely with an optional fallback
   */
  executeSafely<T>(fn: () => T, fallback?: T, componentContext?: unknown): T | undefined {
    try {
      return fn();
    } catch (error) {
      this.notifyHandlers(error instanceof Error ? error : new Error(String(error)), componentContext);
      return fallback;
    }
  }

  /**
   * Error history recorded by the shared zenith-core error hub.
   */
  getHistory(): readonly ZenithError[] {
    return getErrorHistory();
  }

  notifyHandlers(error: Error, componentContext?: unknown) {
    // Forward to the zenith-core error hub so errors are recorded in the
    // shared history and delivered to core `onError` listeners.
    try {
      reportError(error, 'ui-kit', componentContext !== undefined ? { component: componentContext } : undefined);
    } catch {
      // Hub reporting must never break the boundary's own handlers.
    }

    this.handlers.forEach(handler => {
      try {
        handler(error, componentContext);
      } catch (e) {
        console.error('Error inside the ZenErrorBoundary handler itself:', e);
      }
    });

    if (this.globalHandler) {
      try {
        this.globalHandler(error, componentContext);
      } catch (e) {
        console.error('Error inside the global ZenErrorBoundary handler itself:', e);
      }
    }
  }
}

export const zenErrorBoundary = ZenErrorBoundary.getInstance();
