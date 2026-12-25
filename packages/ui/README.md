# @zenith/ui

کنترلرهای Headless رابط کاربری (سطح L2) با زیرمسیرهای ESM مستقل: dialog، popover، tooltip، tabs، menu، accordion، combobox، date-picker (جاللی/میلادی)، portal و position. بدون CSS/تم و بدون کار DOM در زمان import؛ DOM، attributeها، listenerها، تایمرها و کارهای async مالک صریح دارند.

> وضعیت: بسیاری از fixtureهای keyboard/axe/مرورگر در مخزن نوشته شده‌اند اما در این محیط اجرا نشده‌اند. این README قرارداد پیاده‌سازی فعلی است، نه گواهی پذیرش APG/مرورگر/حجم باندل.

وابستگی‌ها: `@zenith/a11y`، `@zenith/errors`، `@zenith/expressions`، `@zenith/jalali`، `@zenith/schema`، `@zenith/shared`، `@zenith/transition`؛ peer: `@zenith/state ^2.0.0-rc.1`، `@zenith/scheduler ^2.0.0-rc.1`.

## ورودی‌ها

| ورودی | خروجی‌ها |
|---|---|
| `@zenith/ui` | بازصدور همهٔ کنترلرها/گزینه‌ها، `uiPlugin`، `computePosition`/`autoUpdate`/`DEFAULTS`، `createPortal`/`processPortal`، date-picker و تایپ‌ها |
| `@zenith/ui/dialog` | `createDialog`, `dialogOptions`, تایپ‌های Dialog |
| `@zenith/ui/popover` | `createPopover`, `popoverOptions`, تایپ‌های Popover |
| `@zenith/ui/tooltip` | `createTooltip`, `tooltipOptions`, تایپ‌های Tooltip |
| `@zenith/ui/tabs` | `createTabs`, `tabsOptions`, تایپ‌های Tabs |
| `@zenith/ui/menu` | `createMenu`, `menuOptions`, `createPopover` (بازصدور)، تایپ‌های Menu |
| `@zenith/ui/accordion` | `createAccordion`, `accordionOptions`, تایپ‌های Accordion |
| `@zenith/ui/combobox` | `createCombobox`, `comboboxOptions`, `ComboboxOption`, `ComboboxSource` |
| `@zenith/ui/date-picker` | `ZenDatePicker`, `ZenDatePickerBase`, `processDatePicker`, `createDatePicker`, `datePickerOptions`, تایپ‌های DatePicker |
| `@zenith/ui/portal` | `createPortal`, `processPortal`, `portalOptions`, `PortalConfig`, `PortalOptions` |
| `@zenith/ui/position` | `computePosition`, `autoUpdate`, `DEFAULTS`, `Placement`, `ComputePositionOptions` |

## ویژگی‌ها

- **کنترلر + گزینهٔ واکنشی:** هر گزینه می‌تواند مقدار یا `Readable`/signal باشد (`MaybeReactive`)؛ تغییر گزینه‌ها بدون بازسازی DOM اعمال می‌شود و مالکیت effectها با `dispose()` آزاد می‌شود.
- **اعتبارسنجی strict:** resolverهای `*Options` (ساخته‌شده با `strictUIOptions`) کلید ناشناخته/مقدار نامعتبر را پیش از دست‌کاری DOM رد می‌کنند. `resolve(input)` خروجی منجمد و `{ DEFAULTS, schema, resolve }` را دارد.
- **مالکیت App:** `uiPlugin()` همهٔ کنترلرها را به‌عنوان directiveهای App ثبت می‌کند؛ با dispose پلاگین یا App همهٔ leaseها آزاد می‌شوند. import هیچ custom element/DOM global را ثبت/خوانده نمی‌کند.
- **Escape مشترک:** فقط فعال‌ترین لایه‌ای که بستن را می‌پذیرد بسته می‌شود؛ popover داخل dialog باعث بسته شدن dialog نمی‌شود.
- **Modal/inert/scroll:** dialogهای modal پس‌زمینه را inert و اسکرول را lock می‌کنند؛ leaseها مرجع‌شماره‌ای‌اند و برای dialogهای تودرتو مستقل‌اند. dialog غیرmodal فوکوس را trap نمی‌کند.
- **موقعیت‌دهی شناور:** `computePosition` مختصات viewport را به absolute سند تبدیل می‌کند، flip/shift، alignment منطقی `-start`/`-end` سازگار با RTL و متغیرهای CSS ارائه می‌دهد. `autoUpdate` با ResizeObserver/رویدادها به‌روزرسانی می‌کند و Cleanup idempotent برمی‌گرداند.
- **Animation اختیاری:** `transition` (نام کلاس؛ پیش‌فرض از `zen-transition` عنصر) و `transitionDuration` (پیش‌فرض 300ms) با `@zenith/transition`؛ احترام به `prefers-reduced-motion: reduce`.
- **Server Components/SSR:** در سند دارای `__zenithSSR__`، plugin کنترلرهای شناور/شبکه‌ای (`popover`, `tooltip`, `menu`, `combobox`) را bind نمی‌کند؛ dialog/accordion/tabs/date-picker می‌توانند سریال شوند و هیچ focus/scroll lock سمت سرور گرفته نمی‌شود. `createPopover`/`createCombobox` در SSR open/listener شبکه‌ای ایجاد نمی‌کنند؛ portal در SSR بدون effect/observer و در جای اصلی باقی می‌ماند.
- **Lazy tabs:** `lazy: true` محتوای بازدید‌نشده را به‌صورت DOM اصلی park می‌کند، هر پنل را یک‌بار mount می‌کند و Cleanup برگشتی `mountPanel` را مالک می‌شود؛ در SSR داخل `<template data-zen-lazy-panel>` سریال می‌شود.

## نصب و ورود

```bash
npm install @zenith/ui
npm install @zenith/state @zenith/scheduler   # peerها
```

```ts
import {
  createDialog, dialogOptions,
  createPopover, popoverOptions,
  createTooltip, tooltipOptions,
  createTabs, tabsOptions,
  createMenu, menuOptions,
  createAccordion, accordionOptions,
  createCombobox, comboboxOptions,
  computePosition, autoUpdate, DEFAULTS,
  createPortal, processPortal, portalOptions,
  ZenDatePicker, ZenDatePickerBase, processDatePicker, createDatePicker, datePickerOptions,
  uiPlugin,
  type UIAppHost, type UIBindContext, type UITransitionConfig,
  type DialogConfig, type DialogOptions,
  type PopoverConfig, type PopoverOptions,
  type TooltipConfig, type TooltipOptions,
  type TabsConfig, type TabsOptions,
  type MenuConfig, type MenuOptions, type MenuController,
  type AccordionConfig, type AccordionOptions,
  type ComboboxConfig, type ComboboxOptions, type ComboboxOption, type ComboboxSource,
  type ComputePositionOptions, type Placement,
  type PortalConfig, type PortalOptions,
  type Calendar, type DatePickerCalendar, type DatePickerConfig, type DatePickerOptions,
  type DatePickerElement, type DatePickerConstructor, type DatePickerChange, type DatePickerController,
} from '@zenith/ui';
```

## شروع سریع

```ts test
import {
  createDialog,
  createPopover,
  createTooltip,
  createTabs,
  createMenu,
  createAccordion,
  createCombobox,
  computePosition,
  autoUpdate,
  DEFAULTS,
  createPortal,
  ZenDatePicker,
  processDatePicker,
  createDatePicker,
  datePickerOptions,
  uiPlugin,
  type UIAppHost,
  type DialogConfig,
  type PopoverConfig,
  type TooltipConfig,
  type TabsConfig,
  type MenuConfig,
  type AccordionConfig,
  type ComboboxConfig,
  type ComboboxOption,
  type ComboboxSource,
  type DatePickerConfig,
  type DatePickerController,
  type DatePickerElement,
  type PortalConfig,
  type Placement,
} from '@zenith/ui';
import { createPortal as createPortalSubpath } from '@zenith/ui/portal';
import { computePosition as computePositionSubpath } from '@zenith/ui/position';
import { createDialog as createDialogSubpath } from '@zenith/ui/dialog';

const surface = document.createElement('div');
const trigger = document.createElement('button');
document.body.append(trigger, surface);

// ── Dialog ──
const dialogConfig: DialogConfig = {
  modal: true,
  role: 'dialog',
  closeOnEsc: true,
  closeOnBackdrop: true,
  returnFocus: true,
  scrollLock: true,
  initialOpen: false,
  transition: 'fade',
  transitionDuration: 300,
};
const dialog = createDialog(surface, dialogConfig);
dialog.open();
void dialog.state.get();
dialog.toggle();
dialog.close();
dialog.dispose();
void createDialogSubpath;

// ── Popover / Tooltip ──
const popoverConfig: PopoverConfig = {
  trigger,
  placement: 'bottom-start',
  offset: 8,
  flip: true,
  shift: true,
  triggerOn: 'click',
  returnFocus: true,
  transitionDuration: 300,
};
const popover = createPopover(surface, popoverConfig);
popover.open();
popover.close();
popover.dispose();

const tooltipConfig: TooltipConfig = {
  trigger,
  placement: 'top',
  delay: 500,
  hideDelay: 0,
  disabled: false,
};
const tooltip = createTooltip(surface, tooltipConfig);
tooltip.open();
tooltip.dispose();

// ── Tabs ──
const tabsConfig: TabsConfig = {
  orientation: 'horizontal',
  activation: 'auto',
  value: 0,
  lazy: true,
  mountPanel: (panel, index) => {
    void panel;
    void index;
    return () => {};
  },
};
const tabs = createTabs(surface, tabsConfig);
tabs.select(0);
tabs.setValue(0);
tabs.dispose();

// ── Menu ──
const menuConfig: MenuConfig = { loop: true, typeahead: true, closeOnSelect: true, trigger };
const menu = createMenu(surface, menuConfig);
menu.open();
menu.dispose();

// ── Accordion ──
const accordionConfig: AccordionConfig = { multiple: false, collapsible: true, value: [0] };
const accordion = createAccordion(surface, accordionConfig);
accordion.toggle(0);
accordion.setValue([0]);
accordion.dispose();

// ── Combobox ──
const rows: readonly ComboboxOption[] = [
  { label: 'تهران', value: 'tehran' },
  { label: 'شیراز', value: 'shiraz', disabled: false },
];
const asyncSource: ComboboxSource = async (query, signal) => {
  void query;
  void signal;
  return rows;
};
const comboboxConfig: ComboboxConfig = {
  options: rows,
  value: ['tehran'],
  debounce: 250,
  minChars: 0,
  multiple: false,
  allowCustom: false,
  filter: (option, query) => option.label.includes(query),
};
const combobox = createCombobox(surface, comboboxConfig);
await combobox.search('ته');
combobox.select('shiraz');
combobox.setValue(['tehran']);
void combobox.loading.get();
void asyncSource;
combobox.close();
combobox.dispose();

// ── Position ──
const placement: Placement = 'bottom-start';
const position = computePosition(trigger, {
  floating: surface,
  placement,
  offset: DEFAULTS.offset,
  flip: DEFAULTS.flip,
  shift: DEFAULTS.shift,
});
void position.x;
void position.y;
const stopUpdate = autoUpdate(trigger, { floating: surface, update: () => {} });
stopUpdate();
void computePositionSubpath;

// ── Portal ──
const portalConfig: PortalConfig = { target: 'body' };
const releasePortal = createPortal(surface, portalConfig);
releasePortal();
const releasePortal2 = createPortalSubpath(surface, portalConfig);
releasePortal2();
void createPortal;

// ── Date Picker ──
const dateConfig: DatePickerConfig = datePickerOptions.resolve({
  calendar: 'jalali',
  format: 'YYYY/MM/DD',
  value: '1403/01/01',
});
void dateConfig.calendar;
const pickerEl = document.createElement('zen-date-picker') as DatePickerElement;
const controller: DatePickerController = createDatePicker(pickerEl, {
  calendar: 'jalali',
  locale: 'fa-IR',
  value: '1403/01/01',
  format: 'YYYY/MM/DD',
  min: '1400/01/01',
  max: '1500/12/29',
  firstDay: 6,
  disabledDates: ['1403/01/13'],
});
controller.setValue('1403/01/02');
void controller.value;
controller.checkValidity();
controller.reportValidity();
controller.focus();
controller.dispose();
const releasePicker = processDatePicker(pickerEl, {});
releasePicker();
const pickerCtor = ZenDatePicker;
void pickerCtor;

// ── Plugin (میزبان App) ──
const host: UIAppHost = {
  directive: () => () => {},
};
const plugin = uiPlugin();
const cleanupPlugin = plugin.install(host);
cleanupPlugin();
```

### استفاده از پلاگین در App

```ts
import { createApp } from '@zenith/runtime-core';
import { uiPlugin } from '@zenith/ui';

const app = createApp();
app.use(uiPlugin());
```

> امضای `install` پلاگین `(app: UIAppHost) => Cleanup` است؛ `UIAppHost` فقط به `directive({ name, tag?, meta?, bind })` نیاز دارد. `createApp` در runtime-core چنین هاستی را فراهم می‌کند.

### نمونهٔ HTML (دایرکتیوها)

```html
<button zen-popover="isOpen" zen-popover-trigger="#menu-trigger" zen-popover-placement="bottom-start">
  باز کردن
</button>

<div zen-popover="isOpen" role="dialog">
  محتوای شناور
</div>

<div zen-dialog="dialogOpen" zen-dialog-modal="true" zen-dialog-portal="">
  <h2 zen-dialog-title>عنوان</h2>
  <p zen-dialog-description>توضیح</p>
  <button zen-dialog-close>بستن</button>
</div>

<div zen-tabs="activeTab" zen-tabs-lazy="true">
  <div zen-tablist>
    <button zen-tab>یک</button>
    <button zen-tab>دو</button>
  </div>
  <section zen-tabpanel>محتوای یک</section>
  <section zen-tabpanel>محتوای دو</section>
</div>

<zen-date-picker calendar="gregorian" locale="fr-FR" format="YYYY-MM-DD"
  value="2024-02-29" min="2024-02-01" max="2024-03-31" name="arrival" required
  previous-month-label="Mois précédent" next-month-label="Mois suivant"></zen-date-picker>
```

## API — کنترلرها و گزینه‌ها

همهٔ گزینه‌های عددی/کمّی می‌توانند `MaybeReactive` باشند. resolverها (`*Options.resolve`) گزینهٔ `undefined` را با پیش‌فرض‌ها تکمیل، کلید ناشناخته را رد و خروجی را freeze می‌کنند.

### گزینه‌های مشترک حرکت (`UITransitionConfig`)

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `transition` | `string \| false` | `undefined` | نام کلاس transition؛ `false` غیرفعال؛ در صورت نبود از `zen-transition` عنصر خوانده می‌شود |
| `transitionDuration` | `number` (ms) | `300` | مدت transition؛ `0` پرش بدون انیمیشن |

### `createDialog(el, options?)` — `DialogConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `modal` | `boolean` | `true` | focus trap + inert پس‌زمینه + scroll lock |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | — |
| `closeOnEsc` | `boolean` | `true` | بستن با لایهٔ Escape (فقط فعال‌ترین لایه) |
| `closeOnBackdrop` | `boolean` | `true` | کلیک روی `[zen-dialog-backdrop]` می‌بندد |
| `initialFocus` | `string \| HTMLElement` | — | فوکوس اولیه؛ selector/عنصر باید در همان document و داخل عنصر dialog باشد وگرنه `ZEN-1601` |
| `returnFocus` | `boolean` | `true` | بازگرداندن فوکوس به عنصر قبلی هنگام بستن/dispose |
| `scrollLock` | `boolean` | `true` | قفل اسکرول مرجع‌شماره‌ای |
| `initialOpen` | `boolean` | `false` | باز بودن در زمان ساخت |
| `idScope` | `IdScope` | scope مالک | scope تولید ID برای عنوان/توضیح |
| `portal` | `string \| HTMLElement \| false` | `undefined` | انتقال به هدف؛ هدف باید همان document، خارج از dialog و غیرناقص باشد وگرنه `ZEN-1604` |
| `transition` / `transitionDuration` | — | — | مشترک |

خروجی: `{ open(), close(), toggle(), state: ReadonlySignal<boolean>, dispose() }`.
رفتار: `[zen-dialog-title]`/`[zen-dialog-description]` برای `aria-labelledby`/`aria-describedby`؛ کلیک `[zen-dialog-close]` می‌بندد؛ `data-state="open"|"closed"`؛ رویدادهای `zen-dialog-open` و `zen-dialog-close` با detail `{ reason: 'api' | 'esc' | 'backdrop' }` (رویداد open فقط در محیط غیر SSR و پس از فعال شدن واقعی). `initialOpen` واکنشی است: تغییر آن open/close می‌کند. `dispose` نهایی است؛ فوکوس را در صورت امکان برمی‌گرداند و leaseهای inert/scroll/Escape/portal آزاد می‌شوند. Dialog تودرتو مستقل عمل می‌کند؛ Escape فقط آخرین لایه را می‌بندد.

برچسب دسترس‌پذیری: `[zen-dialog-title]` یا `aria-label` بگذارید؛ trigger باید دکمهٔ واقعی باشد.

### `createPopover(el, options?)` — `PopoverConfig`

گزینه‌های `ComputePositionOptions` + `UITransitionConfig` + موارد زیر:

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `trigger` | `HTMLElement \| string` | — (اجباری عملی) | عنصر/selector trigger؛ نبود یا هم‌element/فرزند بودن → `ZEN-1601` |
| `placement` | `Placement` | `'bottom'` | ۱۲ جهت: `top|bottom|left|right` با `-start`/`-end` منطقی (RTL-aware) |
| `offset` | `number` (px) | `8` | فاصله از trigger |
| `flip` | `boolean` | `true` | جابه‌جایی سمت در صورت کمبود فضا |
| `shift` | `boolean` | `true` | محدودکردن به viewport |
| `arrow` | `HTMLElement` | — | فلش داخل عنصر؛ باید در همان document و داخل `el` باشد وگرنه `ZEN-1601` |
| `triggerOn` | `'click' \| 'hover' \| 'focus' \| 'manual'` | `'click'` | حالت باز شدن با تعامل کاربر |
| `returnFocus` | `boolean` | `true` | بازگرداندن فوکوس هنگام بستن |
| `role` | `string` | — | `role` اختیاری (tooltip آن را `'tooltip'` می‌گذارد) |

خروجی: `{ open(), close(), toggle(), state: ReadonlySignal<boolean>, dispose() }`.
رفتار: `data-state` و `data-placement` روی عنصر؛ `aria-expanded`/`aria-controls` روی trigger (و `aria-haspopup` در صورت مناسب)؛ استایل‌های `--zen-ui-z-index` (1000)، `--zen-ui-anchor-width`، `--zen-ui-available-height` و روی arrow `--zen-ui-arrow-x`/`--zen-ui-arrow-y`؛ کلیک بیرون/فوکوس بیرون/Escape بسته می‌شود؛ استایل اصلی `style`/`role` و استایل arrow هنگام dispose بازگردانده می‌شوند. رویدادهای `zen-popover-open`/`zen-popover-close` (بدون detail). در SSR هیچ listener باز نمی‌شود (`open()` no-op است).

### `createTooltip(el, options?)` — `TooltipConfig`

گزینه‌های Popover (به‌جز رفتار تعاملی متفاوت) + موارد زیر:

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `trigger` | `HTMLElement \| string` | — (اجباری عملی) | trigger مستقل از `el` |
| `placement` | `Placement` | `'top'` | — |
| `delay` | `number` (ms) | `500` | تأخیر نمایش |
| `hideDelay` | `number` (ms) | `0` | تأخیر پنهان‌سازی |
| `disabled` | `boolean` | `false` | غیرفعال‌کردن نمایش (حتی `open()` برنامه‌ای) |
| `role` | `'tooltip'` | `'tooltip'` (تحمیلی) | — |
| `triggerOn` / `returnFocus` | — | `'manual'` / `false` (تحمیلی) | تعامل hover/focus/click با intent مستقل trigger/surface/focus |

خروجی: `{ open(), close(), toggle(), state, dispose() }` (open/close/toggle روی intent؛ `state` از سطح داخلی). `id`/`aria-describedby` مستقل برای هر tooltip مدیریت می‌شود و `aria-expanded` روی trigger قرار نمی‌گیرد. رویدادهای `zen-popover-open`/`zen-popover-close` از سطح داخلی emit می‌شوند. `Escape` تا وقتی همهٔ intentها رها نشوند session را dismiss می‌کند.

### `createTabs(el, options?)` — `TabsConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | جهت کلیدهای جهت‌دار/roving tabindex |
| `activation` | `'auto' \| 'manual'` | `'auto'` | `auto`: تغییر انتخاب با حرکت؛ `manual`: Enter/Space |
| `value` | `number` | اولین tab فعال | index انتخاب‌شده؛ باید tab فعال باشد وگرنه `ZEN-1603` |
| `lazy` | `boolean` | `false` | park کردن محتوای پنل‌های بازدید‌نشده تا زمان بازدید |
| `mountPanel` | `(panel, index) => void \| Cleanup` | — | یک‌بار برای هر پنل بازدید‌شده؛ Cleanup متعلق به کنترلر است |
| `transition` / `transitionDuration` | — | — | مشترک |

ساختار: `[zen-tablist]` (یا خود `el`) شامل `[zen-tab]` و پنل‌های `[zen-tabpanel]`؛ تعداد tabها باید با پنل‌ها برابر و حداقل یکی باشد وگرنه `ZEN-1602`. `aria-selected`/`aria-controls`/`hidden`/`data-state` و roving tabindex (Arrowها/Home/End؛ RTL-aware؛ nested tablistها فیلتر می‌شوند).
خروجی: `{ select(index), setValue(index), state: ReadonlySignal<number>, dispose() }` — `select` رویداد `zen-tabs-change` با `{ index }` می‌دهد، `setValue` بدون رویداد. در `lazy`، در SSR محتوای parkشده در `<template data-zen-lazy-panel>` سریال می‌شود و پنل‌های بازدید‌نشده هنگام dispose به DOM اصلی برمی‌گردند.

### `createMenu(el, options?)` — `MenuConfig`

گزینه‌های Popover + موارد زیر (پیش‌فرض `placement: 'bottom'`):

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `role` | `'menu'` | `'menu'` (تحمیلی) | — |
| `loop` | `boolean` | `true` | حرکت دوری بین itemها |
| `typeahead` | `boolean` | `true` | پرش با تایپ حروف |
| `closeOnSelect` | `boolean` | `true` | بستن زنجیرهٔ منو پس از انتخاب |

ساختار: `[zen-menu-item]`، `[zen-menu-item-disabled]`، `[zen-menu-checkbox]` + `[zen-menu-checked]`، `[zen-menu-radio="group"]` (گروه‌بندی مستقل)، `[zen-menu-submenu="#child"]` (ارجاع به منوی زیرمجموعه)، انتخاب item رویداد `zen-menu-select` با `{ value }` (مقدار `data-value` یا `textContent`) و `aria-checked`/`aria-disabled` را مدیریت می‌کند. Arrowهای چپ/راست از جهت RTL پیروی می‌کنند؛ Escape یک سطح را می‌بندد و به trigger برمی‌گردد؛ چرخهٔ submenuها رد می‌شود (`ZEN-1601`). `createMenu` چندبار روی یک عنصر، lease مستقل idempotent می‌دهد و فقط آخرین `dispose` کنترلر پایه را dispose می‌کند؛ گزینه‌های نامتناقض یا trigger متناقض رد می‌شوند. خروجی: `MenuController` (همان `{ open, close, toggle, state, dispose }`).

### `createAccordion(el, options?)` — `AccordionConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `multiple` | `boolean` | `false` | اجازهٔ باز بودن چند item |
| `collapsible` | `boolean` | `true` | `false`: دست‌کم یک item باید باز بماند |
| `value` | `readonly number[]` | `[]` (یا اولین فعال اگر `!collapsible`) | indexهای باز؛ بدون تکرار و فقط itemهای فعال |
| `transition` / `transitionDuration` | — | — | مشترک |

ساختار: `[zen-accordion-item]` شامل `[zen-accordion-trigger]` و `[zen-accordion-panel]` (هر دو الزامی وگرنه `ZEN-1601`). Arrowها/Home/End (RTL-aware)، `aria-expanded`، `data-state`، nested accordionها را جدا می‌کند. خروجی: `{ toggle(index), setValue(value), state: ReadonlySignal<number[]>, dispose() }`؛ `toggle` رویداد `zen-accordion-change` با `{ value }` می‌دهد، `setValue` بدون رویداد. تغییر مقدار نامعتبر → `ZEN-1603`.

### `createCombobox(el, options)` — `ComboboxConfig`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `options` | `ComboboxSource`: `readonly ComboboxOption[] \| ((query, signal) => Promise<readonly ComboboxOption[]>)` | — (الزامی) | هر `ComboboxOption` دارای `label: string`، `value: string` یکتا و `disabled?: boolean` |
| `value` | `readonly string[]` | `[]` | مقدار انتخاب‌شده؛ بدون تکرار؛ در `!multiple` حداکثر یک |
| `debounce` | `number` (ms) | `250` | تأخیر جست‌وجوی async |
| `minChars` | `number` (int ≥ 0) | `0` | حداقل کاراکتر برای شروع جست‌وجو |
| `multiple` | `boolean` | `false` | انتخاب چندگانه |
| `allowCustom` | `boolean` | `false` | اجازهٔ مقدار خارج از options (وقتی options آرایه است) |
| `filter` | `(option, query) => boolean` | `label.includes(query)` case-insensitive | فیلتر client-side |
| `transition` / `transitionDuration` | — | — | مشترک |

ساختار الزامی: یک `input` و `[zen-combobox-list]` داخل `el` (وگرنه `ZEN-1601`)؛ از الگوی active-descendant استفاده می‌کند (Arrowها، Home/End، Enter، Tab، mousedown بیرون، focusout). درخواست‌های async با `AbortController` لغو و با `generation` اعتبارسنجی می‌شوند؛ نتایج دیرهنگام list را باز نمی‌کنند؛ بستن debounce/request را لغو می‌کند؛ فرزندان اصلی list هنگام dispose برمی‌گردند. مقدار نامعتبر → `ZEN-1603`.
خروجی: `{ search(query), select(value), setValue(values), close(), state: ReadonlySignal<string[]>, loading: ReadonlySignal<boolean>, dispose() }`. `select`/`search` رویداد `zen-combobox-change` با `{ value: string[] }` می‌دهند؛ `setValue` بدون رویداد.

## موقعیت‌دهی — `@zenith/ui/position`

| نماد | امضا | توضیح |
|---|---|---|
| `DEFAULTS` | `{ placement: 'bottom', offset: 8, flip: true, shift: true }` (frozen) | پیش‌فرض‌های `ComputePositionOptions` |
| `ComputePositionOptions` | `{ placement?: Placement; offset?: number; flip?: boolean; shift?: boolean; arrow?: HTMLElement }` | — |
| `Placement` | `'top' \| 'bottom' \| 'left' \| 'right'` + `-start`/`-end` | alignment منطقی، RTL-aware |
| `computePosition(reference, options)` | `(reference: HTMLElement, options: ComputePositionOptions & { floating: HTMLElement }) => { x: number; y: number; placement: Placement }` | مختصات absolute سند (نسبت به viewport/scroll)؛ arrow باید داخل `floating` و هم‌document باشد؛ `arrow` متغیرهای `--zen-ui-arrow-x`/`--zen-ui-arrow-y` را می‌گذارد. فرم قدیمی `(reference, floating, options)` منسوخ است |
| `autoUpdate(reference, options)` | `(reference, { floating, update }) => Cleanup` | به‌روزرسانی خودکار با ResizeObserver/رویدادهای scroll/resize؛ Cleanup idempotent. فرم قدیمی `(reference, floating, update)` منسوخ است |

`computePosition` برای `placement` نامعتبر یا `offset` غیرمتناهی `ZEN-1001` و برای realm ناسازگار/arrow نامعتبر `ZEN-1601` می‌دهد. پیش‌فرض‌های `floating` در سطح کنترلر: popover/menu `'bottom'`، tooltip `'top'`.

## Portal — `createPortal` / `processPortal`

| نماد | امضا | توضیح |
|---|---|---|
| `PortalConfig` | `{ target: string \| HTMLElement }` | هدف باید selector غیرخالی یا عنصر دارای `append` باشد |
| `PortalOptions` | `{ target: MaybeReactive<string \| HTMLElement> }` | — |
| `portalOptions` | resolver strict (`resolve`، `DEFAULTS`، `schema`) | — |
| `createPortal(el, options)` | `(el: HTMLElement, options: PortalOptions) => Cleanup` | انتقال عنصر به هدف؛ اگر هدف نبود/هم‌document نباشد/داخل خود `el` باشد → `ZEN-1604`. چند acquisition همان عنصر/هدف یک marker اصلی مشترک دارند و فقط آخرین release جای اصلی را بازمی‌گرداند؛ مقصد/رِلم رقیب رد می‌شود. در SSR بدون تغییر محل و بدون observer |
| `processPortal(el, context)` | `(el: HTMLElement, context: Record<string, unknown>) => Cleanup` | پل قدیمی (با فالبک `body`) |

## Date Picker (جاللی/میلادی)

`ZenDatePicker` عنصر سفارشی `zen-date-picker` با shadow DOM، تقویم شبکه‌ای (یک tab stop، Arrowها، Home/End، PageUp/PageDown با Shift برای سال، Enter/Space برای انتخاب)، پشتیبانی فرم و اعتبارسنجی است. `ZenDatePickerBase` کلاس پایه و `DatePickerConstructor` تایپ سازنده است.

### گزینه‌ها/attributeها — `DatePickerConfig`

| گزینه | attribute | نوع | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `calendar` | `calendar` | `'jalali' \| 'gregorian'` | `'jalali'` | تغییر تقویم، value/min/max/exclusions را در همان تقویم بازتفسیر می‌کند (تبدیل نیست) |
| `locale` | `locale` | BCP-47 | زبان سند، سپس `fa-IR`/`en-US` بر اساس تقویم | ارقام، برچسب‌ها و جهت از locale؛ `dir` صریح override می‌کند |
| `value` | `value` | `string` | `''` | در حالت `range`: `start..end` |
| `min` / `max` | `min` / `max` | `string` | `''` | محدودهٔ مجاز |
| `firstDay` | `first-day` | `0..6` (یکشنبه=۰) | ۶ جاللی / ۱ میلادی | مبنای هفته و Home/End |
| `format` | `format` | `YYYY`/`MM`/`DD` با جداکنندهٔ `/`، `-` یا `.` | `'YYYY/MM/DD'` | ورودی ISO میلادی هم پذیرفته می‌شود؛ برای خروجی ISO `format="YYYY-MM-DD"` |
| `disabled` | `disabled` | `boolean` (حضور attribute) | `false` | — |
| `readOnly` | `readonly` | `boolean` (حضور) | `false` | جلوگیری از انتخاب، اجازهٔ مرور |
| `required` | `required` | `boolean` (حضور) | `false` | — |
| `name` | `name` | `string` | `''` | نام فرم |
| `range` | `range` | `boolean` (حضور) | `false` | انتخاب بازه؛ بازهٔ ناقص `start..`؛ بازهٔ عبوری از روز ممنوع commit نمی‌شود |
| `disabledDates` | `disabled-dates` | JSON array رشته‌ها (حداکثر ۴۰۹۶ و ۲۶۲۱۴۴ کاراکتر) | `[]` | خطای JSON/محدوده → خطای اعتبارسنجی و غیرفعال شدن انتخاب |
| `nonce` | `nonce` | `string` | — | مجوز استایل درون‌خطی در CSP |
| `previousMonthLabel` | `previous-month-label` | `string` | اگر `locale` با `fa` شروع شود (مثل `fa`/`fa-IR`): `'ماه قبل'`، وگرنه `'Previous month'` | نام دسترس‌پذیر (`aria-label`) دکمهٔ ماه قبل (DEC-060) |
| `nextMonthLabel` | `next-month-label` | `string` | اگر `locale` با `fa` شروع شود: `'ماه بعد'`، وگرنه `'Next month'` | نام دسترس‌پذیر (`aria-label`) دکمهٔ ماه بعد (DEC-060) |

> HTML boolean attributeهای `disabled`/`readonly`/`required`/`range` بر اساس **حضور** هستند؛ `disabled="false"` همچنان true محسوب می‌شود. (این رفتار با attributeهای schema-محور `zen-*` که `"false"` را false می‌خوانند متفاوت است.)

### رویدادها و API عنصر

- رویدادهای `input` و `zen-date-picker-change` (bubble از shadow) با detail `DatePickerChange = { value, start, end, complete, calendar }`؛ رویداد قدیمی `change` برای انتخاب کامل. تنظیم برنامه‌ای `.value` رویداد user change نمی‌سازد.
- `DatePickerElement`: `value`، `defaultValue`، `min`، `max`، `disabled`، `readOnly`، `required`، `range`، `calendar`، `locale`، `firstDay`، `format`، `name`، `form`، `validity`، `validationMessage`، `willValidate`، `checkValidity()`، `reportValidity()`، `setCustomValidity()`، `formResetCallback()`، `formDisabledCallback()`، `formStateRestoreCallback()`، `attributeChangedCallback()`، `connectedCallback()`، `disconnectedCallback()`، `dispose()`.
- اتصال فرم: ترجیح `ElementInternals`؛ در نبود آن یک input مخفی proxy مالک‌دار (بدون duplicate value)؛ `formResetCallback` پس از dispatch رویداد اجرا می‌شود تا reset لغوشده محترم بماند. مقدار اولیهٔ اتصال مبنای reset است؛ `defaultValue` آن را عوض می‌کند.
- `processDatePicker(el, context)` (`(el: HTMLElement, context: Record<string, unknown>) => Cleanup`): ثبت سازنده در `customElements` همان realm (نه global)، فعال‌سازی پیکر(های) داخل `el` با lease مرجع‌شمار؛ فقط آخرین release متوقف می‌کند؛ در SSR/بدون customElements no-op.
- `createDatePicker(el, options)` (`(el, options?: DatePickerOptions) => DatePickerController`): attributeهای مشخص‌شده را به‌صورت واکنشی اعمال و هنگام dispose به حالت اول برمی‌گرداند؛ فقط روی `zen-date-picker` و یک‌بار برای هر عنصر (وگرنه `ZEN-1601`). خروجی: `{ element, value, setValue, focus, checkValidity, reportValidity, dispose }`. `datePickerOptions.resolve(input)` اعتبارسنجی strict را بدون دست‌کاری DOM انجام می‌دهد.

## پلاگین `uiPlugin()`

```ts
const plugin = uiPlugin(); // { name: 'zenith:ui', install(app: UIAppHost): Cleanup }
```

| دایرکتیو | tag | دایرکتیو/attributeها |
|---|---|---|
| `date-picker` | `zen-date-picker` | attributeهای بومی بالای جدول DatePicker |
| `dialog` | — | عبارت دوطرفهٔ `zen-dialog` (boolean)؛ `zen-dialog-modal`، `role`، `close-on-esc`، `close-on-backdrop`، `initial-focus`، `return-focus`، `scroll-lock`، `portal` (خالی=`'body'`، `'false'`=false، یا selector/عنصر)، `transition`، `transition-duration` |
| `popover` | — | عبارت `zen-popover` (boolean)؛ `trigger`، `placement`، `offset`، `flip`، `shift`، `arrow`، `trigger-on`، `return-focus`، `role`، `transition`، `transition-duration` |
| `tooltip` | — | عبارت `zen-tooltip` = متن محتوای tooltip؛ `trigger`، `placement`، `offset`، `flip`، `shift`، `arrow`، `delay`، `hide-delay`، `disabled`، `transition`، `transition-duration` |
| `tabs` | — | عبارت `zen-tabs` (index)؛ `orientation`، `activation`، `lazy`، `transition`، `transition-duration` |
| `menu` | — | attributeها `trigger`، `placement`، `offset`، `flip`، `shift`، `arrow`، `trigger-on`، `return-focus`، `loop`، `typeahead`، `close-on-select`، `transition`، `transition-duration` |
| `accordion` | — | `zen-accordion-multiple`، `zen-accordion-collapsible`، `transition`، `transition-duration` |
| `combobox` | — | `zen-combobox-options` (آرایه/`$expr`) یا `zen-combobox-async` (تابع `(query, signal) => Promise<rows>`، با پیشوند `:` برای expression)؛ `option-label` (پیش‌فرض `label`)، `option-value` (پیش‌فرض `value`)، `filter` (`contains` پیش‌فرض | `startsWith` | `none`)، `allow-custom`، `debounce` (250)، `min-chars` (0)، `multiple`، `transition`، `transition-duration` |

- attributeهای `zen-<name>-*` به‌صورت literal از schema خوانده می‌شوند؛ اگر مقدار با `:` شروع شود، expression معماری زنیت در binding context ارزیابی و با schema اعتبارسنجی می‌شود.
- `arrow` در دایرکتیوها می‌تواند selector/عنصر/boolean باشد؛ مقدار `true`/خالی به `[zen-ui-arrow]` داخل عنصر اشاره می‌کند.
- `zen-dialog-open`/`zen-dialog-close`، `zen-popover-open`/`zen-popover-close`، `zen-tabs-change` (`detail.index`)، `zen-accordion-change` (`detail.value`)، `zen-combobox-change` (`detail.value`؛ در `!multiple` رشته) مقدار binding دوطرفه را به‌روز می‌کنند.
- tooltip در plugin متن `zen-tooltip` را به محتوای tooltip متصل می‌سازد؛ در صورت نبود `skipChildren` در هاست و وجود متن، `ZEN-1603` می‌دهد.
- ثبت‌ها و bindingها متعلق به App هستند و `install` یک `Cleanup` برمی‌گرداند که کنترلرهای فعال را dispose و ثبت‌ها را آزاد می‌کند.
- `UIBindContext` شامل `{ expr, context, state?, processChildren?, skipChildren?, notifyUpdate? }` است.

## خطاها و کدها

| کد | نوع | توضیح |
|---|---|---|
| `ZEN-1601` | ساختاری/هدف | trigger/arrow/focus/panel/item نامعتبر، نبود `input`/`[zen-combobox-list]`، construction دوبارهٔ menu/date-picker، realm ناسازگار، عنصر ثبت‌شدهٔ نامعتبر |
| `ZEN-1602` | tabs | نبود tab یا عدم برابری تعداد tab و panel |
| `ZEN-1603` | مقدار نامعتبر | مقدار/آیتم خارج از محدوده، مقدار تکراری، slide/detail نامعتبر، آرایهٔ combobox نامعتبر، expression نبودن tooltip/combobox |
| `ZEN-1604` | portal | هدف portal یافت نشد/هم‌document نیست/داخل عنصر است یا رقابت مقصد |
| `ZEN-1001` | ورودی عمومی | placement/offset نامعتبر `computePosition`، گزینهٔ ناشناخته/محدودیت اندازهٔ date-picker، استفادهٔ menu در حال teardown |
| خطای schema | `*Options.resolve` | کلید ناشناخته، نوع/enum/بازهٔ نامعتبر |

## محدودیت‌ها و نکات

- این پکیج CSS/تم ندارد؛ markup قابل‌دسترس را خودتان بنویسید (دکمهٔ واقعی برای trigger، `[zen-dialog-title]` یا `aria-label`، `[zen-dialog-description]`، `[zen-tablist]`/`[zen-tab]`/`[zen-tabpanel]`، `[zen-accordion-item]`/`[zen-accordion-trigger]`/`[zen-accordion-panel]`، `input + [zen-combobox-list]`، هدف شناور با trigger صریح).
- `create*`ها به DOM واقعی نیاز دارند (به‌جز منطق SSR محدود ذکرشده)؛ خطاهای ساختاری عمداً throw می‌شوند تا DOM با گزینهٔ نامعتبر تغییر نکند.
- `dispose` نهایی است؛ پس از آن همهٔ عملیات no-op و نوشتن‌های دیرهنگام آزاد می‌شوند. DOM removal خودکار controller را dispose می‌کند (dialog/popover/ownership observer).
- در SSR صرفاً شکل‌های disclosural (dialog/tabs/accordion/date-picker) قابل سریال‌اند و فوکوس/scroll lock سرور ساخته نمی‌شود؛ حالت‌های modal+portal پیچیده و APG/مرورگر/axe/حجم باندل هنوز نیازمند تأیید نهایی است.
- ادعای پوشش کامل گزینه‌های spec یا parity کامل API میان primitiveها در مخزن به‌عنوان کار باقی‌مانده ثبت شده است؛ برای رفتار دقیق به تست‌های پکیج رجوع کنید.

## مستندات مرتبط

- [`@zenith/a11y`](../a11y/README.md) — focus trap، Escape layer، inert، scroll lock، roving tabindex
- [`@zenith/transition`](../transition/README.md) — `createTransition`
- [`@zenith/jalali`](../jalali/README.md) — تقویم و قالب‌بندی جاللی
- [`@zenith/schema`](../schema/README.md) — `defineOptions`/`validate`/`s`
- [`@zenith/expressions`](../expressions/README.md) — ارزیابی expression برای attributeهای `:`دار
- [`@zenith/runtime-core`](../runtime-core/README.md) — `createApp` و `directive`
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
