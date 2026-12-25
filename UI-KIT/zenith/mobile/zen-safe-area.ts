export interface ZenSafeAreaInsets {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

/**
 * ZenSafeArea - Reads dynamic device notch/status-bar/home-indicator safe areas
 * from CSS env() and mirrors them to root CSS custom properties.
 */
export class ZenSafeArea {
  private static initialized = false;
  private static timer: ReturnType<typeof setTimeout> | null = null;

  private static readonly onOrientationChange = (): void => {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.injectSafeAreaVariables();
      this.timer = null;
    }, 300);
  };

  static init(): ZenSafeAreaInsets {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return { top: '0px', right: '0px', bottom: '0px', left: '0px' };
    }

    const insets = this.injectSafeAreaVariables();
    if (!this.initialized) {
      this.initialized = true;
      window.addEventListener('orientationchange', this.onOrientationChange);
    }
    return insets;
  }

  static destroy(): void {
    if (!this.initialized || typeof window === 'undefined') return;
    this.initialized = false;
    window.removeEventListener('orientationchange', this.onOrientationChange);
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  static injectSafeAreaVariables(): ZenSafeAreaInsets {
    if (typeof document === 'undefined' || !document.body) {
      return { top: '0px', right: '0px', bottom: '0px', left: '0px' };
    }

    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = `
      position: fixed;
      pointer-events: none;
      opacity: 0;
      visibility: hidden;
      padding:
        env(safe-area-inset-top, 0px)
        env(safe-area-inset-right, 0px)
        env(safe-area-inset-bottom, 0px)
        env(safe-area-inset-left, 0px);
    `;

    document.body.appendChild(probe);
    const computed = window.getComputedStyle(probe);
    const insets: ZenSafeAreaInsets = {
      top: computed.paddingTop || '0px',
      right: computed.paddingRight || '0px',
      bottom: computed.paddingBottom || '0px',
      left: computed.paddingLeft || '0px',
    };
    probe.remove();

    const style = document.documentElement.style;
    style.setProperty('--zen-safe-top', insets.top);
    style.setProperty('--zen-safe-right', insets.right);
    style.setProperty('--zen-safe-bottom', insets.bottom);
    style.setProperty('--zen-safe-left', insets.left);

    return insets;
  }

  static getInsets(): { top: number; right: number; bottom: number; left: number } {
    const raw = this.injectSafeAreaVariables();
    return {
      top: parseFloat(raw.top) || 0,
      right: parseFloat(raw.right) || 0,
      bottom: parseFloat(raw.bottom) || 0,
      left: parseFloat(raw.left) || 0,
    };
  }
}
