# @zenith/store

State سراسری شبیه Pinia — storeهای تعریف‌شده با state واکنش‌گرا (deep proxy درجا)، getterهای `Computed<T>`، actionها با hookهای `$onAction`، persist اختیاری، پلاگین‌ها و رجیستری scopeدار (#118, #127, #145).

- `defineStore(id, definition)` یک factory برمی‌گرداند؛ اولین فراخوانی نمونه را می‌سازد و در رجیستری ثبت می‌کند و فراخوانی‌های بعدی همان نمونه را برمی‌گردانند.
- `state` یک deep proxy درجا است (تغییر nested هم reactive است)؛ جایگزینی کل `store.state = ...` با خطای توسعه‌دهنده رد می‌شود — از `$patch` یا actionها استفاده کنید.
- getterها شیء `Computed<T>` هستند: خواندن با `store.<getter>.get()`؛ فقط `this.getters.<getter>` داخل actionها unwrap می‌شود.
- `$subscribe(cb, { immediate? })` پس از هر mutation با همان شیء state صدا زده می‌شود؛ `$onAction(cb)` پیش از اجرای هر action با `{ name, store, args, after(fn), onError(fn) }` (برای actionهای async، `after`/`onError` پس از settle صدا زده می‌شوند).
- `dispose()` (و `__dispose__` و `Symbol.dispose` در صورت وجود) همهٔ computed/state signalها، اشتراک‌ها و پلاگین‌ها را آزاد می‌کند و ثبت رجیستری را برمی‌دارد.

## نصب و ورود

```bash
npm install @zenith/store
```

```ts
import {
  defineStore,
  registerStore, getStore, hasStore, listStores, unregisterStore, clearStores,
  persistStore, useStorePlugin, DEFAULTS,
  type Store, type StoreBase, type StoreDefinition, type StoreContext,
  type StorePersistOptions, type StorePersistStorage, type StoreActionContext, type StorePlugin,
} from '@zenith/store';
```

## شروع سریع

```ts test
import {
  defineStore,
  persistStore,
  useStorePlugin,
  getStore,
  hasStore,
  listStores,
  unregisterStore,
  DEFAULTS,
  type StorePersistStorage,
} from '@zenith/store';

// پیاده‌سازی storage دلخواه (localStorage / حافظه)
const memoryStorage: StorePersistStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

// پلاگین سراسری: روی همهٔ storeهای ساخته‌شده در همین App نصب می‌شود
const stopPlugin = useStorePlugin(({ store }) => {
  const off = store.$subscribe((state) => {
    void state;
  });
  return off; // cleanup هنگام dispose
});

interface CartState {
  items: string[];
  coupon: string | null;
}

const useCart = defineStore('cart', {
  state: (): CartState => ({ items: [], coupon: null }),
  getters: {
    count: (s: CartState) => s.items.length,
  },
  actions: {
    add(item: string) {
      this.state.items.push(item);
    },
    async checkout(): Promise<number> {
      const total = this.getters.count; // داخل actionها unwrap می‌شود
      return total;
    },
  },
  persist: {
    key: 'app:cart',
    storage: memoryStorage,
    version: 1,
    omit: ['coupon'],
    migrate: (raw, oldVersion) => {
      void oldVersion;
      return (raw && typeof raw === 'object' ? raw : { items: [], coupon: null }) as CartState;
    },
  },
});

const cart = useCart(); // singleton
cart.add('book');
const count: number = cart.count.get();
const same = useCart() === cart;

cart.$patch({ coupon: 'WELCOME', items: ['book', 'pen'] });
const offSubscribe = cart.$subscribe((state) => {
  void state.items.length;
}, { immediate: true });
const offAction = cart.$onAction(({ name, after, onError }) => {
  void name;
  after((result) => {
    void result;
  });
  onError((error) => {
    void error;
  });
});
offSubscribe();
offAction();

// رجیستری
const registered: boolean = hasStore('cart');
const found = getStore('cart');
const names: string[] = listStores();
void found;
void names;

// persist دستی روی یک store موجود
const stopPersist = persistStore(cart, { key: 'manual:cart', storage: memoryStorage, pick: ['items'] });
stopPersist();

// پاک‌سازی
cart.$reset();
unregisterStore('cart');
stopPlugin();
cart.dispose();

export const defaults = DEFAULTS; // { version: 1, debounceMs: 200, encrypt: false }
export { count, same, registered };
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `defineStore` | `<S, G, A>(id: string, def: StoreDefinition<S, G, A>) => () => Store<S, G, A>` | تعریف factory؛ نمونهٔ ساخته‌شده در رجیستری با نام `id` ثبت می‌شود و در صورت تکراری بودن، نمونهٔ قبلی برگردانده می‌شود (خطای ثبت، store را dispose می‌کند) |
| `registerStore` | `<S, G, A>(name: string, store: Store<S, G, A>) => () => void` | ثبت مستقیم در رجیستری؛ cleanup idempotent برمی‌گرداند (#118) |
| `getStore` | `<S = unknown, G = never, A = never>(id: string) => Store<S, G, A> \\| undefined` | واکشی از رجیستری (بدون generic، state `unknown` است) |
| `hasStore` | `(name: string) => boolean` | آیا store با این نام ثبت شده است |
| `listStores` | `() => string[]` | نام همهٔ storeهای ثبت‌شده |
| `unregisterStore` | `(name: string) => boolean` | dispose و حذف از رجیستری؛ `false` اگر وجود نداشت |
| `clearStores` | `() => void` | **منسوخ** (`ZEN-DEPR-059`) → `resetForTesting()` از `@zenith/testing` (#118) |
| `persistStore` | `<S, G, A>(store: Store<S, G, A>, options?: StorePersistOptions<S>) => () => void` | بازگردانی اولیه از storage + ذخیره در هر تغییر؛ cleanup را برمی‌گرداند |
| `useStorePlugin` | `(plugin: StorePlugin) => () => void` | ثبت پلاگین برای همهٔ storeهایی که بعداً در همین scopeٔ App ساخته می‌شوند؛ تابع آزادسازی برمی‌گرداند |
| `DEFAULTS` | `Readonly<{ version: 1, debounceMs: 200, encrypt: false }>` | پیش‌فرض‌های منجمد (`StorePersistOptions` — جدول پایین) |

### `StoreDefinition<S, G, A>` (`defineStore`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `state` | `() => S` | — (اجباری) | تابع بازگرداندن state اولیه (برای `$reset`) |
| `getters` | `G & ThisType<StoreContext<S, G, A>>` | — | computedها؛ در تعریف `(state) => value` و در دسترسی از بیرون `store.<getter>.get()` |
| `actions` | `A & ThisType<StoreContext<S, G, A>>` | — | متدها؛ `this` دارای `state` (proxy)، `getters` (unwrapشده) و `actions` است |
| `persist` | `boolean \\| StorePersistOptions<S>` | — (خاموش) | `true` یا گزینه‌های persist (#127) |

### اعضای `Store<S, G, A>` (نوع `StoreBase` + اعضای تایپ‌دار)

| عضو | امضا | توضیح |
|---|---|---|
| `$name` / `$id` | `readonly string` | نام یکتای store در رجیستری (هر دو برابر `id`) |
| `state` | `S` (getter) | proxy واکنش‌گرای state؛ خواندن آن version signal را track می‌کند؛ مقداردهی رد می‌شود |
| `_signal` / `_versionSignal` | `Signal<S>` / `Signal<number>` | signal خام state و signal نسخه (هر mutation یکی زیاد می‌کند) |
| `$reset()` | `() => void` | ساخت state تازه از `def.state()` و جایگزینی درجا (کلیدهای قبلی حذف و کلیدهای عادی/Symbol کپی می‌شوند) |
| `$patch(partial)` | `(partial: Partial<S>) => void` | ادغام سطحی؛ برای آبجکت‌های plain تودرتو ادغام بازگشتی (deep merge) انجام می‌شود |
| `$subscribe(cb, options?)` | `(cb: (state: S) => void, options?: { immediate?: boolean }) => () => void` | اشتراک تغییرات state؛ cleanup idempotent |
| `$onAction(cb)` | `(cb: (ctx: StoreActionContext<S, G, A>) => void) => () => void` | شنود فراخوانی actionها؛ `ctx = { name, store, args, after(fn), onError(fn) }` |
| `use(plugin)` | `(plugin: StorePlugin<S, G, A>) => () => void` | نصب پلاگین روی این store؛ cleanup برمی‌گرداند |
| `dispose()` | `() => void` | پاکسازی کامل (idempotent) |
| `__dispose__()` | `() => void` | نام سازگاری برای `dispose` |
| `<getter>` | `Computed<R>` | هر getter به‌صورت `Computed` نصب می‌شود |
| `<action>` | `(...args) => ReturnType` | هر action با پشتیبانی `$onAction` |

### گزینه‌های `StorePersistOptions<S>` (`persist` / `persistStore`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `key` | `string` | `` `zenith:store:${store.$name || 'default'}` `` | کلید ذخیره‌سازی |
| `storage` | `StorePersistStorage` | `globalThis.localStorage` وگرنه حافظهٔ درون‌scope (Map) | پیاده‌سازی با `getItem`/`setItem` و `removeItem?` |
| `version` | `number` | `1` | نسخهٔ payload (`{ __zenithVersion, state }`) |
| `migrate` | `(persistedState: unknown, oldVersion: number) => S` | — | وقتی نسخهٔ ذخیره‌شده با `version` فرق کند صدا زده می‌شود؛ ورودی `unknown` است و باید narrow/اعتبارسنجی شود |
| `pick` | `Array<keyof S & string>` | — | فقط این فیلدها ذخیره می‌شوند (اولویت بر `omit`) |
| `omit` | `Array<keyof S & string>` | — | این فیلدها ذخیره نمی‌شوند |

**رفتار persist:** در ساخت، مقدار ذخیره‌شده خوانده و (در صورت وجود) با `$patch(filterState(restored))` بازیابی می‌شود؛ JSON خراب یا خطای quota بی‌صدا نادیده گرفته می‌شود. در هر اعلان `$subscribe`، payload به‌صورت هم‌زمان نوشته می‌شود (بدون debounce و رمزنگاری؛ `debounceMs` و `encrypt` در `DEFAULTS` اعلام شده‌اند اما در `StorePersistOptions` فعلی تعریف/پیاده‌سازی نشده‌اند). در نبود `localStorage`، حافظهٔ fallback به scope همان App تعلق دارد و بین درخواست‌های SSR مشترک نیست؛ با storage صریح/مرورگری، کلید مشترک است و برای چند اپ مستقل باید کلیدهای جدا بدهید.

### `StorePlugin`

```ts
type StorePlugin<S, G, A> = (context: {
  name: string;
  store: Store<S, G, A>;
  options: StoreDefinition<S, G, A>;
}) => void | (() => void);
```

تابع برگشتی (در صورت وجود) هنگام `dispose` یا آزادسازی plugin اجرا می‌شود. `useStorePlugin` پلاگین را برای storeهای ساخته‌شدهٔ بعدی در همان scope ثبت می‌کند و در `resetForTesting()`/`clearStores` پاک می‌شود.

## دایرکتیوها / markup

```html test
<div zen-store="cart" zen-text="$cart.count"></div>
```

> runtime به‌صورت خودکار `zen-store` را dispatch نمی‌کند؛ در صورت نیاز آن را با `registerLazyDirective` یا فراخوانی مستقیم پردازشگر وصل کنید.

## نکات

- مقادیر میزبان‌دار مثل `Date`/`Map`/`Set`/نمونه‌های کلاس opaque هستند؛ برای اطلاع‌رسانی به مشترک‌ها آن‌ها را جایگزین کنید.
- `$reset` و `$patch` هر دو reactive هستند و `versionSignal` را افزایش می‌دهند.
- `getStore` بدون generic، state را `unknown` می‌دهد؛ genericها را صریح بدهید.

## مستندات مرتبط

- [ARCHITECTURE.md §۴](../../ARCHITECTURE.md)
- [`@zenith/state`](../state/README.md)
- [`@zenith/storage`](../storage/README.md)
- [`@zenith/testing`](../testing/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT
