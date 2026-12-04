import { defineConfig, type ViteDevServer } from 'vite';
import { resolve } from 'path';
import type { IncomingMessage, ServerResponse } from 'http';

const pkgs = [
  'actions', 'auth', 'cache', 'components', 'data', 'devtools',
  'error-boundary', 'errors', 'events', 'expressions', 'http', 'jalali',
  'logger', 'mock', 'notifications', 'permission', 'resource', 'router',
  'runtime', 'scheduler', 'security', 'shared', 'state', 'storage', 'store',
  'suspense', 'transition', 'a11y', 'analytics', 'compiler', 'crud',
  'dependency-graph', 'i18n', 'stateful', 'templates', 'virtual-list',
  'runtime-core', 'head', 'codemod', 'charts', 'auth-oauth', 'adapter-edge',
  'adapter-node'
];

const aliases: Record<string, string> = {};

for (const pkg of pkgs) {
  const srcPath = resolve(__dirname, `packages/${pkg}/src/index.ts`);
  aliases[`@zenith/${pkg}`] = srcPath;
  aliases[`/packages/${pkg}/dist/index.js`] = srcPath;
  aliases[`/packages/${pkg}/dist/legacy.js`] = srcPath;
  aliases[`/packages/${pkg}/dist/internal.js`] = srcPath;
  aliases[`/packages/${pkg}/dist/attr.js`] = srcPath;
}

aliases['@zenith/auth/internal'] = resolve(__dirname, 'packages/auth/src/internal.ts');
aliases['@zenith/devtools-core'] = resolve(__dirname, 'packages/devtools/src/index.ts');
aliases['@zenith/devtools-core/internal'] = resolve(__dirname, 'packages/devtools/src/index.ts');
aliases['@zenith/errors/internal'] = resolve(__dirname, 'packages/errors/src/index.ts');
aliases['@zenith/expressions/internal'] = resolve(__dirname, 'packages/expressions/src/index.ts');
aliases['@zenith/realtime/legacy'] = resolve(__dirname, 'packages/analytics/src/legacy.ts');
aliases['@zenith/schema/attr'] = resolve(__dirname, 'packages/schema/src/attr.ts');
aliases['@zenith/shared/internal'] = resolve(__dirname, 'packages/shared/src/index.ts');
aliases['@zenith/state/internal'] = resolve(__dirname, 'packages/state/src/index.ts');
aliases['@zenith/ui/date-picker'] = resolve(__dirname, 'packages/components/src/index.ts');
aliases['@zenith/ui/portal'] = resolve(__dirname, 'packages/components/src/index.ts');
aliases['@zenith/ui/position'] = resolve(__dirname, 'packages/components/src/index.ts');

function zenithDemoApiPlugin() {
  const products = JSON.stringify([
    { id: 1, title: 'کتاب TypeScript', price: 250000 },
    { id: 2, title: 'دوره آنلاین React', price: 1500000 },
    { id: 3, title: 'ماوس گیمینگ', price: 850000 },
    { id: 4, title: 'کیبورد مکانیکی', price: 1200000 },
  ]);
  return {
    name: 'zenith-demo-api',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (req.url === '/api/products' && req.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(products);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [zenithDemoApiPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
  resolve: {
    alias: aliases,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        dashboard: resolve(__dirname, 'dashboard/index.html'),
        demos: resolve(__dirname, 'demos/index.html'),
        authDemo: resolve(__dirname, 'demos/auth/index.html'),
        componentsDemo: resolve(__dirname, 'demos/components/index.html'),
        errorBoundaryDemo: resolve(__dirname, 'demos/error-boundary/index.html'),
        eventsDemo: resolve(__dirname, 'demos/events/index.html'),
        expressionsDemo: resolve(__dirname, 'demos/expressions/index.html'),
        formDemo: resolve(__dirname, 'demos/form/index.html'),
        formV2Demo: resolve(__dirname, 'demos/form-v2/index.html'),
        i18nDemo: resolve(__dirname, 'demos/i18n/index.html'),
        integrationDemo: resolve(__dirname, 'demos/integration/index.html'),
        permissionDemo: resolve(__dirname, 'demos/permission/index.html'),
        resourceDemo: resolve(__dirname, 'demos/resource/index.html'),
        routerDemo: resolve(__dirname, 'demos/router/index.html'),
        runtimeDemo: resolve(__dirname, 'demos/runtime/index.html'),
        schedulerDemo: resolve(__dirname, 'demos/scheduler/index.html'),
        securityDemo: resolve(__dirname, 'demos/security/index.html'),
        stateDemo: resolve(__dirname, 'demos/state/index.html'),
        storeDemo: resolve(__dirname, 'demos/store/index.html'),
        suspenseDemo: resolve(__dirname, 'demos/suspense/index.html'),
        transitionDemo: resolve(__dirname, 'demos/transition/index.html'),
        virtualListDemo: resolve(__dirname, 'demos/virtual-list/index.html'),
        ecommerceDemo: resolve(__dirname, 'ecommerce-demo/index.html'),
      },
    },
  },
});
