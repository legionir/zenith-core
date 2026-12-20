import { describe, expect, it, vi } from 'vitest';
import { runGlobalResets } from '@zenith/errors';
import { Zen, getPlugin, hasPlugin, listPlugins } from '../src';

// #118: الگوی مشترک رجیستری‌ها — getX/hasX/listX با کلید `plugin.name`،
// به‌علاوهٔ پاک‌شدن با ریست سراسری (همان مسیری که `resetForTesting()` می‌رود).
describe('#118 plugin registry API', () => {
  it('exposes installed plugins through getPlugin/hasPlugin/listPlugins', () => {
    const plugin = { name: 'reg-api-fixture', install: vi.fn() };
    Zen.use(plugin);

    expect(hasPlugin('reg-api-fixture')).toBe(true);
    expect(getPlugin('reg-api-fixture')).toBe(plugin);
    expect(listPlugins()).toContain('reg-api-fixture');
    expect(Zen.plugins()).toContain('reg-api-fixture');
  });

  it('returns undefined/false for an unknown plugin name', () => {
    expect(getPlugin('no-such-plugin')).toBeUndefined();
    expect(hasPlugin('no-such-plugin')).toBe(false);
    expect(listPlugins()).not.toContain('no-such-plugin');
  });

  it('does not register a plugin whose install() throws', () => {
    const broken = {
      name: 'reg-api-broken',
      install: () => {
        throw new Error('boom');
      },
    };
    expect(() => Zen.use(broken)).not.toThrow();
    expect(hasPlugin('reg-api-broken')).toBe(false);
    expect(getPlugin('reg-api-broken')).toBeUndefined();
  });

  it('is cleared by the global reset that resetForTesting() runs', () => {
    const plugin = { name: 'reg-api-reset', install: vi.fn() };
    Zen.use(plugin);
    expect(hasPlugin('reg-api-reset')).toBe(true);

    runGlobalResets();

    expect(hasPlugin('reg-api-reset')).toBe(false);
    expect(listPlugins()).not.toContain('reg-api-reset');
    // پس از ریست، نصب دوباره باید ممکن باشد (قفل نصب باقی نمانده است).
    const again = { name: 'reg-api-reset', install: vi.fn() };
    Zen.use(again);
    expect(getPlugin('reg-api-reset')).toBe(again);
    expect(again.install).toHaveBeenCalledTimes(1);
  });
});
