import { defineConfig } from 'vite';
import { zenithPlugin } from '@zenith/vite-plugin';

// compile is off: this app boots the runtime itself (Zen.start with its own
// state in src/main.ts). The HTML compiler renders a second copy of <body>
// bound to window.__ZENITH_CONTEXT__, which duplicates #app and cannot see
// that state (ZEN-905). Enable it only for pages without a Zen.start entry.
export default defineConfig({
  plugins: [zenithPlugin({ compile: { enabled: false } })],
  server: {
    port: 3000,
  },
});
