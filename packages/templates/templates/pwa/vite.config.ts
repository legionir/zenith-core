import { defineConfig } from 'vite';
import { zenithPlugin } from '@zenith/vite-plugin';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  plugins: [
    zenithPlugin(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'public',
      filename: 'sw.js',
      injectRegister: false,
      manifest: false,
      // #33: keep the injection point default (`self.__WB_MANIFEST`) so the
      // worker can precache the built, hashed assets. Disabling it left the
      // cached app shell without a script to boot from, so an offline reload
      // rendered an empty counter (templates-matrix e2e).
      injectManifest: { injectionPoint: 'self.__WB_MANIFEST' },
    }),
  ],
  server: { host: '0.0.0.0', port: 3000 },
  build: { target: 'es2022' },
});
