# @zenith/charts

نمودارهای SVG واکنشی و بدون وابستگی بیرونی (لایهٔ L2، `#169`): `line`، `area`، `bar`، `pie`، `scatter`.

- رندر SVG ایستا برای SSR و کلاینت (`renderChartSvg`) با خروجی یکسان.
- کارخانهٔ واکنشی `createChart(el, options)` که با تغییر سیگنال داده یا `update()` دوباره رندر می‌شود.
- جدول متنی جایگزین برای screen reader (`a11yTable`، پیش‌فرض روشن) و `role="img"` + `aria-label`.
- احترام به `prefers-reduced-motion` برای انیمیشن‌ها.

## نصب و ورود

```bash
npm install @zenith/charts
```

```ts
import {
  createChart, renderChartSvg, prefersReducedMotion,
  chartOptionsSchema, DEFAULTS,
  type Chart, type ChartOptions, type ChartRow, type ChartSeries, type ChartType,
} from '@zenith/charts';
```

## شروع سریع (SSR / رشتهٔ ایستا)

```ts test
import { renderChartSvg, type ChartOptions } from '@zenith/charts';

const data = [
  { month: 'فروردین', sales: 120, cost: 80 },
  { month: 'اردیبهشت', sales: 150, cost: 95 },
];
const options: ChartOptions = {
  type: 'bar',
  data,
  x: 'month',
  y: ['sales', 'cost'],
  title: 'فروش ماهانه',
  height: 320,
};
export const svg = renderChartSvg(options, data);
export const ok = svg.includes('role="img"') && svg.includes('aria-label="فروش ماهانه"');
```

## شروع سریع (کلاینت / واکنشی)

```ts test
import { signal } from '@zenith/state';
import { createChart } from '@zenith/charts';

export function mountChart(el: HTMLElement) {
  const data = signal([
    { x: 1, y: 10 },
    { x: 2, y: 25 },
    { x: 3, y: 18 },
  ]);
  const chart = createChart(el, { type: 'line', data, x: 'x', y: 'y', title: 'روند' });

  chart.update([{ x: 1, y: 5 }]); // رندر مجدد
  const dataUrl = chart.toImage(); // data:image/svg+xml;charset=utf-8,…
  chart.resize();
  chart.dispose(); // توقف effect و خالی کردن عنصر
  return dataUrl;
}
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createChart` | `(el: HTMLElement, options: ChartOptions) => Chart` | ساخت نمودار واکنشی درون `el` (خروجی SVG + جدول a11y) |
| `renderChartSvg` | `(options: ChartOptions, data: ChartRow[]) => string` | رندر SVG ایستا (بدون DOM/`document`) |
| `chartOptionsSchema` | `defineOptions<ChartOptions>` | اسکیمای اعتبارسنجی گزینه‌ها از `@zenith/schema` |
| `DEFAULTS` | `Readonly<{…}>` | پیش‌فرض‌های منجمد (جدول زیر) |
| `prefersReducedMotion` | `() => boolean` | بازصادرشده از `@zenith/shared` |
| `processChart` | `(el, expr, context) => () => void` | پردازشگر دایرکتیو `zen-chart` |

### `Chart` (شیء برگشتی `createChart`)

| عضو | نوع | توضیح |
|---|---|---|
| `update(data)` | `(data: ChartRow[]) => void` | جایگزینی داده و رندر مجدد |
| `resize()` | `() => void` | رندر مجدد با ابعاد فعلی |
| `toImage()` | `() => string` | خروجی `data:image/svg+xml;charset=utf-8,…` |
| `dispose()` | `() => void` | توقف effect و خالی کردن `el` (همچنین `Symbol.dispose`) |

## گزینه‌های `ChartOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `type` | `'line' \| 'area' \| 'bar' \| 'pie' \| 'scatter'` | — (اجباری) | نوع نمودار |
| `data` | `ChartRow[] \| ReadonlySignal<ChartRow[]>` | — (اجباری) | ردیف‌ها؛ اگر سیگنال باشد، تغییر آن رندر مجدد را خودکار می‌کند |
| `x` | `string` | — (اجباری) | کلید ستون محور X؛ نبودن آن در ردیف ⇒ ایندکس ردیف |
| `y` | `string \| string[]` | — (اجباری) | کلید(های) مقدار؛ چند کلید ⇒ چند سری |
| `series` | `ChartSeries[]` | از روی `y` ساخته می‌شود | `{ key, label?, color? }` برای نام/رنگ هر سری |
| `width` | `number` | `480` | عرض `viewBox` (خروجی `width="100%"` با `preserveAspectRatio`) |
| `height` | `number` | `300` | ارتفاع SVG |
| `legend` | `boolean` | `true` | نمایش legend (برای `pie` نمایش داده نمی‌شود) |
| `tooltip` | `boolean` | `true` | tooltip بومی با `<title>` داخل عناصر |
| `animate` | `boolean` | `true` | انیمیشن (فقط اگر `prefers-reduced-motion` فعال نباشد) |
| `a11yTable` | `boolean` | `true` | جدول متنی جایگزین در `createChart` |
| `locale` | `string` | `'en-US'` | locale قالب‌بندی اعداد (`Intl.NumberFormat`) |
| `title` | `string` | `'Chart'` | برای `aria-label` |
| `colors` | `string[]` | پالت داخلی ۸رنگی | رنگ سری‌ها/برش‌ها (`#4f7cff`, `#34a853`, `#f9a825`, `#d93025`, `#9c27b0`, `#00bcd4`, `#ff7043`, `#607d8b`) |

`DEFAULTS` شامل `height: 300`، `width: 480`، `legend: true`، `tooltip: true`، `animate: true`، `a11yTable: true`، `locale: 'en-US'` است.

## دایرکتیو `zen-chart`

```html test
<div zen-chart="$data"
     zen-chart-type="bar"
     zen-chart-x="month"
     zen-chart-y="sales,cost"
     zen-chart-height="320"
     zen-chart-width="600"
     zen-chart-legend="true"
     zen-chart-aria-label="فروش ماهانه"
     zen-chart-options='{"locale":"fa-IR"}'></div>
```

| attribute | رفتار |
|---|---|
| `zen-chart="dataExpr"` | نام کلید state (با یا بدون `$`) که آرایه یا سیگنال آرایه است؛ در غیر این صورت داده خالی |
| `zen-chart-type` | یکی از پنج نوع؛ مقدار ناشناخته ⇒ `line` |
| `zen-chart-x` | کلید محور X (پیش‌فرض `x`) |
| `zen-chart-y` | یک کلید یا کلیدها با کاما (پیش‌فرض `y`) |
| `zen-chart-height` / `zen-chart-width` | ابعاد عددی |
| `zen-chart-legend` | فقط مقدار `"false"` آن را خاموش می‌کند |
| `zen-chart-aria-label` | عنوان نمودار؛ ترتیب خواندن (DEC-060): `zen-chart-aria-label` ← `aria-label` استاندارد ← `'Chart'` (مقادیر خالی/فقط فاصله نادیده گرفته می‌شوند) |
| `zen-chart-options` | JSON از گزینه‌های اضافهٔ `ChartOptions` |

JSON نامعتبر در `zen-chart-options` توسط `parseJsonAttr` با خطای `ZEN-1003` مدیریت می‌شود. مقدار برگشتی پردازشگر `Cleanup` است که `chart.dispose()` را صدا می‌زند.

## دسترس‌پذیری

- SVG ریشه دارای `role="img"` و `aria-label` از `title` است. در `zen-chart` اگر `zen-chart-aria-label` نباشد، `aria-label` استاندارد عنصر (مثل `aria-label="فروش ماهانه"`) به‌عنوان `title` استفاده می‌شود و فقط در نبود هر دو، `'Chart'` می‌آید (DEC-060).
- `createChart` جدول متنی جایگزین (`a11yTable`) را زیر SVG تزریق می‌کند تا داده برای screen reader قابل‌خواندن باشد.
- tooltipها با `<title>` بومی داخل نقاط/ستون‌ها ساخته می‌شوند.
- انیمیشن‌ها با `prefers-reduced-motion` غیرفعال می‌شوند.
