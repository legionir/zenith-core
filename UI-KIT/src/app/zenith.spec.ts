import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';
import * as ZenithBarrel from '@zenith/index';
import { escapeHtml, sanitizeUrl } from '@zenith/components/base-element';
import { evaluateFormula } from '@zenith/components/zen-formula-input';
import { renderSafeMarkdown } from '@zenith/components/zen-markdown-editor';
import { UIManager } from '@zenith/components/zen-dialog';
import { zenMemo } from '@zenith/core/zen-memo';
import { createZenContext } from '@zenith/core/zen-context';
import { atom, selector, effect, createStore } from '@zenith/state';
import { validateZenField, scorePasswordStrength, ZenLayoutEngine } from '@zenith/dx';
import { ZenBackHandler, ZenSafeArea, ZenPullGuard, ZenOrientationManager } from '@zenith/mobile';
import {
  ZenUSB,
  ZenSerial,
  ZenAmbientLight,
  ZenProximity,
  ZenARViewer,
  ZenBatteryStatus,
} from '@zenith/services/hardware';
import {
  ZenNumberFormat,
  ZenRTLAdapter,
  ZenCurrencyFormat,
  ZenPluralRules,
  JalaliDate,
} from '@zenith/i18n';
import { ZenPeriodicSync } from '@zenith/pwa';
import {
  ZenAngularAdapter,
  ZenVueAdapter,
  ZenReactAdapter,
  ZenCLI,
  ZenFigmaPlugin,
  ZenStorybookPlugin,
  ZenTreeShaker,
  ZenCodeSplitter,
  ZenImageOptimizer,
  ZenFontSubset,
  ZenCriticalCSS,
} from '@zenith/ecosystem';

describe('Zenith security & XSS helpers', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml(`<script>alert("x&'y")</script>`)).toBe(
      '&lt;script&gt;alert(&quot;x&amp;&#39;y&quot;)&lt;/script&gt;'
    );
  });

  it('sanitizes dangerous URL schemes', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('#');
    expect(sanitizeUrl('data:text/html,<script>x</script>')).toBe('#');
    expect(sanitizeUrl('https://example.com/path')).toBe('https://example.com/path');
    expect(sanitizeUrl('/local/route')).toBe('/local/route');
  });

  it('renders safe Markdown without allowing raw script tags or javascript links', () => {
    const html = renderSafeMarkdown(
      `# Title\n**bold** *italic* <script>alert(1)</script> [bad](javascript:alert(1)) [ok](https://example.com)`
    );
    expect(html).toContain('<h1');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('href="#"');
    expect(html).toContain('href="https://example.com"');
  });
});

describe('ZenFormulaInput evaluateFormula', () => {
  it('evaluates arithmetic expressions safely with precedence and Persian digits', () => {
    expect(evaluateFormula('2 + 3 * 4').value).toBe(14);
    expect(evaluateFormula('(1200 + 350) * 1.09').value).toBe(1689.5);
    expect(evaluateFormula('۲^۳ + ۴').value).toBe(12);
    expect(evaluateFormula('-5 + 10').value).toBe(5);
  });

  it('rejects division by zero, unmatched parentheses, and code injection', () => {
    expect(evaluateFormula('10 / 0').ok).toBe(false);
    expect(evaluateFormula('(2 + 3').ok).toBe(false);
    expect(evaluateFormula('alert(1)').ok).toBe(false);
  });
});

describe('Zenith core & state primitives', () => {
  it('memoizes calls with zenMemo', () => {
    let calls = 0;
    const fn = zenMemo((a: number, b: number) => {
      calls++;
      return a + b;
    }, { maxSize: 10 });
    expect(fn(2, 3)).toBe(5);
    expect(fn(2, 3)).toBe(5);
    expect(calls).toBe(1);
    expect(fn(3, 4)).toBe(7);
    expect(calls).toBe(2);
  });

  it('creates typed contexts', () => {
    const ctx = createZenContext('light', 'test-theme');
    expect(ctx.defaultValue).toBe('light');
  });

  it('updates atom, selector, effect, and store reactively', () => {
    const count = atom(2);
    const doubled = selector([count], ([n]) => n * 2);
    const seen: number[] = [];
    const dispose = effect([doubled], ([v]) => {
      seen.push(v);
    });

    expect(doubled.get()).toBe(4);
    count.set(5);
    expect(doubled.get()).toBe(10);
    expect(seen).toContain(10);
    dispose();

    const store = createStore({
      initialState: { total: 1 },
    });
    expect(store.get().total).toBe(1);
    store.set((s) => ({ total: s.total + 1 }));
    expect(store.get().total).toBe(2);
  });
});

describe('Zenith DX builders', () => {
  it('validates required, minLength, maxLength, and pattern rules', () => {
    expect(validateZenField('', 'required')).toBeTruthy();
    expect(validateZenField('ab', 'minLength:3')).toBeTruthy();
    expect(validateZenField('abcd', 'maxLength:3')).toBeTruthy();
    expect(validateZenField('abc', 'pattern:^\\d+$')).toBeTruthy();
    expect(validateZenField('123', 'required|pattern:^\\d+$')).toBeNull();
  });

  it('scores password strength', () => {
    expect(scorePasswordStrength('').score).toBe(0);
    expect(scorePasswordStrength('abc').score).toBe(0);
    expect(scorePasswordStrength('Abcdef1234!').score).toBe(4);
  });

  it('creates layout shells via ZenLayoutEngine', () => {
    const shell = ZenLayoutEngine.createShell('main');
    expect(shell.root).toBeTruthy();
    expect(shell.content).toBeTruthy();
    expect(shell.root.contains(shell.content)).toBe(true);
  });
});

describe('Zenith mobile-native helpers', () => {
  it('reads numeric safe-area insets and guards pull gesture cleanly', () => {
    const insets = ZenSafeArea.getInsets();
    expect(typeof insets.top).toBe('number');
    expect(typeof insets.bottom).toBe('number');

    const el = document.createElement('div');
    const cleanup = ZenPullGuard.guard(el);
    expect(typeof cleanup).toBe('function');
    cleanup();
  });

  it('registers and unregisters back handlers without leaking', () => {
    const handler = vi.fn(() => true);
    const unregister = ZenBackHandler.register(handler);
    expect(typeof unregister).toBe('function');
    unregister();
    ZenBackHandler.destroy();
  });

  it('reports orientation manager status safely', () => {
    expect(['portrait', 'landscape']).toContain(ZenOrientationManager.current);
  });
});

describe('Zenith hardware API honest feature checks', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null/false/empty when browser hardware APIs are absent', async () => {
    expect(ZenUSB.isSupported()).toBe(false);
    expect(await ZenUSB.getDevices()).toEqual([]);
    expect(await ZenUSB.requestDevice()).toBeNull();

    expect(ZenSerial.isSupported()).toBe(false);
    expect(await ZenSerial.getPorts()).toEqual([]);
    expect(await ZenSerial.requestPort()).toBeNull();

    expect(ZenAmbientLight.isSupported()).toBe(false);
    expect(ZenAmbientLight.start(() => undefined)).toBeNull();

    expect(ZenProximity.isSupported()).toBe(false);
    expect(ZenProximity.start(() => undefined)).toBeNull();

    expect(ZenARViewer.isSupported()).toBe(false);
    expect(await ZenARViewer.isSessionSupported('immersive-ar')).toBe(false);
    expect(await ZenARViewer.requestSession('immersive-ar')).toBeNull();

    expect(await ZenBatteryStatus.read()).toBeNull();
  });
});

describe('Zenith i18n utilities', () => {
  it('converts digits, formats currency, handles plural rules, and detects RTL', () => {
    expect(ZenNumberFormat.toFarsiDigits('12345')).toBe('۱۲۳۴۵');
    expect(ZenNumberFormat.toLatinDigits('۱۲۳۴۵')).toBe('12345');
    expect(ZenRTLAdapter.isRTL('fa')).toBe(true);
    expect(ZenRTLAdapter.isRTL('en')).toBe(false);
    expect(ZenCurrencyFormat.format(1000, 'IRR')).toContain('۱٬۰۰۰');
    expect(ZenPluralRules.select(1, 'en')).toBe('one');
    expect(ZenPluralRules.select(5, 'en')).toBe('other');
  });

  it('round-trips Gregorian and Jalali dates', () => {
    const g = new Date(2025, 2, 21); // 1404/01/01
    const j = JalaliDate.fromGregorian(g);
    expect(j.year).toBe(1404);
    expect(j.month).toBe(1);
    expect(j.day).toBe(1);
    const back = j.toGregorian();
    expect(back.getFullYear()).toBe(2025);
  });
});

describe('ZenPeriodicSync & Ecosystem utilities', () => {
  it('checks ZenPeriodicSync honestly when unsupported', async () => {
    expect(ZenPeriodicSync.isSupported()).toBe(false);
    expect(await ZenPeriodicSync.register('sync-feed')).toBe(false);
    expect(await ZenPeriodicSync.getTags()).toEqual([]);
    expect(await ZenPeriodicSync.unregister('sync-feed')).toBe(false);
  });

  it('installs Vue/React/Angular adapters without framework runtime coupling', () => {
    expect(ZenAngularAdapter.getInfo().customElementPrefix).toBe('zen-');

    const provided: Record<string, unknown> = {};
    const vueApp = {
      config: { globalProperties: {} as Record<string, unknown> },
      provide: (key: string | symbol, val: unknown) => {
        provided[String(key)] = val;
      },
    };
    ZenVueAdapter.install(vueApp, { registerAll: false });
    expect(vueApp.config.globalProperties['$zenith']).toBeTruthy();
    expect(provided['zenith']).toBeTruthy();

    const mapped = ZenReactAdapter.mapProps({ className: 'btn', onZenChange: () => undefined });
    expect(mapped['class']).toBe('btn');
    expect(typeof mapped['data-listener-zen-change']).toBe('function');
  });

  it('scaffolds components, parses Figma tokens, and builds Storybook CSF3 output', () => {
    const out = ZenCLI.scaffoldComponent('zen-status-pill', 'display');
    expect(out.tagName).toBe('zen-status-pill');
    expect(out.files).toHaveLength(3);

    const tokens = ZenFigmaPlugin.parseFigmaTokens({
      brand: { primary: { $value: '#4f46e5', $type: 'color' } },
      radius: { card: { $value: 12, $type: 'number' } },
    });
    const cssVars = ZenFigmaPlugin.toCssVariables(tokens);
    expect(cssVars['--zen-brand-primary']).toBe('#4f46e5');
    expect(cssVars['--zen-radius-card']).toBe('12px');

    const story = ZenStorybookPlugin.generateStory({
      tagName: 'zen-dock',
      title: 'Navigation/Dock',
      args: { position: 'bottom' },
    });
    expect(story).toContain("title: 'Navigation/Dock'");
    expect(story).toContain('<zen-dock position="bottom"></zen-dock>');
  });

  it('runs tree-shaking, code splitting, image srcset, font subsetting, and critical CSS extraction', () => {
    const shake = ZenTreeShaker.scanUsedTags(['<zen-page><zen-gantt></zen-gantt></zen-page>']);
    expect(shake.usedTags).toEqual(['zen-gantt', 'zen-page']);
    expect(shake.importStatement).toContain('ZenGantt');

    const chunks = ZenCodeSplitter.planChunks([
      { path: 'form/zen-input' },
      { path: 'form/zen-mention' },
      { path: 'display/zen-gantt' },
    ]);
    expect(chunks.find((c) => c.chunkName === 'chunk-form')?.routes).toHaveLength(2);

    const srcset = ZenImageOptimizer.buildResponsiveSrcSet('/hero.jpg', [320, 640], 'avif');
    expect(srcset).toContain('/hero.jpg?w=320&fm=avif 320w');

    const unicodeRange = ZenFontSubset.toUnicodeRange('AB');
    expect(unicodeRange).toContain('U+41-42');

    const critical = ZenCriticalCSS.extractCriticalCss(
      ':root{color:black} .hero{padding:8px} .unused{display:none}',
      '<section class="hero">Hello</section>'
    );
    expect(critical).toContain('.hero');
    expect(critical).not.toContain('.unused');
  });
});

describe('Zenith barrel exports & Custom Elements registration', () => {
  beforeAll(() => {
    ZenithBarrel.registerComponents();
  });

  it('re-exports core components, services, and helpers cleanly from @zenith/index', () => {
    const exportedKeys = Object.keys(ZenithBarrel);
    expect(exportedKeys).toContain('registerComponents');
    expect(exportedKeys).toContain('ZenApp');
    expect(exportedKeys).toContain('ZenNavbar');
    expect(exportedKeys).toContain('ZenPageState');
    expect(exportedKeys).toContain('ZenSheet');
    expect(exportedKeys).toContain('ZenBottomNav');
    expect(exportedKeys).toContain('ZenVideoPlayer');
    expect(exportedKeys).toContain('ZenErrorBoundaryElement');
    expect(exportedKeys).toContain('ZenDialog');
    expect(exportedKeys).toContain('ZenPopover');
    expect(exportedKeys).toContain('ZenTooltip');
    expect(exportedKeys).toContain('ZenFab');
    expect(exportedKeys).toContain('ZenCommandPalette');
    expect(exportedKeys).toContain('ZenBackHandler');
    expect(exportedKeys).toContain('ZenPeriodicSync');
  });

  it('registers Zenith custom elements idempotently', () => {
    ZenithBarrel.registerComponents();
    const expectedTags = [
      'zen-app',
      'zen-navbar',
      'zen-page-state',
      'zen-sheet',
      'zen-bottom-nav',
      'zen-bottom-nav-item',
      'zen-video-player',
      'zen-error-boundary',
      'zen-dialog',
      'zen-popover',
      'zen-tooltip',
      'zen-fab',
      'zen-command-palette',
    ];
    for (const tag of expectedTags) {
      expect(customElements.get(tag)).toBeTruthy();
    }
  });
});

describe('ZenBaseElement migrated components mount, reactivity & unmount', () => {
  beforeAll(() => {
    ZenithBarrel.registerComponents();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    ZenBackHandler.destroy();
    vi.restoreAllMocks();
  });

  it('mounts <zen-app> and updates rtl attribute reactively', () => {
    const app = document.createElement('zen-app');
    app.setAttribute('rtl', 'true');
    document.body.appendChild(app);
    expect(app.getAttribute('dir')).toBe('rtl');
    app.setAttribute('rtl', 'false');
    expect(app.hasAttribute('dir')).toBe(false);
  });

  it('mounts <zen-navbar> and renders title header safely', () => {
    const nav = document.createElement('zen-navbar');
    nav.setAttribute('title', 'داشبورد زنیث');
    nav.setAttribute('sticky', '');
    nav.setAttribute('blur', '');
    document.body.appendChild(nav);
    const heading = nav.querySelector('h1');
    expect(heading?.textContent).toBe('داشبورد زنیث');
  });

  it('switches <zen-page-state> across loading, empty, error, and loaded states', () => {
    const pageState = document.createElement('zen-page-state');
    const content = document.createElement('div');
    content.textContent = 'محتوای اصلی';
    pageState.setAttribute('state', 'loading');
    pageState.setAttribute('loading-count', '2');
    pageState.appendChild(content);
    document.body.appendChild(pageState);

    expect(content.hidden).toBe(true);
    expect(pageState.querySelector('[data-zen-state-view="loading"]')?.children.length).toBe(2);

    pageState.setAttribute('state', 'empty');
    pageState.setAttribute('empty-title', 'لیست خالی');
    expect(pageState.querySelector('[data-zen-state-view="empty"]')?.textContent).toContain('لیست خالی');

    const retryHandler = vi.fn();
    pageState.addEventListener('zen-retry', retryHandler);
    pageState.setAttribute('state', 'error');
    const retryBtn = pageState.querySelector<HTMLButtonElement>('[data-zen-state-view="error"] button');
    retryBtn?.click();
    expect(retryHandler).toHaveBeenCalledTimes(1);

    pageState.setAttribute('state', 'loaded');
    expect(content.hidden).toBe(false);
    expect(pageState.querySelector('[data-zen-state-view]')).toBeNull();
  });

  it('mounts <zen-bottom-nav> and <zen-bottom-nav-item> safely', () => {
    const nav = document.createElement('zen-bottom-nav');
    const item = document.createElement('zen-bottom-nav-item');
    item.setAttribute('icon', 'home');
    item.setAttribute('label', 'خانه');
    item.setAttribute('href', '/home');
    item.setAttribute('badge', '3');
    item.setAttribute('active', '');
    nav.appendChild(item);
    document.body.appendChild(nav);

    const anchor = item.querySelector('a');
    expect(anchor?.getAttribute('href')).toBe('/home');
    expect(anchor?.getAttribute('aria-current')).toBe('page');
    expect(item.textContent).toContain('خانه');
    expect(item.textContent).toContain('3');
  });

  it('mounts <zen-error-boundary>, simulates error, resets, and cleans up', () => {
    const removeSpy = vi.spyOn(HTMLElement.prototype, 'removeEventListener');
    const boundary = document.createElement('zen-error-boundary') as InstanceType<
      typeof ZenithBarrel.ZenErrorBoundaryElement
    >;
    boundary.setAttribute('fallback', 'خطای قابل بازیابی');
    document.body.appendChild(boundary);

    boundary.simulateError(new Error('boom'));
    const alert = boundary.shadowRoot?.querySelector('[role="alert"]');
    expect(alert?.textContent).toBe('خطای قابل بازیابی');

    boundary.reset();
    expect(boundary.shadowRoot?.querySelector('slot')).toBeTruthy();

    boundary.remove();
    expect(removeSpy).toHaveBeenCalledWith('error', expect.any(Function), true);
  });

  it('mounts <zen-video-player> and removes document listeners on disconnect', () => {
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const player = document.createElement('zen-video-player');
    player.setAttribute('src', 'https://example.com/demo.mp4');
    player.setAttribute('speed-selector', '');
    player.setAttribute('quality-selector', '');
    document.body.appendChild(player);

    expect(player.querySelector('video')?.getAttribute('src')).toBe('https://example.com/demo.mp4');
    player.remove();

    expect(docRemoveSpy).toHaveBeenCalledWith('click', expect.any(Function));
    expect(docRemoveSpy).toHaveBeenCalledWith('fullscreenchange', expect.any(Function));
  });
});

describe('Document/Window listener cleanup & Escape/BackHandler integration', () => {
  beforeAll(() => {
    ZenithBarrel.registerComponents();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    ZenBackHandler.destroy();
    vi.restoreAllMocks();
  });

  it('detaches global document listeners for zen-fab on unmount', () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const fab = document.createElement('zen-fab');
    document.body.appendChild(fab);
    fab.remove();
    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function));
  });

  it('detaches document and window listeners for zen-popover on unmount', () => {
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const winRemoveSpy = vi.spyOn(window, 'removeEventListener');

    const anchor = document.createElement('button');
    anchor.id = 'pop-anchor';
    const popover = document.createElement('zen-popover');
    popover.setAttribute('target', 'pop-anchor');
    popover.textContent = 'محتوای پاپ‌اور';
    document.body.append(anchor, popover);

    popover.remove();
    expect(docRemoveSpy).toHaveBeenCalledWith('click', expect.any(Function));
    expect(winRemoveSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(winRemoveSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
  });

  it('detaches document click listener for zen-tooltip(trigger=click) on unmount', () => {
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const tooltip = document.createElement('zen-tooltip');
    tooltip.setAttribute('trigger', 'click');
    tooltip.setAttribute('content', 'راهنما');
    document.body.appendChild(tooltip);
    tooltip.remove();
    expect(docRemoveSpy).toHaveBeenCalledWith('click', expect.any(Function));
  });

  it('opens/closes zen-command-palette via Ctrl+K and Escape, and detaches keydown on unmount', () => {
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const palette = document.createElement('zen-command-palette');
    const item = document.createElement('zen-command-item');
    item.textContent = 'ساخت پروژه';
    palette.appendChild(item);
    document.body.appendChild(palette);

    const openSpy = vi.fn();
    const closeSpy = vi.fn();
    palette.addEventListener('zen-palette-open', openSpy);
    palette.addEventListener('zen-palette-close', closeSpy);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    expect(openSpy).toHaveBeenCalledTimes(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closeSpy).toHaveBeenCalledTimes(1);

    palette.remove();
    expect(docRemoveSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
  });

  it('handles ZenSheet drag listeners cleanup and ZenBackHandler stack pop', () => {
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const sheet = document.createElement('zen-sheet') as InstanceType<typeof ZenithBarrel.ZenSheet>;
    sheet.setAttribute('handle', '');
    sheet.setAttribute('snap-points', '["45%","85%"]');
    document.body.appendChild(sheet);

    const openSpy = vi.fn();
    const closeSpy = vi.fn();
    sheet.addEventListener('zen-sheet-open', openSpy);
    sheet.addEventListener('zen-sheet-close', closeSpy);

    sheet.show();
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(ZenBackHandler.depth).toBe(1);

    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(ZenBackHandler.depth).toBe(0);

    sheet.remove();
    expect(docRemoveSpy).toHaveBeenCalledWith('touchmove', expect.any(Function));
    expect(docRemoveSpy).toHaveBeenCalledWith('touchend', expect.any(Function));
    expect(docRemoveSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
    expect(docRemoveSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
  });

  it('closes zen-dialog on Escape key and back navigation, then detaches keydown listener', () => {
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const dialog = document.createElement('zen-dialog') as InstanceType<typeof ZenithBarrel.ZenDialog>;
    dialog.setAttribute('title', 'تایید عملیات');
    document.body.appendChild(dialog);

    const closeSpy = vi.fn();
    dialog.addEventListener('zen-dialog-close', closeSpy);

    dialog.show();
    expect(ZenBackHandler.depth).toBe(1);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(ZenBackHandler.depth).toBe(0);

    dialog.remove();
    expect(docRemoveSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
  });

  it('UIManager.confirm resolves true when confirming and false when cancelling', async () => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    const confirmed = UIManager.confirm({
      title: 'حذف',
      message: 'حذف شود؟',
      confirmText: 'حذف',
      type: 'danger',
    });
    await wait(40);
    const confirmBtn = document.querySelector('.js-confirm-btn') as HTMLElement | null;
    expect(confirmBtn).toBeTruthy();
    confirmBtn!.click();
    await expect(confirmed).resolves.toBe(true);
    await wait(320);

    const cancelled = UIManager.confirm({ title: 'انصراف', message: 'ادامه؟' });
    await wait(40);
    const cancelBtn = document.querySelector('.js-cancel-btn') as HTMLElement | null;
    expect(cancelBtn).toBeTruthy();
    cancelBtn!.click();
    await expect(cancelled).resolves.toBe(false);
    await wait(320);
  });
});

describe('CSS Design Token & Light/Dark Theme parity', () => {
  it('defines matching Light (:root) and Dark ([data-theme="dark"], .dark) semantic tokens in ui-tokens.css', () => {
    const tokensCss = readFileSync(resolve(process.cwd(), 'zenith/ui-tokens.css'), 'utf8');
    const darkBlockMatch = tokensCss.match(/\[data-theme="dark"\],\s*\.dark\s*\{([\s\S]*?)\}/);
    expect(darkBlockMatch).toBeTruthy();
    const darkBlock = darkBlockMatch?.[1] ?? '';

    const requiredSurfaceTokens = [
      '--zen-surface',
      '--zen-surface-2',
      '--zen-surface-3',
      '--zen-border',
      '--zen-text',
      '--zen-text-muted',
      '--zen-text-subtle',
    ];
    for (const token of requiredSurfaceTokens) {
      expect(tokensCss).toContain(`${token}:`);
      expect(darkBlock).toContain(`${token}:`);
    }

    for (const token of [
      '--zen-primary-500',
      '--zen-space-4',
      '--zen-radius-lg',
      '--zen-shadow-md',
      '--zen-duration-normal',
      '--zen-viewport-height',
      '--zen-safe-top',
      '--zen-safe-bottom',
    ]) {
      expect(tokensCss).toContain(`${token}:`);
    }
  });

  it('wires ui-tokens.css, dark custom-variant, and RTL/LTR code isolation in src/styles.css', () => {
    const stylesCss = readFileSync(resolve(process.cwd(), 'src/styles.css'), 'utf8');
    expect(stylesCss).toContain('../zenith/ui-tokens.css');
    expect(stylesCss).toContain('@custom-variant dark');
    expect(stylesCss).toContain('background-color: var(--zen-surface)');
    expect(stylesCss).toContain('color: var(--zen-text)');
    expect(stylesCss).toContain('direction: ltr !important');
  });
});
