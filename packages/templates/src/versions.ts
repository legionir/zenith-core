/**
 * Pinned dependency versions for generated projects (#158).
 *
 * This table is a verbatim copy of the version authority in
 * `packages/cli/src/templates/versions.ts`. It is duplicated (not imported)
 * because the CLI resolves build-time versions through the
 * `__ZENITH_PACKAGE_VERSIONS__` esbuild define, which does not exist for
 * consumers of this published package. The CLI table remains the authority
 * that is refreshed at release time; #109 unifies the two.
 */

/** @public */
export const TEMPLATE_PACKAGE_VERSIONS: Readonly<Record<string, string>> = {
  '@zenith/actions': '2.0.0-rc.1',
  '@zenith/auth-oauth': '2.0.0-rc.1',
  '@zenith/auth': '2.0.0-rc.1',
  '@zenith/cache': '2.0.0-rc.1',
  '@zenith/charts': '2.0.0-rc.1',
  '@zenith/cli': '2.0.0-rc.1',
  '@zenith/compiler': '2.0.0-rc.1',
  '@zenith/components': '2.0.0-rc.1',
  '@zenith/crud': '2.0.0-rc.1',
  '@zenith/data-table': '2.0.0-rc.1',
  '@zenith/data': '2.0.0-rc.1',
  '@zenith/dependency-graph': '2.0.0-rc.1',
  '@zenith/devtools-core': '2.0.0-rc.1',
  '@zenith/a11y': '2.0.0-rc.1',
  '@zenith/head': '2.0.0-rc.1',
  '@zenith/devtools': '2.0.0-rc.1',
  '@zenith/error-boundary': '2.0.0-rc.1',
  '@zenith/errors': '2.0.0-rc.1',
  '@zenith/events': '2.0.0-rc.1',
  '@zenith/expressions': '2.0.0-rc.1',
  '@zenith/feature-flags': '2.0.0-rc.1',
  '@zenith/form': '2.0.0-rc.1',
  '@zenith/http': '2.0.0-rc.1',
  '@zenith/i18n': '2.0.0-rc.1',
  '@zenith/icons': '2.0.0-rc.1',
  '@zenith/jalali': '2.0.0-rc.1',
  '@zenith/language-server': '2.0.0-rc.1',
  '@zenith/logger': '2.0.0-rc.1',
  '@zenith/notifications': '2.0.0-rc.1',
  '@zenith/permission': '2.0.0-rc.1',
  '@zenith/resource': '2.0.0-rc.1',
  '@zenith/router': '2.0.0-rc.1',
  '@zenith/runtime-core': '2.0.0-rc.1',
  '@zenith/runtime': '2.0.0-rc.1',
  '@zenith/scheduler': '2.0.0-rc.1',
  '@zenith/schema': '2.0.0-rc.1',
  '@zenith/security': '2.0.0-rc.1',
  '@zenith/service-worker': '2.0.0-rc.1',
  '@zenith/shared': '2.0.0-rc.1',
  '@zenith/ssr': '2.0.0-rc.1',
  '@zenith/state': '2.0.0-rc.1',
  '@zenith/stateful': '2.0.0-rc.1',
  '@zenith/storage': '2.0.0-rc.1',
  '@zenith/store': '2.0.0-rc.1',
  '@zenith/suspense': '2.0.0-rc.1',
  '@zenith/testing': '2.0.0-rc.1',
  '@zenith/theme': '2.0.0-rc.1',
  '@zenith/transition': '2.0.0-rc.1',
  '@zenith/virtual-list': '2.0.0-rc.1',
  '@zenith/vite-plugin': '2.0.0-rc.1',
  '@zenith/adapter-edge': '2.0.0-rc.1',
  zenith: '2.0.0-rc.1',
  '@zenith/adapter-node': '2.0.0-rc.1',
  '@zenith/analytics': '2.0.0-rc.1',
  '@zenith/eslint-plugin': '2.0.0-rc.1',
  '@zenith/mock': '2.0.0-rc.1',
  '@zenith/realtime': '2.0.0-rc.1',
  '@zenith/testing-e2e': '2.0.0-rc.1',
  '@zenith/ui': '2.0.0-rc.1',
};

/**
 * Resolve a caret range for a Zenith package used by generated projects.
 *
 * @public
 */
export function dependencyVersion(name: string): string {
  const version = TEMPLATE_PACKAGE_VERSIONS[name];
  if (!version) throw new RangeError(`Unknown Zenith package: ${name}`);
  return `^${version}`;
}
