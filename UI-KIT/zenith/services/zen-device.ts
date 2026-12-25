export interface ShakeOptions {
  threshold?: number;
  onShake: () => void;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<{
    level: number;
    charging: boolean;
    addEventListener: (type: string, listener: () => void) => void;
    removeEventListener: (type: string, listener: () => void) => void;
  }>;
  connection?: {
    effectiveType?: string;
    type?: string;
    downlink?: number;
  };
  mozConnection?: {
    effectiveType?: string;
    type?: string;
    downlink?: number;
  };
  webkitConnection?: {
    effectiveType?: string;
    type?: string;
    downlink?: number;
  };
  standalone?: boolean;
}

interface WakeLockSentinel {
  release: () => Promise<void>;
}

interface WakelockNavigator {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinel>;
  };
}

interface DeviceMotionEventPermission {
  requestPermission?: () => Promise<'granted' | 'denied' | 'default'>;
}

export class ZenDevice {
  private static activeWakeLock: WakeLockSentinel | null = null;
  private devicemotionListener: ((event: DeviceMotionEvent) => void) | null = null;
  private lastX: number | null = null;
  private lastY: number | null = null;
  private lastZ: number | null = null;
  private lastUpdate = 0;

  static get isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  static get orientation(): 'portrait' | 'landscape' {
    if (typeof window === 'undefined') return 'portrait';
    return window.innerHeight >= window.innerWidth ? 'portrait' : 'landscape';
  }

  static get isIOS(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    const isIOSPlatform = /iPad|iPhone|iPod/.test(ua);
    const isMacWithTouch = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return isIOSPlatform || isMacWithTouch;
  }

  static get isAndroid(): boolean {
    if (typeof navigator === 'undefined') return false;
    return /Android/i.test(navigator.userAgent);
  }

  static get isPWA(): boolean {
    if (typeof window === 'undefined') return false;
    const nav = navigator as NavigatorWithBattery;
    return window.matchMedia('(display-mode: standalone)').matches || 
           nav.standalone === true || 
           document.referrer.includes('android-app://');
  }

  static async getLocation(options: { accuracy?: 'low' | 'high' } = {}): Promise<{ latitude: number; longitude: number }> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      throw new Error('Geolocation is not supported by this browser/platform.');
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          reject(new Error(`Geolocation failed: ${error.message}`));
        },
        {
          enableHighAccuracy: options.accuracy === 'high',
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  }

  static async getBattery(): Promise<{ level: number; charging: boolean } | null> {
    if (typeof navigator !== 'undefined') {
      const nav = navigator as NavigatorWithBattery;
      if (typeof nav.getBattery === 'function') {
        try {
          const battery = await nav.getBattery();
          return {
            level: battery.level,
            charging: battery.charging
          };
        } catch {
          return null;
        }
      }
    }
    return null;
  }

  static getNetworkInfo(): { type: string; downlink: number | null } | null {
    if (typeof navigator !== 'undefined') {
      const nav = navigator as NavigatorWithBattery;
      const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
      if (conn) {
        return {
          type: conn.effectiveType || conn.type || 'unknown',
          downlink: typeof conn.downlink === 'number' ? conn.downlink : null
        };
      }
    }
    return null;
  }

  static async requestWakeLock(): Promise<void> {
    if (typeof navigator !== 'undefined') {
      const nav = navigator as unknown as WakelockNavigator;
      if (nav.wakeLock && typeof nav.wakeLock.request === 'function') {
        try {
          this.activeWakeLock = await nav.wakeLock.request('screen');
        } catch (err: unknown) {
          console.warn('Wake Lock request failed:', err);
        }
      } else {
        console.warn('Wake Lock is not supported on this browser.');
      }
    }
  }

  static async releaseWakeLock(): Promise<void> {
    if (this.activeWakeLock) {
      try {
        await this.activeWakeLock.release();
        this.activeWakeLock = null;
      } catch (err: unknown) {
        console.warn('Wake Lock release failed:', err);
      }
    }
  }

  /**
   * Starts device shake detection. Works on physical devices with accelerometer,
   * handles iOS motion permission request gracefully.
   */
  async startShakeDetection(options: ShakeOptions): Promise<void> {
    if (typeof window === 'undefined') return;

    const threshold = options.threshold || 25;
    const onShake = options.onShake;

    // Handle iOS 13+ motion API permissions
    if (typeof DeviceMotionEvent !== 'undefined') {
      const dMotion = DeviceMotionEvent as unknown as DeviceMotionEventPermission;
      if (typeof dMotion.requestPermission === 'function') {
        try {
          const permission = await dMotion.requestPermission();
          if (permission !== 'granted') {
            console.warn('[ZenDevice] DeviceMotion permission denied by user.');
            return;
          }
        } catch (err) {
          console.error('[ZenDevice] Motion permission error:', err);
          return;
        }
      }
    }

    this.stopShakeDetection();

    this.devicemotionListener = (event: DeviceMotionEvent) => {
      const acceleration = event.accelerationIncludingGravity;
      if (!acceleration) return;

      const curTime = Date.now();
      if ((curTime - this.lastUpdate) > 100) {
        const diffTime = curTime - this.lastUpdate;
        this.lastUpdate = curTime;

        const x = acceleration.x || 0;
        const y = acceleration.y || 0;
        const z = acceleration.z || 0;

        if (this.lastX !== null && this.lastY !== null && this.lastZ !== null) {
          const speed = Math.abs(x + y + z - this.lastX - this.lastY - this.lastZ) / diffTime * 10000;
          if (speed > threshold) {
            onShake();
          }
        }

        this.lastX = x;
        this.lastY = y;
        this.lastZ = z;
      }
    };

    window.addEventListener('devicemotion', this.devicemotionListener);
  }

  stopShakeDetection(): void {
    if (typeof window !== 'undefined' && this.devicemotionListener) {
      window.removeEventListener('devicemotion', this.devicemotionListener);
      this.devicemotionListener = null;
    }
    this.lastX = null;
    this.lastY = null;
    this.lastZ = null;
  }
}
