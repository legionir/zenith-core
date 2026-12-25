import { ZenDevRegistry } from '../dev/registry';

export type ZenEventHandler<T = unknown> = (payload: T) => void;


/**
 * ZenEventBus - A lightweight, global publish-subscribe event system.
 * Allows decoupled communication between different parts of the application or components.
 */
export class ZenEventBus {
  private static instance: ZenEventBus;
  private listeners = new Map<string, Set<ZenEventHandler<never>>>();

  private constructor() { /* singleton */ }

  static getInstance(): ZenEventBus {
    if (!ZenEventBus.instance) {
      ZenEventBus.instance = new ZenEventBus();
    }
    return ZenEventBus.instance;
  }

  /**
   * Subscribe to an event
   * @param event The event name
   * @param handler The callback function
   * @returns A string function to unsubscribe
   */
  on<T = unknown>(event: string, handler: ZenEventHandler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler as ZenEventHandler<never>);

    // Return unsubscribe function
    return () => this.off(event, handler);
  }

  /**
   * Unsubscribe from an event
   * @param event The event name
   * @param handler The callback function to remove
   */
  off<T = unknown>(event: string, handler: ZenEventHandler<T>): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.delete(handler as ZenEventHandler<never>);
      if (handlers.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  /**
   * Publish an event to all subscribers
   * @param event The event name
   * @param payload Optional data payload
   */
  emit<T = void>(event: string, payload?: T): void {
    ZenDevRegistry.logEvent(event, payload);
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          (handler as ZenEventHandler<T | undefined>)(payload);
        } catch (error) {
          console.error(`Error executing event handler for event '${event}':`, error);
        }
      });
    }
  }

  /**
   * Remove all listeners for a specific event or all events
   */
  clear(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
}

export const zenEventBus = ZenEventBus.getInstance();
