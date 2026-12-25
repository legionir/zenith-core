import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { Zen, ZenithConfig } from '../core/zen';
import { registerComponents } from '../components';
import { initRipple } from '../directives/ripple';
import { ZenKeyboard } from '../mobile/zen-keyboard';
import { ZenSafeArea } from '../mobile/zen-safe-area';
import { ZenBackHandler } from '../mobile/zen-back-handler';
import { ZenPWA } from '../pwa';
import { ZenDevPanel } from '../dev';

export interface ZenithProviderConfig extends ZenithConfig {
  readonly keyboard?: boolean;
  readonly safeArea?: boolean;
  readonly backHandler?: boolean;
  readonly ripple?: boolean;
  readonly pwaServiceWorkerUrl?: string;
  readonly devPanel?: boolean;
}

export const ZENITH_CONFIG = new InjectionToken<ZenithProviderConfig>('ZENITH_CONFIG');

/**
 * Modern Angular 21 provider using `provideAppInitializer` (replaces deprecated `APP_INITIALIZER`).
 */
export function provideZenith(config: ZenithProviderConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ZENITH_CONFIG, useValue: config },
    provideAppInitializer(async () => {
      registerComponents();

      if (config.ripple !== false) {
        initRipple();
      }

      if (typeof window !== 'undefined') {
        if (config.safeArea !== false) {
          ZenSafeArea.init();
        }
        if (config.keyboard !== false) {
          ZenKeyboard.init();
        }
        if (config.backHandler !== false) {
          ZenBackHandler.init();
        }
        if (config.pwaServiceWorkerUrl) {
          void ZenPWA.init(config.pwaServiceWorkerUrl);
        }
        if (config.devPanel) {
          ZenDevPanel.init();
        }
      }

      await Zen.init(config);
    }),
  ]);
}
