import { zenEventBus } from '../core/zen-event-bus';

export interface ZenKeyboardState {
  open: boolean;
  height: number;
  viewportHeight: number;
}

/**
 * ZenKeyboard - Virtual keyboard manager powered by the Visual Viewport API
 * with iOS Safari focusin/focusout fallback.
 * Maintains live --zen-keyboard-height, --zen-viewport-height, and [keyboard-open] on :root.
 */
export class ZenKeyboard {
  private static instance: ZenKeyboard;
  private keyboardHeight = 0;
  private isOpen = false;
  private savedScrollY = 0;
  private initialized = false;
  private thresholdPx = 100;

  static getInstance(): ZenKeyboard {
    if (!ZenKeyboard.instance) {
      ZenKeyboard.instance = new ZenKeyboard();
    }
    return ZenKeyboard.instance;
  }

  static init(options?: { thresholdPx?: number }): void {
    ZenKeyboard.getInstance().init(options);
  }

  static destroy(): void {
    ZenKeyboard.getInstance().destroy();
  }

  static getState(): ZenKeyboardState {
    const inst = ZenKeyboard.getInstance();
    return {
      open: inst.isOpen,
      height: inst.keyboardHeight,
      viewportHeight: typeof window !== 'undefined' ? (window.visualViewport?.height ?? window.innerHeight) : 0,
    };
  }

  init(options?: { thresholdPx?: number }): void {
    if (typeof window === 'undefined' || typeof document === 'undefined' || this.initialized) {
      return;
    }
    if (options?.thresholdPx !== undefined) {
      this.thresholdPx = options.thresholdPx;
    }
    this.initialized = true;

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', this.onViewportResize);
      vv.addEventListener('scroll', this.onViewportResize);
      this.onViewportResize();
    }

    document.addEventListener('focusin', this.onFocusIn);
    document.addEventListener('focusout', this.onFocusOut);
  }

  destroy(): void {
    if (!this.initialized || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    this.initialized = false;

    const vv = window.visualViewport;
    if (vv) {
      vv.removeEventListener('resize', this.onViewportResize);
      vv.removeEventListener('scroll', this.onViewportResize);
    }

    document.removeEventListener('focusin', this.onFocusIn);
    document.removeEventListener('focusout', this.onFocusOut);

    document.documentElement.style.setProperty('--zen-keyboard-height', '0px');
    document.documentElement.removeAttribute('keyboard-open');
    this.isOpen = false;
    this.keyboardHeight = 0;
  }

  private readonly onViewportResize = (): void => {
    const vv = window.visualViewport;
    if (!vv) return;

    const windowHeight = window.innerHeight;
    const viewportHeight = vv.height;

    this.keyboardHeight = Math.max(0, Math.round(windowHeight - viewportHeight - vv.offsetTop));
    this.isOpen = this.keyboardHeight > this.thresholdPx;

    const root = document.documentElement;
    root.style.setProperty('--zen-keyboard-height', `${this.keyboardHeight}px`);
    root.style.setProperty('--zen-viewport-height', `${Math.round(viewportHeight)}px`);
    root.toggleAttribute('keyboard-open', this.isOpen);

    zenEventBus.emit<ZenKeyboardState>('zen:keyboard', {
      open: this.isOpen,
      height: this.keyboardHeight,
      viewportHeight: Math.round(viewportHeight),
    });

    if (this.isOpen) {
      this.scrollActiveFieldIntoView(viewportHeight);
    }
  };

  private scrollActiveFieldIntoView(viewportHeight: number): void {
    const active = document.activeElement as HTMLElement | null;
    if (!active || !this.isInputField(active)) return;

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        const rect = active.getBoundingClientRect();
        if (rect.bottom > viewportHeight - 16) {
          const scrollBy = rect.bottom - viewportHeight + 24;
          window.scrollBy({ top: scrollBy, behavior: 'smooth' });
        }
      });
    }
  }

  private readonly onFocusIn = (e: FocusEvent): void => {
    const target = e.target as HTMLElement | null;
    if (!target || !this.isInputField(target)) return;

    if (this.isIOS()) {
      this.savedScrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    }
  };

  private readonly onFocusOut = (): void => {
    if (this.isIOS()) {
      document.body.style.position = '';
      document.body.style.width = '';
      window.scrollTo(0, this.savedScrollY);
    }
  };

  private isInputField(el: HTMLElement): boolean {
    const tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  private isIOS(): boolean {
    if (typeof navigator === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }
}
