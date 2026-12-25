import {bootstrapApplication} from '@angular/platform-browser';
import {App} from './app/app';
import {appConfig} from './app/app.config';
import {registerComponents as registerZenithComponents} from '@zenith/components';

registerZenithComponents();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
