export type ZenToken<T> = string | symbol | (new (...args: never[]) => T);

/**
 * ZenDI - Minimal Dependency Injection container for Zenith Core
 * Allows the core logic to rely on abstract services without heavy frameworks.
 */
export class ZenDI {
  private static instance: ZenDI;
  private container = new Map<unknown, unknown>();

  private constructor() { /* singleton */ }

  static getInstance(): ZenDI {
    if (!ZenDI.instance) {
      ZenDI.instance = new ZenDI();
    }
    return ZenDI.instance;
  }

  /**
   * Provide a dependency instance for a given token
   */
  provide<T>(token: ZenToken<T>, instance: T): void {
    this.container.set(token, instance);
  }

  /**
   * Resolve a dependency instance by its token
   */
  resolve<T>(token: ZenToken<T>): T {
    if (!this.container.has(token)) {
      throw new Error(`Token ${token.toString()} is not provided in ZenDI`);
    }
    return this.container.get(token) as T;
  }
}

export const zenDI = ZenDI.getInstance();
