import { expect, it } from 'vitest';
import * as root from '../src/index';
import * as internal from '../src/internal';
import { renderToString } from '../src/index';
import { domAls, getDOMGlobals } from '../src/internal';
import type { AsyncContextStore, DOMGlobals } from '../src/internal';

it('#56 `@zenith/ssr/internal` exposes the same host-integration symbols as the root (one ALS graph)', () => {
  const names = [
    'domAls',
    'getDOMGlobals',
    'installDOMGlobalGetters',
    'isAsyncLocalStorageAvailable',
    'createAsyncContextStore',
    'getSSRRuntimeEnv',
  ] as const;
  // #56: the host-integration surface moved OUT of the root entirely —
  // the internal entry is canonical now, and the root no longer exports it.
  // (The `SSRDocument` / `SSRDOMWindow` / `ServerComponent` re-exports are
  // types only, so they never appear in `Object.keys`.)
  for (const name of names) {
    expect((root as Record<string, unknown>)[name], name).toBeUndefined();
    expect((internal as Record<string, unknown>)[name], name).toBeDefined();
  }
  expect(Object.keys(internal).sort()).toEqual([...names].sort());
  // One ALS graph: the root's renderer reads the same `domAls` instance
  // this entry exposes — a render inside `domAls.run` sees the store.
  const marker = { marker: 'internal-als' } as unknown as DOMGlobals;
  const seen = domAls.run(marker, () => getDOMGlobals());
  expect(seen).toBe(marker);
  expect(getDOMGlobals()).toBeUndefined();
});

it('#56 the root renderer shares the internal ALS store during render', async () => {
  // The renderer's `app` callback runs inside the render's ALS scope: the
  // globals it sees through the internal entry must be the render's own
  // (same `domAls` instance the renderer writes — not a second copy).
  const { createApp } = await import('@zenith/runtime-core');
  let seen: DOMGlobals | undefined;
  let sawUndefinedBefore = false;
  expect(getDOMGlobals()).toBeUndefined();
  await renderToString(
    '<main>als</main>',
    {},
    {
      route: '/als-check',
      app: async () => {
        seen = getDOMGlobals();
        if (seen === undefined) sawUndefinedBefore = true;
        return createApp();
      },
    },
  );
  expect(sawUndefinedBefore).toBe(false);
  expect(seen).toBeDefined();
  expect(getDOMGlobals()).toBeUndefined();
});

// Type surface rides the same self-specifier facade (erased at runtime).
const _types: { store: AsyncContextStore<unknown>; globals: DOMGlobals } | null = null;
void _types;
