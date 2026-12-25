import { Zen } from '@zenith/core';

export interface OfflineQueueItem<T = unknown> {
  id: string;
  url: string;
  method: string;
  body?: T;
  headers?: Record<string, string>;
  onSuccess?: (response: unknown) => void;
  onError?: (error: unknown) => void;
}

export class ZenPWA {
  private static deferredInstallPrompt: unknown = null;
  private static onInstallAvailableCallback: (() => void) | null = null;
  private static registration: ServiceWorkerRegistration | null = null;

  static async init(swUrl = '/sw.js'): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    // Listen for beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      if (this.onInstallAvailableCallback) {
        this.onInstallAvailableCallback();
      }
    });

    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.register(swUrl);
        this.registration = reg;
        console.log('[ZenPWA] Service Worker registered in scope:', reg.scope);

        // Listen for updates
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('[ZenPWA] New update detected, emitting zen:pwa:update');
                Zen.emit('zen:pwa:update');
              }
            });
          }
        });

        return true;
      } catch (err) {
        console.error('[ZenPWA] Service Worker registration failed:', err);
        return false;
      }
    }

    return false;
  }

  static onInstallAvailable(callback: () => void): void {
    this.onInstallAvailableCallback = callback;
    if (this.deferredInstallPrompt) {
      callback();
    }
  }

  static async promptInstall(): Promise<'accepted' | 'dismissed'> {
    if (!this.deferredInstallPrompt) {
      console.warn('[ZenPWA] PWA Install prompt is not available yet.');
      return 'dismissed';
    }

    try {
      const promptEvent = this.deferredInstallPrompt as { prompt: () => void; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
      promptEvent.prompt();
      const choiceResult = await promptEvent.userChoice;
      this.deferredInstallPrompt = null;
      return choiceResult.outcome;
    } catch (err) {
      console.error('[ZenPWA] Install prompt failed:', err);
      return 'dismissed';
    }
  }

  static applyUpdate(): void {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && this.registration) {
      const waitingWorker = this.registration.waiting;
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      }
      window.location.reload();
    }
  }

  static getRegistration(): ServiceWorkerRegistration | null {
    return this.registration;
  }
}

export class ZenOfflineQueue {
  private static callbacks = new Map<string, { onSuccess?: (res: unknown) => void; onError?: (err: unknown) => void }>();
  private static localItems: Omit<OfflineQueueItem, 'onSuccess' | 'onError'>[] = [];

  static {
    // Lazy initial load on startup/import
    this.loadFromStorage();
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.processQueue();
      });
    }
  }

  private static loadFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('zen:offline:queue');
      if (stored) {
        this.localItems = JSON.parse(stored);
      }
    } catch (err) {
      console.error('[ZenOfflineQueue] Error reading from localStorage:', err);
    }
  }

  private static saveToStorage() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('zen:offline:queue', JSON.stringify(this.localItems));
    } catch (err) {
      console.error('[ZenOfflineQueue] Error writing to localStorage:', err);
    }
  }

  static enqueue<T = unknown>(item: OfflineQueueItem<T>): void {
    // Extract non-function serializable data
    const serializable: Omit<OfflineQueueItem, 'onSuccess' | 'onError'> = {
      id: item.id,
      url: item.url,
      method: item.method,
      body: item.body,
      headers: item.headers
    };

    // Store callbacks in memory
    this.callbacks.set(item.id, { onSuccess: item.onSuccess, onError: item.onError });
    this.localItems.push(serializable);
    this.saveToStorage();

    console.log(`[ZenOfflineQueue] Enqueued item: ${item.id}. Queue size: ${this.pending}`);

    // If online, trigger immediate processing
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      this.processQueue();
    }
  }

  static get pending(): number {
    return this.localItems.length;
  }

  static get items(): OfflineQueueItem[] {
    // Join with callback maps if available
    return this.localItems.map(item => {
      const cb = this.callbacks.get(item.id) || {};
      return {
        ...item,
        onSuccess: cb.onSuccess,
        onError: cb.onError
      } as OfflineQueueItem;
    });
  }

  static clear(): void {
    this.localItems = [];
    this.callbacks.clear();
    this.saveToStorage();
    console.log('[ZenOfflineQueue] Queue cleared.');
  }

  static async processQueue(): Promise<void> {
    if (this.localItems.length === 0) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    console.log(`[ZenOfflineQueue] Processing queue of indeed ${this.localItems.length} items...`);
    const itemsToProcess = [...this.localItems];

    for (const item of itemsToProcess) {
      try {
        const response = await fetch(item.url, {
          method: item.method,
          headers: {
            'Content-Type': 'application/json',
            ...(item.headers || {})
          },
          body: item.body ? JSON.stringify(item.body) : undefined
        });

        if (!response.ok) {
          throw new Error(`HTTP Error Status: ${response.status}`);
        }

        const data = await response.json().catch(() => ({ success: true })) as unknown;
        
        // Success callback
        const cb = this.callbacks.get(item.id);
        if (cb?.onSuccess) {
          try {
            cb.onSuccess(data);
          } catch (callbackErr) {
            console.error('[ZenOfflineQueue] Error in onSuccess callback:', callbackErr);
          }
        }

        // Remove from list
        this.localItems = this.localItems.filter(i => i.id !== item.id);
        this.callbacks.delete(item.id);
        this.saveToStorage();
        console.log(`[ZenOfflineQueue] Successfully processed ${item.id}`);

      } catch (err: unknown) {
        console.error(`[ZenOfflineQueue] Processing failed for item ${item.id}:`, err);
        const cb = this.callbacks.get(item.id);
        if (cb?.onError) {
          try {
            cb.onError(err);
          } catch (callbackErr) {
            console.error('[ZenOfflineQueue] Error in onError callback:', callbackErr);
          }
        }
        // Don't retry other items immediately if there's a connectivity issue
        break;
      }
    }
  }
}

export class ZenWorker {
  static async subscribePush(vapidPublicKey: string): Promise<PushSubscription | null> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      throw new Error('Service Worker or environment is not supported.');
    }

    const registration = await navigator.serviceWorker.ready;
    if (!registration) {
      throw new Error('No active Service Worker found.');
    }

    // Check if PushManager is available
    if (!registration.pushManager) {
      throw new Error('Push Notifications are not supported by the browser.');
    }

    try {
      // Ask for local notification permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        throw new Error('Notification permission denied by user.');
      }

      // Subscribe to Push
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(vapidPublicKey) as unknown as BufferSource
      });

      return subscription;
    } catch (err) {
      console.error('[ZenWorker] Push Subscription failed:', err);
      throw err;
    }
  }

  static async registerSync(tag: string): Promise<void> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      throw new Error('Background Sync is not supported/accessible in this environment.');
    }

    const registration = await navigator.serviceWorker.ready;
    const registrationWithSync = registration as unknown as { sync?: { register: (t: string) => Promise<void> } };
    if (registrationWithSync.sync) {
      try {
        await registrationWithSync.sync.register(tag);
        console.log(`[ZenWorker] Background Sync registered for tag: ${tag}`);
      } catch (err) {
        console.error('[ZenWorker] Background sync registration failed:', err);
        throw err;
      }
    } else {
      console.warn('[ZenWorker] Background Sync is not supported by the browser.');
    }
  }

  static async registerPeriodicSync(tag: string, options: { minInterval: number }): Promise<void> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      throw new Error('Periodic Background Sync is not supported/accessible in this environment.');
    }

    const registration = await navigator.serviceWorker.ready;
    const registrationWithPeriodic = registration as unknown as { periodicSync?: { register: (t: string, o: unknown) => Promise<void> } };
    if (registrationWithPeriodic.periodicSync) {
      try {
        await registrationWithPeriodic.periodicSync.register(tag, options);
        console.log(`[ZenWorker] Periodic Sync registered for tag: ${tag} (${options.minInterval}ms)`);
      } catch (err) {
        console.error('[ZenWorker] Periodic sync registration failed:', err);
        throw err;
      }
    } else {
      console.warn('[ZenWorker] Periodic Background Sync is not supported by the browser.');
    }
  }

  private static urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
}

export * from './extras';
