import { ThemeRegistry } from '../core/theme-registry';

export interface ZenThemeProviderConfig {
  primary?: string;
  secondary?: string;
  components?: Record<string, Record<string, string | Record<string, string>>>;
}

/**
 * ZenThemeProvider - Component-level CSS variable theme override layer
 * synced on top of ThemeRegistry and root Light/Dark mode.
 */
export class ZenThemeProvider {
  private static current: ZenThemeProviderConfig = {};
  private static appliedKeys = new Set<string>();

  static set(config: ZenThemeProviderConfig): void {
    this.current = { ...config };
    if (typeof document === 'undefined') return;

    const root = document.documentElement.style;
    this.clear();

    if (config.primary) {
      root.setProperty('--zen-primary-500', config.primary);
      this.appliedKeys.add('--zen-primary-500');
    }
    if (config.secondary) {
      root.setProperty('--zen-secondary-500', config.secondary);
      this.appliedKeys.add('--zen-secondary-500');
    }

    if (config.components) {
      this.flatten(config.components, '--zen-comp', (key, val) => {
        root.setProperty(key, val);
        this.appliedKeys.add(key);
      });
    }

    ThemeRegistry.register('__zen-provider', {
      colors: {
        ...(config.primary ? { primary: { 500: config.primary } } : {}),
      },
    });
  }

  static get(): Readonly<ZenThemeProviderConfig> {
    return this.current;
  }

  static clear(): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement.style;
    this.appliedKeys.forEach((k) => root.removeProperty(k));
    this.appliedKeys.clear();
  }

  private static flatten(
    obj: Record<string, unknown>,
    prefix: string,
    emit: (key: string, val: string) => void
  ): void {
    Object.entries(obj).forEach(([k, v]) => {
      const kebab = k.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
      const nextKey = `${prefix}-${kebab}`;
      if (typeof v === 'string') {
        emit(nextKey, v);
      } else if (v && typeof v === 'object') {
        this.flatten(v as Record<string, unknown>, nextKey, emit);
      }
    });
  }
}
