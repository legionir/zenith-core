export type ZenThemeMode = 'light' | 'dark' | 'system' | 'auto';

export interface ZenConfig {
  theme: ZenThemeMode | string;
  rtl: boolean;
  locale?: string;
  debug?: boolean;
}

/**
 * ZenCore - The foundation of Zenith UI.
 * Single theme and direction authority independent of any framework.
 */
export class ZenCore {
  private static instance: ZenCore;
  private registry = new Set<string>();
  private config: ZenConfig = {
    theme: 'dark',
    rtl: true,
    locale: 'fa',
    debug: false,
  };
  private themeListeners = new Set<(resolved: 'light' | 'dark', raw: string) => void>();

  private constructor() { /* singleton */ }

  static getInstance(): ZenCore {
    if (!ZenCore.instance) {
      ZenCore.instance = new ZenCore();
    }
    return ZenCore.instance;
  }

  /**
   * Set partial configuration and apply changes to the document root.
   */
  setConfig(config: Partial<ZenConfig>): void {
    this.config = { ...this.config, ...config };
    this.applyConfig();
  }

  /**
   * Get the current global configuration.
   */
  getConfig(): Readonly<ZenConfig> {
    return this.config;
  }

  /**
   * Resolve the effective light/dark mode taking system preference into account.
   */
  resolveTheme(theme: string = this.config.theme): 'light' | 'dark' {
    if (theme === 'light' || theme === 'dark') return theme;
    if (theme === 'system' || theme === 'auto') {
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
    }
    return 'dark';
  }

  /**
   * Subscribe to resolved theme changes.
   */
  onThemeChange(listener: (resolved: 'light' | 'dark', raw: string) => void): () => void {
    this.themeListeners.add(listener);
    return () => this.themeListeners.delete(listener);
  }

  /**
   * Register a Custom Element uniquely, avoiding DuplicateElementError and SSR failures.
   */
  registerElement(tag: string, constructor: CustomElementConstructor): void {
    if (typeof customElements === 'undefined') return;
    if (!this.registry.has(tag) && !customElements.get(tag)) {
      customElements.define(tag, constructor);
      this.registry.add(tag);
    }
  }

  /**
   * Applies the current configuration (direction, locale, theme class + data-theme) to <html>.
   */
  private applyConfig(): void {
    if (typeof document === 'undefined') return;

    const html = document.documentElement;
    html.setAttribute('dir', this.config.rtl ? 'rtl' : 'ltr');
    if (this.config.locale) {
      html.setAttribute('lang', this.config.locale);
    }

    const resolved = this.resolveTheme(this.config.theme);
    html.setAttribute('data-theme', resolved);
    html.classList.toggle('dark', resolved === 'dark');
    html.classList.toggle('light', resolved === 'light');

    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('zen-theme', resolved);
      }
    } catch {
      // Storage may be blocked in sandboxed iframes
    }

    this.themeListeners.forEach((listener) => listener(resolved, this.config.theme));
  }

  /**
   * Initializes the core system.
   */
  initialize(): void {
    this.applyConfig();
  }
}

export const zenCore = ZenCore.getInstance();
