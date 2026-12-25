# @zenith/virtual-list

رندر فهرست‌های بزرگ (۱۰٬۰۰۰+ آیتم) با windowing — فقط آیتم‌های داخل viewport به‌همراه `overscan` در DOM می‌مانند؛ اندازهٔ آیتم ثابت یا پویا، عمودی/افقی (با پشتیبانی RTL در افقی). کنترلر خودش spacer و لایهٔ محتوا را داخل `container` می‌سازد و listener/observerها را مدیریت می‌کند.

- فقط یک مسیر پیاده‌سازی: `createVirtualList`؛ `processVirtualList` صرفاً wrapper منسوخ دایرکتیو `zen-virtual-list` روی همان موتور است (#47، `ZEN-DEPR-001`).
- callbackهای کاربر (`itemSize` تابعی، `renderItem`، `getItemKey`، `onScroll`، `onVisibleRangeChange`) داخل `untrack` اجرا می‌شوند تا وابستگی اثر نسازند؛ تنها وابستگی reactive، خودِ `items` signal است.
- کلاس‌های CSS ساخته‌شده: `.zen-virtual-list-spacer` (`aria-hidden="true"`، فضای اسکرول کل) و `.zen-virtual-list-content` (لایهٔ absolute آیتم‌ها). اگر `position` کانتینر `static` باشد به `relative` و `overflow` به `auto` تغییر می‌کند.

## نصب و ورود

```bash
npm install @zenith/virtual-list
```

```ts
import {
  createVirtualList,
  processVirtualList,
  virtualListConfigToOptions,
  DEFAULTS,
  type VirtualListOptions,
  type VirtualListApi,
  type VirtualItem,
  type VirtualListDirection,
  type ScrollInfo,
  type ScrollAlignment,
  type VirtualItemSize,
  type VirtualListState,
  type VirtualListConfig,
  type VirtualRange,
  type VirtualListController,
} from '@zenith/virtual-list';
```

## شروع سریع

```ts test
import {
  createVirtualList,
  virtualListConfigToOptions,
  DEFAULTS,
  type VirtualItem,
  type VirtualListApi,
  type VirtualListConfig,
} from '@zenith/virtual-list';
import { signal } from '@zenith/state';

interface Row {
  id: number;
  title: string;
}

export function mountList(container: HTMLElement): VirtualListApi<Row> {
  const rows = signal<Row[]>(
    Array.from({ length: 10_000 }, (_, id) => ({ id, title: `Row ${id}` })),
  );

  const list = createVirtualList<Row>({
    container,
    items: rows,
    itemSize: 40, // عدد ثابت یا (item, index) => number برای ارتفاع پویا
    overscan: 6,
    direction: 'vertical',
    getItemKey: (row) => row.id,
    renderItem: (row, index) => {
      const el = document.createElement('div');
      el.textContent = `${index}: ${row.title}`;
      return el;
    },
    onScroll: (info) => {
      void info.offset;
      void info.viewportSize;
      void info.totalSize;
      void info.direction;
    },
    onVisibleRangeChange: (start, end) => {
      void start;
      void end;
    },
  });

  list.scrollToIndex(100, 'center');
  list.scrollToOffset(0);
  const state = list.getState(); // { start, end, totalSize, offset }
  void state.start;
  void state.totalSize;
  list.invalidateMeasurements(500);
  list.remeasure();
  list.refresh();
  const visible: readonly VirtualItem<Row>[] = list.visibleItems.get();
  void visible;
  rows.set([]); // signal آیتم‌ها به‌صورت reactive به‌روزرسانی می‌شود
  return list;
}

const legacy: VirtualListConfig = {
  itemHeight: 48,
  buffer: 4,
  dynamicHeights: false,
  direction: 'vertical',
  animateMount: null,
  animateUnmount: null,
};
export const bespoke = virtualListConfigToOptions<Row, { items: Row[]; container: HTMLElement }>(
  legacy,
  { items: [], container: document.body },
);
export const defaults = DEFAULTS; // { itemHeight: 40, overscan: 3, direction: 'vertical' }
```

```html test
<ul zen-virtual-list="$rows" zen-key="row.id" zen-item-height="40" zen-buffer="5">
  <li zen-text="$row.title"></li>
</ul>
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createVirtualList` | `<T>(options: VirtualListOptions<T>) => VirtualListApi<T>` | ساخت کنترلر مستقل؛ در نبود `document` خطای توسعه‌دهنده می‌دهد |
| `processVirtualList` | `(el, listExpr, context, processChildren, disposes) => VirtualListController` | **منسوخ** (`ZEN-DEPR-001`) — پردازشگر دایرکتیو `zen-virtual-list`؛ در SSR همهٔ آیتم‌ها را بدون مجازی‌سازی رندر می‌کند |
| `virtualListConfigToOptions` | `<T, B>(config: VirtualListConfig, base: B) => B & { itemSize, overscan, direction }` | پل `VirtualListConfig` قدیمی به options موتور؛ `dynamicHeights: true` ⇒ `itemSize` تابعی؛ `buffer` ⇒ `overscan`؛ فیلدهای `animateMount`/`animateUnmount` به موتور منتقل نمی‌شوند |
| `DEFAULTS` | `Readonly<{ itemHeight: 40, overscan: 3, direction: 'vertical' }>` | پیش‌فرض‌های منجمد (`#53`) — جدول پایین |
| `VirtualRange` | `{ start: number; end: number }` | بازهٔ آیتم‌ها |
| `VirtualListController` | — | قرارداد کنترلر قدیمی wrapper دایرکتیو |

### `VirtualListApi<T>` (خروجی `createVirtualList`)

| عضو | امضا | توضیح |
|---|---|---|
| `items` | `ReadonlySignal<T[]>` | signal (یا آرایهٔ پوشانده‌شده) آیتم‌ها |
| `visibleItems` | `ReadonlySignal<VirtualItem<T>[]>` | آیتم‌های mountشده `{ item, index, offset }` |
| `scrollToIndex` | `(index: number, align?: 'start' \\| 'center' \\| 'end') => void` | اسکرول به آیتم؛ index خارج از بازه نادیده گرفته می‌شود؛ `align` پیش‌فرض `'start'` |
| `scrollToOffset` | `(offset: number) => void` | اسکرول به offset (clamp به بازهٔ مجاز؛ در افقی RTL منفی اعمال می‌شود) |
| `refresh` | `() => void` | علامت‌گذاری offsetها کثیف و به‌روزرسانی فوری بازهٔ نمایان |
| `invalidateMeasurements` | `(key?: string \\| number) => void` | پاک‌کردن اندازهٔ کش‌شدهٔ یک کلید (یا همه) |
| `remeasure` | `() => void` | اندازه‌گیری مجدد نودهای mountشده با `getBoundingClientRect()` |
| `getState` | `() => VirtualListState` | `{ start, end, totalSize, offset }` — بازهٔ جاری (نه مقدار اولیهٔ -۱) |
| `dispose` | `() => void` | حذف listener/observerها، آزادسازی effect و حذف نودهای آیتم/spacer/content (idempotent) |

### گزینه‌های `VirtualListOptions<T>` (`createVirtualList`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `items` | `T[] \\| Signal<T[]>` | — (اجباری) | آرایه یا signal آیتم‌ها (از `@zenith/state`) |
| `itemSize` | `number \\| ((item: T, index: number) => number)` | — (اجباری در تایپ؛ fallback اجرایی `itemHeight ?? 40`) | اندازهٔ ثابت یا تابعی؛ اگر تابعی/پویا باشد و `direction` افقی، از اندازه‌گیری DOM استفاده می‌شوند |
| `container` | `HTMLElement \\| string` | — (اجباری) | عنصر یا selector کانتینر اسکرول |
| `renderItem` | `(item: T, index: number) => HTMLElement` | — (اجباری) | ساخت نود هر آیتم نمایان |
| `overscan` | `number` | **`5`** در کنترلر (پیش‌فرض مؤثر) | تعداد آیتم اضافه در دو طرف viewport (به پایین گرد و حداقل ۰) |
| `direction` | `'vertical' \\| 'horizontal'` | `'vertical'` | جهت اسکرول |
| `getItemKey` | `(item: T, index: number) => string \\| number` | — (پیش‌فرض: `index`) | کلید پایدار آیتم برای کش اندازه/نود |
| `onScroll` | `(info: ScrollInfo) => void` | — | `ScrollInfo = { offset, viewportSize, totalSize, direction }` |
| `onVisibleRangeChange` | `(start: number, end: number) => void` | — | هنگام تغییر بازهٔ نمایان |
| `onNodeRemoved` | `(node: HTMLElement, item: T, index: number) => void` | — | درست پیش از حذف نود آیتم از DOM |
| `onItemUpdated` | `(node: HTMLElement, item: T, index: number) => void` | — | هنگام به‌روزرسانی نود کش‌شده برای همان کلید |

> **تفاوت `DEFAULTS` و پیش‌فرض مؤثر:** `DEFAULTS` منجمد `#53` مقدار `{ itemHeight: 40, overscan: 3, direction: 'vertical' }` را اعلام می‌کند، اما `createVirtualList` در پیاده‌سازی فعلی `overscan` را با `options.overscan ?? 5` مقداردهی می‌کند. برای رفتار قطعی مقدار `overscan` را صریح بدهید.

### `VirtualListConfig` قدیمی (پارامتر `virtualListConfigToOptions`)

| فیلد | نوع | توضیح |
|---|---|---|
| `itemHeight` | `number` | ارتفاع (یا عرض) هر آیتم به پیکسل (پیش‌فرض دایرکتیو: `40`) |
| `buffer` | `number` | تعداد آیتم اضافه قبل/بعد (پیش‌فرض دایرکتیو: `5`) |
| `dynamicHeights` | `boolean` | `true` ⇒ `itemSize` تابعی تولید می‌شود |
| `direction` | `'vertical' \\| 'horizontal'` | جهت اسکرول |
| `animateMount` | `string \\| null` | نام preset انیمیشن ورود آیتم (فقط wrapper دایرکتیو) |
| `animateUnmount` | `string \\| null` | نام preset انیمیشن خروج آیتم (فقط wrapper دایرکتیو) |

### دایرکتیو `zen-virtual-list` (wrapper منسوخ)

| Attribute | پیش‌فرض | توضیح |
|---|---|---|
| `zen-virtual-list` | — | expression آرایهٔ آیتم‌ها (مثل `$items`) |
| `zen-key` | — | expression کلید آیتم (مثل `item.id`) |
| `zen-item-height` | `40` | ارتفاع آیتم به پیکسل |
| `zen-buffer` | `5` | آیتم‌های اضافه قبل/بعد |
| `zen-direction` | `vertical` | `vertical` یا `horizontal` |
| `zen-dynamic-heights` | `false` | `"true"` برای ارتفاع‌های متغیر |
| `zen-animate-mount` / `zen-animate-unmount` | — | نام preset انیمیشن mount/unmount (از `ANIMATE_PRESETS` در `@zenith/transition`) |

> استفاده از `processVirtualList` در dev یک‌بار هشدار `ZEN-DEPR-001` می‌دهد و در major بعدی حذف می‌شود (#47، سیاست #58). برای کد دست‌کاری از `createVirtualList` استفاده کنید. runtime به‌صورت خودکار `zen-virtual-list` را dispatch نمی‌کند؛ در صورت نیاز با `registerLazyDirective` یا صدا زدن مستقیم پردازشگر وصل کنید.

## مستندات مرتبط

- [docs/packages/virtual-list.md](../../docs/packages/virtual-list.md)
- [ARCHITECTURE.md §۳](../../ARCHITECTURE.md)
- [`@zenith/state`](../state/README.md)
- [`@zenith/transition`](../transition/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT
