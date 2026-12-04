import { defineConfig } from 'vite';
import { zenithPlugin } from '@zenith/vite-plugin';
import { VitePWA } from 'vite-plugin-pwa';
// compile is off: this app boots the runtime itself (Zen.start with its own
// state in src/main.ts). The HTML compiler renders a second copy of <body>
// bound to window.__ZENITH_CONTEXT__, which duplicates #app and cannot see
// that state (ZEN-905). Enable it only for pages without a Zen.start entry.
export default defineConfig({
  plugins: [
    zenithPlugin({ compile: { enabled: false } }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'public',
      filename: 'sw.js',
      injectRegister: false,
      manifest: false,
      injectManifest: { injectionPoint: undefined },
    }),
  ],
  server: { host: '0.0.0.0', port: 3000 },
  build: { target: 'es2022' },
});
