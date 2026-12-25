import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {provideRouter} from '@angular/router';

import {routes} from './app.routes';
import {provideZenith} from '@zenith/angular/provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(), 
    provideRouter(routes),
    provideZenith({
      rtl: true,
      locale: 'fa',
      theme: 'dark',
      keyboard: true,
      safeArea: true,
      backHandler: true,
    })
  ],
};
