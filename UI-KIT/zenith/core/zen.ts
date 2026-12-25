import { zenEventBus } from './zen-event-bus';
import { ThemeRegistry } from './theme-registry';
import { zenCore, ZenThemeMode } from './zen-core';

export interface ZenithConfig {
  theme?: ZenThemeMode | string;
  rtl?: boolean;
  locale?: string;
  debug?: boolean;
}

export class Zen {
  private static configData: ZenithConfig = {};

  static async init(config: ZenithConfig = {}): Promise<void> {
    this.configData = { ...config };

    const corePatch: Partial<{ theme: string; rtl: boolean; locale: string; debug: boolean }> = {};
    if (config.rtl !== undefined) corePatch.rtl = config.rtl;
    if (config.locale !== undefined) corePatch.locale = config.locale;
    if (config.debug !== undefined) corePatch.debug = config.debug;
    if (config.theme !== undefined) corePatch.theme = config.theme;

    zenCore.setConfig(corePatch);

    if (typeof document !== 'undefined' && config.theme) {
      const isRegistered = ThemeRegistry.get(config.theme);
      if (isRegistered) {
        ThemeRegistry.apply(config.theme);
      }
    }

    if (config.debug) {
      console.log('[Zenith] Core initialized with config:', config);
    }
  }

  static config(update: Partial<ZenithConfig>): void {
    this.configData = { ...this.configData, ...update };
    zenCore.setConfig({
      ...(update.theme !== undefined ? { theme: update.theme } : {}),
      ...(update.rtl !== undefined ? { rtl: update.rtl } : {}),
      ...(update.locale !== undefined ? { locale: update.locale } : {}),
      ...(update.debug !== undefined ? { debug: update.debug } : {}),
    });

    if (typeof document !== 'undefined' && update.theme) {
      const isRegistered = ThemeRegistry.get(update.theme);
      if (isRegistered) {
        ThemeRegistry.apply(update.theme);
      }
    }

    zenEventBus.emit('config-changed', this.configData);
  }

  static getConfig(): Readonly<ZenithConfig> {
    return this.configData;
  }

  static getTheme(): 'light' | 'dark' {
    return zenCore.resolveTheme();
  }

  static setTheme(theme: ZenThemeMode | string): void {
    this.config({ theme });
  }

  static on<T = unknown>(event: string, handler: (payload: T) => void): () => void {
    return zenEventBus.on(event, handler);
  }

  static off<T = unknown>(event: string, handler: (payload: T) => void): void {
    zenEventBus.off(event, handler);
  }

  static emit<T = void>(event: string, payload?: T): void {
    zenEventBus.emit(event, payload);
  }
}
