# @zenith/devtools-core

هستهٔ یکپارچهٔ ابزارهای توسعه (DevTools) — رجیستری واحد Signal با شناسهٔ رشته‌ای، Timeline، Time-travel (`snapshot`/`restore`/`replay`)، گراف زمان اجرا (`RuntimeGraph`) و رجیستری پنل‌ها. لایهٔ L1 (SPEC §۲.۷)، ESM.

## ویژگی‌ها

- **یک رجیستری واحد:** اتصال به `@zenith/state` از تنها hook `setSignalObserver`؛ شناسه‌های `sig-1`، `sig-2`، ... با `WeakRef` و ثبت مقدار/زمان/subscriber.
- **Timeline:** ثبت تغییرات state با فیلتر `redact`، `sampleRate` و کنترل `captureValues`؛ `onStateChange` برای اشتراک زنده.
- **Time-travel:** `snapshot()`، `restore(snap)` و `replay(from, to, { speed })` با اعتبارسنجی شکل Snapshot و محافظت از بازپخش هم‌زمان.
- **گراف زمان اجرا:** کلاس `RuntimeGraph` (+ نمونهٔ سراسری `runtimeGraph`) برای گره‌های `signal`/`effect`/`directive`/`dom` و یال‌های `read-by`/`drives`/`updates`؛ سقف ۵۰۰ گره به‌ازای هر نوع.
- **رجیستری پنل:** `registerDevtoolsCache`، `registerDevtoolsStore`، `registerApp` و `getRegistered*`.
- **Hook نسخه‌دار:** `globalThis.__ZENITH_DEVTOOLS_HOOK__` با `{ version, emit, on }` و خطاهای `ZEN-2401`/`ZEN-2402`.
- **سیاست SSR:** در context مربوط به SSR در Node، نصب و ثبت‌ها no-op هستند و state سراسری realm را تغییر نمی‌دهند.
- **گزینه‌ها با schema:** `devtoolsCoreOptionsSchema` / `DEVTOOLS_CORE_DEFAULTS` / `resolveDevtoolsCoreOptions`.

## نصب و ورود

```bash
npm install @zenith/devtools-core
```

```ts
import {
  installDevtoolsCore,
  registerSignal,
  nameSignal,
  recordStateChange,
  getAllSignals,
  getSignalInfo,
  getTimeline,
  getStateTimeline,
  onStateChange,
  clearRegistry,
  clearDevtoolsRegistry,
  snapshot,
  restore,
  replay,
  hook,
  assertHookVersion,
  DEVTOOLS_HOOK_VERSION,
  DEVTOOLS_CORE_DEFAULTS,
  devtoolsCoreOptionsSchema,
  resolveDevtoolsCoreOptions,
  registerDevtoolsCache,
  getRegisteredCaches,
  registerDevtoolsStore,
  getRegisteredStores,
  registerApp,
  getRegisteredApps,
  RuntimeGraph,
  DependencyGraph,
  runtimeGraph,
  graph,
  getRuntimeGraph,
  clearRuntimeGraph,
  getDependencyGraph,
  clearDependencyGraph,
  recordRead,
  recordWrite,
  recordDomUpdate,
  type DevtoolsCoreOptions,
  type UntypedSignal,
  type SignalInfo,
  type StateChange,
  type Snapshot,
  type SnapshotSignalEntry,
  type ZenithDevtoolsCoreHook,
  type GraphNode,
  type GraphEdge,
  type GraphSnapshot,
  type GraphSignalOptions,
  type GraphDirectiveOptions,
  type GraphNodeType,
  type GraphEdgeType,
} from '@zenith/devtools-core';
```

## شروع سریع

```ts test
import {
  installDevtoolsCore,
  registerSignal,
  nameSignal,
  recordStateChange,
  getAllSignals,
  getSignalInfo,
  getTimeline,
  onStateChange,
  clearDevtoolsRegistry,
  snapshot,
  restore,
  replay,
  hook,
  assertHookVersion,
  DEVTOOLS_HOOK_VERSION,
  DEVTOOLS_CORE_DEFAULTS,
  devtoolsCoreOptionsSchema,
  resolveDevtoolsCoreOptions,
  registerDevtoolsCache,
  getRegisteredCaches,
  registerDevtoolsStore,
  getRegisteredStores,
  registerApp,
  getRegisteredApps,
  RuntimeGraph,
  runtimeGraph,
  getRuntimeGraph,
  clearRuntimeGraph,
  recordRead,
  type DevtoolsCoreOptions,
  type UntypedSignal,
  type SignalInfo,
  type StateChange,
  type Snapshot,
  type GraphSnapshot,
  type GraphNode,
} from '@zenith/devtools-core';
import { signal } from '@zenith/state';
import type { Cleanup, Disposable } from '@zenith/shared';

const options: DevtoolsCoreOptions = {
  enabled: true,
  maxTimelineEntries: 1000,
  redact: ['token', 'password'],
  sampleRate: 1,
  captureValues: true,
};
const resolved: Required<DevtoolsCoreOptions> = resolveDevtoolsCoreOptions(options);
const installation: Disposable = installDevtoolsCore(options);

const count = signal(0);
const countView: UntypedSignal<number> = count;
const id: string = registerSignal(countView, 'count');
nameSignal(countView, 'counter');

const change: StateChange | undefined = recordStateChange(countView, 0, 1);
const timeline: StateChange[] = getTimeline(10);
const signals: SignalInfo[] = getAllSignals();
const info: SignalInfo | undefined = getSignalInfo(id);
const releaseChange = onStateChange((entry) => { void entry.newValue; });
releaseChange();

// Time-travel:
const snap: Snapshot = snapshot();
restore(snap);
await replay(0, 1, { speed: 2 });

// رجیستری پنل‌ها:
const releaseCache = registerDevtoolsCache('fetch', { size: 0 });
const releaseStore = registerDevtoolsStore('cart', {});
const releaseApp = registerApp('main', {});
const caches: ReadonlyMap<string, unknown> = getRegisteredCaches();
const stores: ReadonlyMap<string, unknown> = getRegisteredStores();
const apps: ReadonlyMap<string, unknown> = getRegisteredApps();
releaseCache();
releaseStore();
releaseApp();

// Hook نسخه‌دار:
assertHookVersion(hook.version);
const releaseHook = hook.on('signal:create', (signalInfo) => { void signalInfo.id; });
releaseHook();

// گراف محلی:
const local = new RuntimeGraph();
local.addSignal('count', { name: 'count', value: 1 });
local.addSignal('legacy', 'legacy', 2);
local.addEffect('fx', ['count']);
local.addDirective('text', {
  directiveType: 'zen-text',
  elementSelector: '#count',
  expression: '$count',
});
local.addDom('dom', 'h1');
local.recordRead('count', 'fx');
local.recordWrite('fx', 'text');
local.recordDomUpdate('text', 'dom');
const localGraph: GraphSnapshot = local.getGraph();
local.removeNode('dom');
local.clear();

// گراف سراسری:
runtimeGraph.addSignal('global-count', { name: 'global-count', value: 0 });
recordRead('global-count', 'fx');
const globalGraph: GraphSnapshot = getRuntimeGraph();
clearRuntimeGraph();

clearDevtoolsRegistry();
installation.dispose();

const node: GraphNode | undefined = localGraph.nodes[0];
export const summary = {
  resolved,
  id,
  change,
  timeline,
  signals,
  info,
  caches,
  stores,
  apps,
  localGraph,
  globalGraph,
  node,
  hookVersion: DEVTOOLS_HOOK_VERSION,
  defaults: DEVTOOLS_CORE_DEFAULTS,
  schema: devtoolsCoreOptionsSchema,
  extra: [] as Cleanup[],
};
```

## گزینه‌ها (`DevtoolsCoreOptions`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `enabled` | `boolean` | `true` (یا `__ZENITH_DEV__ !== false` اگر صریح داده نشود) | فعال بودن ردیابی؛ `false` ⇒ no-op |
| `maxTimelineEntries` | `number` (int ≥ 1) | `1000` | سقف طول Timeline |
| `redact` | `string[]` | `['token', 'password', 'authorization', 'secret', 'cookie']` | کلیدهایی که در مقادیر آبجکت پوشانده می‌شوند |
| `sampleRate` | `number` (۰..۱) | `1` | نرخ نمونه‌برداری تغییرات |
| `captureValues` | `boolean` | `true` | ذخیرهٔ مقدار کامل یا خلاصهٔ نوع/اندازه |

`DEVTOOLS_CORE_DEFAULTS` فریز است؛ `devtoolsCoreOptionsSchema` از `@zenith/schema` است و `resolveDevtoolsCoreOptions(opts?)` گزینه‌ها را حل می‌کند.

## نصب و چرخهٔ عمر

```ts
installDevtoolsCore(opts?: DevtoolsCoreOptions): Disposable
```

- در SSR (یا `enabled: false`) نصب no-op است و `dispose` خالی برمی‌گردد.
- چند نصب زنده می‌توانند hook را به اشتراک بگذارند؛ dispose نصب قدیمی‌تر، hook مورد استفادهٔ نصب دیگر را حذف نمی‌کند.
- تنظیمات سطح realm است؛ هر نصب dispose مستقل خودش را نیاز دارد.
- `assertHookVersion(version, expected = DEVTOOLS_HOOK_VERSION)` ناسازگاری نسخه را `ZEN-2401` می‌کند.

## رجیستری Signal و Timeline

| نماد | امضا | توضیح |
|---|---|---|
| `hook` | `ZenithDevtoolsCoreHook` | `{ version, emit(event, payload), on(event, handler) => Cleanup }` |
| `registerSignal` | `<T>(sig: UntypedSignal<T>, name?: string) => string` | ثبت و برگشت شناسهٔ `sig-N` (در نبود ردیابی `''`) |
| `nameSignal` | `<T>(sig: UntypedSignal<T>, name: string) => void` | نام‌گذاری سیگنال |
| `recordStateChange` | `<T>(sig, oldValue, newValue) => StateChange \| undefined` | ثبت تغییر در Timeline (با اعمال `sampleRate`/`redact`)؛ در حین restore ثبت نمی‌شود |
| `getAllSignals` | `() => SignalInfo[]` | فهرست سیگنال‌های ثبت‌شده |
| `getSignalInfo` | `(id: string) => SignalInfo \| undefined` | اطلاعات یک سیگنال |
| `getTimeline` | `(limit?: number) => StateChange[]` | رخدادهای Timeline (اختیاری محدود به `limit`) |
| `getStateTimeline` | alias `getTimeline` | — |
| `onStateChange` | `(cb: (change: StateChange) => void) => Cleanup` | اشتراک زندهٔ تغییرات |
| `clearRegistry` / `clearDevtoolsRegistry` | `() => void` | پاک‌سازی رجیستری |

انواع:
- `UntypedSignal<T> = { get(): T; peek?(): T; subscriberCount?: number }` — نمای فقط‌خواندنی برای بازرسی، نه ادعای `Signal` قابل‌نوشتن.
- `SignalInfo = { id, name?, value, subscriberCount, computed, createdAt, signalRef }`
- `StateChange = { id, signalId, signalName?, oldValue, newValue, timestamp }`
- `Snapshot = { version, timestamp, signals: Record<string, { name?, value }>, timelineLength }`

## Time-travel

| نماد | امضا | توضیح |
|---|---|---|
| `snapshot` | `() => Snapshot` | عکس فوری از سیگنال‌های زنده |
| `restore` | `(input: unknown) => void` | اعتبارسنجی و بازگردانی Snapshot؛ شکل نامعتبر ⇒ `ZEN-2402`؛ setterهای readonly/ناموجود رد می‌شوند |
| `replay` | `(from: number, to: number, opts?: { speed?: number }) => Promise<void>` | بازپخش رخدادهای Timeline بازهٔ `[from, to]` با سرعت `speed` (پیش‌فرض ۱، باید عدد متناهی > 0 باشد) |

- `restore` شکل Snapshot را اعتبارسنجی می‌کند نه دامنهٔ مقدار هر `Signal<T>` را؛ نوشتن در حین time-travel مرز پویای مالکیت فراخوان است.
- `replay` با token و epoch محافظت می‌شود؛ reset بازپخش خواب‌رفته را باطل می‌کند و هم‌پوشانی نمی‌تواند capture را زودهنگام از mute خارج کند.

## گراف زمان اجرا (`RuntimeGraph`)

```ts
new RuntimeGraph()
```

| عضو | امضا | توضیح |
|---|---|---|
| `addSignal` | `(id, options: GraphSignalOptions)` یا `(id, name, value)` | افزودن گره signal (`{ name?, value? }`) |
| `addEffect` | `(id: string, deps?: string[]) => void` | افزودن گره effect با وابستگی‌ها |
| `addDirective` | `(id, options: GraphDirectiveOptions)` | افزودن گره directive (`{ directiveType, elementSelector, expression? }`) |
| `addDom` | `(id: string, domTag: string) => void` | افزودن گره DOM |
| `recordRead` | `(signalId, effectId) => void` | یال `read-by` |
| `recordWrite` | `(effectId, directiveId) => void` | یال `drives` |
| `recordDomUpdate` | `(directiveId, nodeId) => void` | یال `updates` |
| `removeNode` | `(id: string) => void` | حذف گره و یال‌های متصل |
| `getGraph` | `() => GraphSnapshot` | `{ nodes, edges, generatedAt, counts }` (کپی) |
| `clear` | `() => void` | پاک‌سازی کامل |

سقف هر نوع گره `500` است (`MAX_NODES_PER_TYPE`)؛ تغییر نوع یک id داده/یال‌های قدیمی را حذف می‌کند و شناسهٔ یال‌ها با `|` در idهای کاربر تصادم نمی‌کند.

| نماد سراسری | توضیح |
|---|---|
| `runtimeGraph` / `graph` | نمونهٔ سراسری realm (تحت سیاست SSR/explicit-disable) |
| `getRuntimeGraph` / `getDependencyGraph` | `GraphSnapshot` سراسری |
| `clearRuntimeGraph` / `clearDependencyGraph` | پاک‌سازی گراف سراسری |
| `recordRead` / `recordWrite` / `recordDomUpdate` | ثبت یال روی گراف سراسری |
| `DependencyGraph` | نام مستعار `RuntimeGraph` |

انواع: `GraphNodeType = 'signal' \| 'effect' \| 'directive' \| 'dom'`، `GraphEdgeType = 'read-by' \| 'drives' \| 'updates'`، `GraphNode = { id, type, label, value?, deps?, directiveType?, elementSelector?, expression?, domTag?, createdAt }`، `GraphEdge = { from, to, type }`.

## رجیستری پنل‌ها

| نماد | امضا | توضیح |
|---|---|---|
| `registerDevtoolsCache` | `(name: string, cache: unknown) => Cleanup` | ثبت کش در پنل devtools |
| `getRegisteredCaches` | `() => ReadonlyMap<string, unknown>` | کپی نگاشت کش‌ها |
| `registerDevtoolsStore` | `(name: string, store: unknown) => Cleanup` | ثبت store |
| `getRegisteredStores` | `() => ReadonlyMap<string, unknown>` | کپی نگاشت storeها |
| `registerApp` | `(name: string, app: unknown) => Cleanup` | ثبت App |
| `getRegisteredApps` | `() => ReadonlyMap<string, unknown>` | کپی نگاشت Appها |
| `registerCache` | منسوخ (`ZEN-DEPR-042`) | جانشین: `registerDevtoolsCache` |
| `registerStore` | منسوخ (`ZEN-DEPR-043`) | جانشین: `registerDevtoolsStore` |

در scope SSR، ثبت/خواندن پنل‌ها no-op است و Cleanup مشترک خالی برمی‌گردد (closure مربوط به درخواست نگه داشته نمی‌شود).

## خطاها و هشدارها

| کد | معنا |
|---|---|
| `ZEN-2401` | عدم تطابق نسخهٔ hook (`assertHookVersion`) |
| `ZEN-2402` | Snapshot نامعتبر در `restore` |
| `ZEN-DEPR-042` | `registerCache` منسوخ (جانشین: `registerDevtoolsCache`) |
| `ZEN-DEPR-043` | `registerStore` منسوخ (جانشین: `registerDevtoolsStore`) |

## مستندات مرتبط

- [`@zenith/state`](../state/README.md) — `setSignalObserver` و signalها
- [`@zenith/dependency-graph`](../dependency-graph/README.md) — گراف وابستگی‌های سطح بالاتر
- [`@zenith/devtools`](../devtools/README.md) — پنل و یکپارچه‌سازی DevTools
- [`@zenith/schema`](../schema/README.md) — `devtoolsCoreOptionsSchema`
- [README ریشه](../../README.md)

## مجوز

MIT
