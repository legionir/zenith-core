# @zenith/devtools

ابزارهای توسعه برای زنیت — نصب یک hook روی `window.__ZENITH__` برای افزونهٔ مرورگر، API داخلی ثبت Signal/Effect/کامپوننت/تایم‌لاین برای پنل‌ها، و بازصدور گراف وابستگی‌ها (`Signal → Effect → Directive → DOM`) و time-travel از `@zenith/devtools-core`. وابستگی‌ها: `@zenith/components`، `@zenith/devtools-core`، `@zenith/logger`، `@zenith/errors`؛ peer: `@zenith/state ^2.0.0-rc.1`.

## ویژگی‌ها

- **فقط مرورگر، idempotent:** `initDevTools()` فقط در مرورگر کار می‌کند و اگر hook زنده‌ای نصب باشد یا `window.__ZENITH__` از قبل وجود داشته باشد، دوباره کاری نمی‌کند.
- **فعال/غیرفعال:** اگر `globalThis.__ZENITH_DEVTOOLS__` از نوع boolean باشد تعیین‌کننده است؛ در غیر این صورت query param `zenith-devtools` (`false`/`0` خاموش، `true`/`1` روشن) و پیش‌فرض روشن.
- **پاک‌سازی خودکار:** `pagehide` داده‌ها را پاک و subscriptionها را قطع می‌کند؛ `visibilitychange` هنگام hidden داده‌ها را پاک می‌کند؛ `hot.dispose` در HMR نصب را release می‌کند. خطاها هرگز bootstrap را نمی‌شکنند (`try/catch`).
- **محدودیت حافظه:** داده‌های hook (لیست `staticFors`، `destroyedResources`، `uniqueExpressions`، `activeSSRStores`) به ۱۰۰۰ ورودی محدود می‌شوند؛ API داخلی تایم‌لاین را به ۵۰۰ و رکوردها را به ۱۰۰۰ ورودی محدود می‌کند.
- **API داخلی با هزینهٔ صفر در حالت غیرفعال:** مقدار ارسالی در حالت غیرفعال inspect/نگه‌داری نمی‌شود؛ guardها اجرا می‌شوند اما این «هزینهٔ صفر دستورالعملی» نیست.
- **گراف وابستگی:** `RuntimeGraph`/`DependencyGraph` با پروتکل نسخهٔ ۲ (`graphProtocolVersion: 2`) و API `recordRead`/`recordWrite`/`recordDomUpdate`.
- **Time-travel:** `snapshot`/`restore`/`replay` و `installDevtoolsCore` از `@zenith/devtools-core` بازصادر می‌شوند.

## نصب و ورود

```bash
npm install @zenith/devtools
```

```ts
import {
  initDevTools,
  getDevtoolsVersion,
  isDevtoolsHookInstalled,
  cleanupDevtools,
  DEVTOOLS_VERSION,
  devtoolsAPI,
  exposeDevToolsAPI,
  registerPanelSignal,
  registerEffect,
  markEffectActive,
  markEffectDisposed,
  recordPanelStateChange,
  DEFAULTS,
  runtimeGraph,
  graph,
  getRuntimeGraph,
  clearRuntimeGraph,
  getDependencyGraph,
  clearDependencyGraph,
  recordRead,
  recordWrite,
  recordDomUpdate,
  installDevtoolsCore,
  snapshot,
  restore,
  replay,
  devtoolsCoreHook,
  DEVTOOLS_HOOK_VERSION,
  type ZenithDevtoolsHook,
  type DevToolsAPI,
  type DevToolsSignalInfo,
  type EffectInfo,
  type ComponentInfo,
  type DevToolsStateChange,
  type PanelStateChangeOptions,
  type StaticForOptions,
  type ResourceDestroyOptions,
  type GraphSnapshot,
  type GraphNode,
  type GraphEdge,
  type GraphNodeType,
  type GraphEdgeType,
  type GraphSignalOptions,
  type GraphDirectiveOptions,
} from '@zenith/devtools';
```

## شروع سریع

```ts test
import { signal } from '@zenith/state';
import {
  initDevTools,
  getDevtoolsVersion,
  isDevtoolsHookInstalled,
  cleanupDevtools,
  DEVTOOLS_VERSION,
  devtoolsAPI,
  exposeDevToolsAPI,
  registerPanelSignal,
  registerEffect,
  markEffectActive,
  markEffectDisposed,
  recordPanelStateChange,
  DEFAULTS,
  runtimeGraph,
  graph,
  getRuntimeGraph,
  clearRuntimeGraph,
  getDependencyGraph,
  clearDependencyGraph,
  recordRead,
  recordWrite,
  recordDomUpdate,
  installDevtoolsCore,
  snapshot,
  restore,
  replay,
  devtoolsCoreHook,
  DEVTOOLS_HOOK_VERSION,
  type ZenithDevtoolsHook,
  type DevToolsAPI,
  type DevToolsSignalInfo,
  type EffectInfo,
  type ComponentInfo,
  type DevToolsStateChange,
  type PanelStateChangeOptions,
  type GraphSnapshot,
  type StaticForOptions,
  type ResourceDestroyOptions,
} from '@zenith/devtools';

// ── نصب و وضعیت ──
initDevTools();
const installed: boolean = isDevtoolsHookInstalled();
const version: string = getDevtoolsVersion();
const constantVersion: string = DEVTOOLS_VERSION;
cleanupDevtools();

// ── API داخلی (برای پنل‌ها) ──
exposeDevToolsAPI();
devtoolsAPI.enable();
const count: number = devtoolsAPI.getSignals().length;
const timeline: DevToolsStateChange[] = devtoolsAPI.getStateTimeline(50);
const stats = devtoolsAPI.getStats();
const errors = devtoolsAPI.getErrors();
const unsubscribeSignals: () => void = devtoolsAPI.subscribeToSignals((signals) => {
  void signals.length;
});
const unsubscribeState: () => void = devtoolsAPI.subscribeToStateChanges((change) => {
  void change.signalId;
});

const source = signal(0);
registerPanelSignal(source, 'counter');
const effectId: string = registerEffect(1);
markEffectActive(effectId, []);
markEffectDisposed(effectId);
const panelChange: PanelStateChangeOptions = { oldValue: 0, newValue: 1, signalName: 'counter' };
recordPanelStateChange('sig-1', panelChange);

// ── گراف وابستگی ──
const graphSnapshot: GraphSnapshot = getDependencyGraph();
const nodeCount: number = graphSnapshot.nodes.length;
const edgeCount: number = graphSnapshot.edges.length;
recordRead('sig-1', 'eff-1');
recordWrite('eff-1', 'dir-1');
recordDomUpdate('dir-1', 'dom-1');
runtimeGraph.clear();
clearRuntimeGraph();
clearDependencyGraph();

// ── Time-travel از devtools-core ──
installDevtoolsCore();
const snap = snapshot();
restore(snap);
const playback: Promise<void> = replay(0, 1000, { speed: 2 });
const hookVersion: string = DEVTOOLS_HOOK_VERSION;

unsubscribeSignals();
unsubscribeState();
devtoolsAPI.disable();

export const quickStart = {
  installed,
  version,
  constantVersion,
  count,
  timeline,
  stats,
  errors,
  effectId,
  graphSnapshot,
  nodeCount,
  edgeCount,
  snap,
  playback,
  hookVersion,
  hook: graph as unknown as ZenithDevtoolsHook,
  api: devtoolsAPI as DevToolsAPI,
  info: null as DevToolsSignalInfo | null,
  effect: null as EffectInfo | null,
  component: null as ComponentInfo | null,
  staticFor: null as StaticForOptions | null,
  destroy: null as ResourceDestroyOptions | null,
  defaults: DEFAULTS,
};
```

### استفاده در افزونهٔ مرورگر

```ts
const hook = window.__ZENITH__;
if (hook) {
  const signals = hook.getSignals();
  const timeline = hook.getTimeline(100);
  const stop = hook.onStateChange((change) => console.log(change.signalId, change.newValue));
  // در پایان: stop()
}
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `initDevTools` | `() => void` | نصب idempotent hook در مرورگر؛ در غیر مرورگر no-op؛ اگر hook زنده باشد یا `window.__ZENITH__` موجود باشد return |
| `cleanupDevtools` | `() => void` | آزادسازی فقط منابع متعلق به خود؛ hook بیگانه را حذف نمی‌کند |
| `isDevtoolsHookInstalled` | `() => boolean` | آیا hook نصب‌شدهٔ ما زنده است |
| `getDevtoolsVersion` | `() => string` | نسخهٔ نصب‌شده یا `DEVTOOLS_VERSION` |
| `DEVTOOLS_VERSION` | `'1.0.0'` | نسخهٔ ثابت hook |
| `devtoolsAPI` | `DevToolsAPI` | API داخلی پنل‌ها (`version: '1.4.0'`) |
| `exposeDevToolsAPI` | `() => void` | اگر `window.__ZENITH__` خالی باشد، `devtoolsAPI` را روی آن می‌گذارد (بدون فعال‌کردن capture) |
| `registerPanelSignal` | `(source: Readable<unknown>, name?: string) => void` | ثبت Signal؛ مقدار با `untrack` خوانده می‌شود و فقط در حالت `capturing()` |
| `registerEffect` | `(priority: number) => string` | ثبت Effect و برگرداندن id (`eff_…`)؛ در حالت غیرفعال `''` |
| `markEffectActive` | `(id: string, dependencies: string[]) => void` | فعال‌کردن Effect با لیست وابستگی‌ها (کپی با `untrack`) |
| `markEffectDisposed` | `(id: string) => void` | علامت‌گذاری Effect به‌عنوان disposeشده و پاک‌کردن وابستگی‌ها |
| `recordPanelStateChange` | `(signalId: string, options: PanelStateChangeOptions) => void` | ثبت تغییر state و dispatch به subscriberها؛ شکل قدیمی `(id, oldValue, newValue, signalName?)` منسوخ (`ZEN-DEPR-103`) |
| `registerSignal` | همان `registerPanelSignal` | **منسوخ** (`ZEN-DEPR-044`)؛ از `registerPanelSignal` استفاده کنید |
| `recordStateChange` | همان `recordPanelStateChange` | **منسوخ** (`ZEN-DEPR-045`)؛ از `recordPanelStateChange` استفاده کنید |
| `DEFAULTS` | `Readonly<Record<string, never>>` | شیء منجمد خالی؛ این پکیج پیش‌فرض اسکالری ندارد (پایین را ببینید) |
| `runtimeGraph` / `graph` | `RuntimeGraph` | نمونهٔ گراف زمان اجرا (alias سازگاری `graph`) |
| `getRuntimeGraph` / `getDependencyGraph` | `() => GraphSnapshot` | دریافت اسنپ‌شات گراف (alias یکدیگر) |
| `clearRuntimeGraph` / `clearDependencyGraph` | `() => void` | پاک‌سازی گراف |
| `recordRead` / `recordWrite` / `recordDomUpdate` | `(from: string, to: string) => void` | ثبت یال‌های گراف (بازصادر از `@zenith/devtools-core`) |
| `installDevtoolsCore` | تابع نصب از `@zenith/devtools-core` | نصب هستهٔ رجیستری/hook نسخه‌دار |
| `snapshot` / `restore` / `replay` | توابع time-travel از `@zenith/devtools-core` | مشاهده/بازگردانی/پخش مجدد |
| `devtoolsCoreHook` | `hook` از `@zenith/devtools-core` | hook نسخه‌دار روی `globalThis.__ZENITH_DEVTOOLS_HOOK__` |
| `DEVTOOLS_HOOK_VERSION` | ثابت `@zenith/devtools-core` | نسخهٔ پروتکل hook هسته |

> **نکتهٔ `DEFAULTS`:** `DEFAULTS` در این پکیج یک شیء منجمد خالی (`{}`) است و هیچ گزینهٔ پیش‌فرضی برای `initDevTools` یا APIهای پنل تعریف نمی‌کند؛ پیش‌فرض‌های واقعی در رفتار (مثلاً فعال بودن devtools و `limit = 100` در `getStateTimeline`) است.

### `DevToolsAPI` روی `devtoolsAPI`

| عضو | نوع | توضیح |
|---|---|---|
| `version` | `'1.4.0'` | نسخهٔ API |
| `enabled` | getter `boolean` | آیا capture فعال است (`capturing()`) |
| `enable()` / `disable()` | `() => void` | فعال/غیرفعال؛ `disable` داده‌ها و subscriptionها را پاک می‌کند |
| `getSignals()` / `getSignal(id)` | `DevToolsSignalInfo[]` / `… \| undefined` | کپی اطلاعات Signalها؛ در حالت غیرفعال آرایهٔ خالی/`undefined` |
| `subscribeToSignals(cb)` | `(signals: DevToolsSignalInfo[]) => () => void` | اشتراک تغییرات Signalها (کپی) |
| `getEffects()` / `getEffect(id)` | `EffectInfo[]` / `… \| undefined` | کپی Effectها با کپی وابستگی‌ها |
| `getComponentTree()` / `getComponent(id)` | `ComponentInfo[]` / `… \| undefined` | درخت کامپوننت‌ها |
| `getStateTimeline(limit?)` | `(limit = 100) => DevToolsStateChange[]` | آخرین `limit` رویداد؛ `limit <= 0` ⇒ `[]` |
| `clearStateTimeline()` | `() => void` | خالی‌کردن تایم‌لاین |
| `subscribeToStateChanges(cb)` | `(change: DevToolsStateChange) => () => void` | اشتراک رویدادهای state |
| `getErrors()` | `ReturnType<typeof getErrorHistory>` | تاریخچهٔ خطا از `@zenith/state` |
| `getStats()` | `{ totalSignals; activeEffects; disposedEffects; totalComponents; timelineEntries }` | آمار؛ در حالت غیرفعال همه صفر |

### تایپ‌های داده

| تایپ | شکل |
|---|---|
| `DevToolsSignalInfo` (alias منسوخ `SignalInfo`) | `{ id; name?; value; subscriberCount; computed; createdAt }` |
| `EffectInfo` | `{ id; active; disposed; priority; dependencies: string[]; createdAt; lastRunAt? }` |
| `ComponentInfo` | `{ id; name; parentId?; children: string[]; mounted; createdAt }` |
| `DevToolsStateChange` (alias منسوخ `StateChange`) | `{ id; signalId; signalName?; oldValue; newValue; timestamp; stack? }` |
| `PanelStateChangeOptions` | `{ oldValue: unknown; newValue: unknown; signalName?: string }` |
| `StaticForOptions` | `{ expr: string; itemCount: number }` |
| `ResourceDestroyOptions` | `{ url: string; stack?: string }` |

### `ZenithDevtoolsHook` (روی `window.__ZENITH__`)

| عضو | توضیح |
|---|---|
| `version` | نسخهٔ فریم‌ورک/devtools |
| `installedAt` | زمان نصب (ms) |
| `getSignals()` / `getTimeline(limit?)` / `onStateChange(cb)` | داده‌های registry و timeline از `@zenith/state`؛ `onStateChange` تابع unsubscribe برمی‌گرداند |
| `components` | `Map<string, HTMLTemplateElement>` از `componentRegistry` (در حالت غیرفعال Map خالی) |
| `getDependencyGraph()` | اسنپ‌شات گراف؛ در حالت غیرفعال snapshot خالی با `counts` صفر |
| `graphProtocolVersion` | `readonly 2` |
| `addSignal(id, { name?, value? })` / `addEffect(id, deps?)` / `addDirective(id, { directiveType, elementSelector, expression? })` / `addDom(id, tag)` | افزودن نود به گراف؛ شکل‌های positional قدیمی `addSignal(id, name, value)` و `addDirective(id, type, selector, expression?)` منسوخ‌اند (`ZEN-DEPR-101`/`ZEN-DEPR-102`) |
| `recordRead(signalId, effectId)` / `recordWrite(effectId, directiveId)` / `recordDomUpdate(directiveId, nodeId)` | ثبت یال‌ها |
| `clearDependencyGraph()` | پاک‌سازی گراف |
| `addStaticFor(id, { expr, itemCount })` / `getStaticFors()` | ثبت/خواندن `zen-for`های static (حداکثر ۱۰۰۰)؛ شکل positional منسوخ (`ZEN-DEPR-104`) |
| `recordResourceDestroy(name, { url, stack? })` / `getDestroyedResources()` | ثبت/خواندن Resourceهای destroyشده (حداکثر ۱۰۰۰)؛ شکل positional منسوخ (`ZEN-DEPR-105`) |
| `recordCacheHit(expr)` / `recordCacheMiss(expr)` / `getCacheStats()` | آمار کش: `{ hits, misses, total, hitRatio, size, uniqueExpressions }` |
| `recordSSRStore(requestId)` / `recordSSRStoreDone(requestId)` / `getActiveSSRStores()` | ردیابی storeهای فعال SSR |

### گزینه‌های پیکربندی (از طریق global/query)

| گزینه | منبع | پیش‌فرض | توضیح |
|---|---|---|---|
| `__ZENITH_DEVTOOLS__` | `globalThis` | — | اگر boolean باشد اولویت دارد؛ `false` ⇒ خاموش |
| `zenith-devtools` | query string (`window.location.search`) | روشن | `false`/`0` ⇒ خاموش؛ `true`/`1` ⇒ روشن |
| `__ZENITH_SSR__` / `document.__zenithSSR__` | global/document | — | در SSR (true) مشاهده/نصب انجام نمی‌شود |

## رویدادها و چرخهٔ عمر

- **`initDevTools()`:** بررسی می‌کند `window` موجود، hook زنده نباشد، `window.__ZENITH__` خالی باشد (در غیر این صورت return)، و `shouldEnableDevtools()` برقرار باشد؛ سپس hook را با `graphProtocolVersion: 2` نصب می‌کند.
- **`pagehide`:** داده‌های hook پاک و subscriptionها قطع می‌شوند.
- **`visibilitychange`:** وقتی `document.hidden` شود داده‌ها پاک می‌شوند (از `visibilitychange` برای کاهش نگه‌داری حافظه).
- **HMR:** اگر `import.meta.hot` موجود باشد، `hot.dispose` نصب را release می‌کند.
- **خطاها:** هر خطای bootstrap در `try/catch` بلعیده می‌شود و نصب را نمی‌شکند.
- **`cleanupDevtools()`:** فقط منابع متعلق به خود (subscriptionها، cleanups، و در صورت مالکیت `window.__ZENITH__`) را آزاد می‌کند.

## API داخلی — نکات دقیق

- `capturing()` فقط وقتی `true` است که: `enabled` روشن باشد، `canObserveHost()` برقرار باشد (نه SSR، و observation سراسری `@zenith/state` فعال باشد) و `globalThis.__ZENITH_DEVTOOLS__ !== false`.
- در حالت غیرفعال، `registerEffect` شناسهٔ خالی برمی‌گرداند و `markEffectActive`/`markEffectDisposed`/`recordPanelStateChange` صرفاً return می‌کنند؛ مقادیر ورودی inspect نمی‌شوند.
- `registerPanelSignal`: مقدار فعلی source را با `untrack` می‌خواند و `computed` را از `_computed` تشخیص می‌دهد؛ اگر همان source در حال پردازش باشد (`pending`) دوباره ثبت نمی‌کند.
- `recordPanelStateChange`: با تغییر آرگومان (arity) بین شکل جدید و قدیمی تفکیک می‌کند؛ callbackهای subscriber در `untrack` و `try/catch` اجرا می‌شوند؛ در صورت reset/disable دیگر فراخوانی نمی‌شوند.
- `subscribeToSignals`/`subscribeToStateChanges`: در محیط غیرقابل مشاهده (`!canObserveHost()`) `noop` برمی‌گردانند.
- **reset سراسری:** `onGlobalReset(resetPanelData)` ثبت شده؛ reset سراسری خطاها (از `@zenith/errors`) داده‌ها و subscriberهای پنل را پاک می‌کند.
- **محدودیت‌ها:** `MAX_TIMELINE = 500`، `MAX_RECORDS = 1000`.

## خطاها و لاگ‌ها

| مورد | منبع | توضیح |
|---|---|---|
| `ZEN-DEPR-044` / `ZEN-DEPR-045` | `registerSignal` / `recordStateChange` | هشدار منسوخ‌بودن؛ جانشین‌ها `registerPanelSignal` / `recordPanelStateChange` |
| `ZEN-DEPR-101` / `ZEN-DEPR-102` | `addSignal` / `addDirective` (شکل positional) | هشدار منسوخ‌بودن |
| `ZEN-DEPR-104` / `ZEN-DEPR-105` | `addStaticFor` / `recordResourceDestroy` (شکل positional) | هشدار منسوخ‌بودن |
| `ZEN-2401` / `ZEN-2402` | `@zenith/devtools-core` | خطاهای نسخه/پروتکل hook هسته (جزئیات در README آن پکیج) |
| `logger.info` | `devtoolsAPI.enable/disable` | پیام‌های `[Zenith DevTools] API enabled/disabled` |

## مستندات مرتبط

- [`@zenith/devtools-core`](../devtools-core/README.md) — گراف، رجیستری و time-travel پایه
- [`@zenith/state`](../state/README.md) — `signal`، timeline و `getErrorHistory`
- [`@zenith/components`](../components/README.md) — `componentRegistry`
- [`@zenith/errors`](../errors/README.md) — `deprecate` و `onGlobalReset`
- [`tools/devtools-extension`](../../tools/devtools-extension/README.md) — افزونهٔ مرورگر
- [README ریشه](../../README.md)

## مجوز

MIT
