# @zenith/eslint-plugin

قوانین ESLint با flat config برای قراردادهای عمومی API ژنیت، چرخهٔ عمر، تشخیص/امنیت و قالب‌های HTML. ESM، peer روی `eslint ^9 || ^10`.

## ویژگی‌ها

- **چهار پیکربندی آماده:** `recommended`، `library`، `template` و `strict`.
- **قوانین کد:** `no-console`، `no-plain-error`، `no-destroy-alias`، `dispose-required`، `no-module-state`، `no-math-random-security`، `no-deprecated-api`، `no-global-name-collision`، `tsdoc-default`، `options-object`.
- **قوانین قالب (HTML و template string):** اعتبار دایرکتیو، دایرکتیو ناشناخته، گزینهٔ ناشناخته، الزام `zen-key` در `zen-for`، تداخل ساختاری، اعتبار expression، شناسه‌های ممنوعه و ۵ قانون a11y (نام دکمه، alt تصویر، label فرم، tabindex مثبت، نام dialog).
- **پردازشگر HTML:** فایل‌های `**/*.html` را با `parse5` تجزیه می‌کند (بدون اجرای JavaScript) و مکان‌های خط/ستون خطاهای virtual-source را به منبع اصلی نگاشت می‌کند.
- **Expressionها با موتور واقعی:** از parser/validator پکیج `@zenith/expressions` استفاده می‌کند، هرگز ارزیابی JavaScript انجام نمی‌دهد.
- **قابل توسعه با تنظیمات:** `settings.zenith.directives` برای دایرکتیوهای سفارشی و `settings.zenith.options[attributeName]` برای whitelist کلیدهای JSON.
- **قانون `options-object` قابل تنظیم:** با `createOptionsObjectRule({ allowlist, workspaceOnly })` و شناسایی overloadها/typeها.

## نصب و ورود

```bash
npm install -D eslint @zenith/eslint-plugin
```

```js
// eslint.config.js
import zenith from '@zenith/eslint-plugin';

export default [...zenith.configs.recommended];
```

مصرف‌کنندگان TypeScript باید parser مخصوص TypeScript خود را تأمین کنند (قوانین AST روی parser TypeScript کار می‌کنند).

## شروع سریع

```js
// eslint.config.js — همهٔ قوانین کتابخانه + قالب‌ها
import zenith from '@zenith/eslint-plugin';

export default [
  ...zenith.configs.strict,
  {
    settings: {
      zenith: {
        // دایرکتیوهای سفارشی علاوه بر دایرکتیوهای داخلی شناسایی شوند:
        directives: ['zen-my-widget', 'zen-data-grid'],
        // کلیدهای مجاز JSON برای برخی attributeها:
        options: {
          'zen-my-widget': ['columns', 'pageSize', 'sortable'],
        },
      },
    },
  },
];
```

```js
// انتخاب فقط قوانین کد (کتابخانه) یا فقط قالب
import zenith from '@zenith/eslint-plugin';

export const libraryOnly = [...zenith.configs.library];
export const templateOnly = [...zenith.configs.template];
```

## پیکربندی‌ها

| کلید | محتوا | توضیح |
|---|---|---|
| `configs.recommended` | `zenith/no-console: 'error'`، `zenith/no-deprecated-api: 'warn'` | حداقل توصیه‌شده |
| `configs.library` | `options-object` + همهٔ قوانین کد؛ `no-module-state`، `no-deprecated-api` و `tsdoc-default` روی `warn`، بقیه `error` | قراردادهای عمومی API |
| `configs.template` | دو entry: `zenith/html` (فایل‌های `**/*.html` با processor `zenith/html`) و `zenith/template` (فایل‌های `**/*.js`، `**/*.ts`، `**/*.html/*.js` با قوانین قالب روی `error`) | قوانین قالب |
| `configs.strict` | `[...configs.library, ...configs.template]` | کتابخانه + قالب |

> `recommended` عمداً کامل نیست و فقط دو قانون را فعال می‌کند؛ برای پوشش کامل از `library`/`strict` استفاده کنید.

## قوانین کد (`zenith/*`)

| قانون | رد می‌کند | پیشنهاد می‌دهد | سطح در `library` |
|---|---|---|---|
| `no-console` | `console.warn(message)` | `logger.warn(message)` | error |
| `no-plain-error` | `throw new Error(message)` | `throw developerError(message)` | error |
| `no-destroy-alias` | متد عمومی `destroy()` | متد عمومی `dispose()` | error |
| `options-object` | `createX(host, width, height)` | `createX(host, { width, height })` | error |
| `dispose-required` | `createX() { return {} }` | `createX() { return { dispose() {} } }` | error |
| `no-module-state` | `let active` یا `new Map()` در سطح ماژول | state متعلق به factory/App | warn |
| `no-math-random-security` | `const token = Math.random()` | `secureId()` | error |
| `no-deprecated-api` | `clearStores()` | `owner.dispose()` یا در تست `resetForTesting()` | warn |
| `no-global-name-collision` | `export const window = ...` | `export const ownerWindow = ...` | error |
| `tsdoc-default` | فیلد اختیاری بدون مستند `@defaultValue` | `/** @defaultValue false */ enabled?: boolean` | warn |

نکات:
- `options-object` امضاهای عمومی با بیش از دو پارامتر را بررسی می‌کند، شامل overloadهای TypeScript و exportهای arrow/function-expression. وجود پارامتر `options` بقیهٔ پارامترهای positional را مجاز نمی‌کند. overloadهای منسوخ legacy معاف‌اند و امضای implementation فقط وقتی نادیده گرفته می‌شود که همهٔ overloadهای عمومی بررسی شده باشند.
- `createOptionsObjectRule({ allowlist?, workspaceOnly? })`: هر ورودی allowlist دقیقاً `{ pkg, name, params?, file? }` است تا تغییر overload جدید نتواند از معافیت legacy نامرتبط استفاده کند. حالت پیش‌فرض فقط فایل‌های مصرف‌کننده بیرون این monorepo را بررسی می‌کند (`workspaceOnly: true` برای بررسی داخل monorepo).
- `dispose-required` فقط returnهای آشکارا غیر-Disposable از factoryهای عمومی `createX` را می‌گیرد؛ spread/call/return type اعلام‌شده با type checker بررسی می‌شود.
- `no-module-state` و `tsdoc-default` advisory هستند (warn).

## قوانین قالب (`zenith/template/*`)

| قانون | رد می‌کند | پیشنهاد می‌دهد |
|---|---|---|
| `template/valid-directive` | `zen-for="bad syntax"` | `zen-for="item in items"` |
| `template/no-unknown-directive` | `zen-txet` | `zen-text` |
| `template/no-unknown-option` | JSON خراب یا گزینهٔ خارج از whitelist `settings.zenith.options` | JSON مطابق متادیتای گزینه‌ها |
| `template/require-key-in-for` | `zen-for` بدون کلید | افزودن `zen-key="item.id"` |
| `template/no-structural-conflict` | `zen-if` و `zen-for` روی یک المان | المان‌های تودرتوی جدا |
| `template/valid-expression` | `zen-text="a +"` | `zen-text="a + b"` |
| `template/no-forbidden-identifier` | `zen-text="globalThis"` | شناسهٔ صریح state |
| `template/a11y/button-name` | دکمهٔ بدون نام | متن یا نام دسترس‌پذیر ARIA |
| `template/a11y/img-alt` | تصویر بدون alt | alt معنادار یا `alt=""` |
| `template/a11y/form-label` | input فقط با placeholder | label متصل یا نام ARIA |
| `template/a11y/no-positive-tabindex` | `tabindex="3"` | ترتیب طبیعی یا `0`/`-1` |
| `template/a11y/dialog-label` | dialog بدون نام | `aria-label` یا `aria-labelledby` |

### تنظیمات `settings.zenith`

| کلید | نوع | توضیح |
|---|---|---|
| `directives` | `string[]` | نام دایرکتیوهای سفارشی اضافه (در کنار دایرکتیوهای内置 و رجیستری schema) |
| `options` | `Record<string, string[]>` | برای هر نام attribute، فهرست کلیدهای مجاز JSON آن (`zen-props` بدون متادیتای کامپوننت قابل استنتاج نیست) |

- template literalهای شبیه HTML (شروع با `<`) هم بررسی می‌شوند؛ حفره‌های `${...}` پویا اجرا نمی‌شوند و از بررسی expression/option نادیده گرفته می‌شوند.
- قوانین قالب روی فایل‌های داخل پردازشگر HTML خطاها را با موقعیت اصلی (خط/ستون) گزارش می‌کنند و safe fix پیشنهاد نمی‌دهند.

## API

| صادرات | نوع | توضیح |
|---|---|---|
| `plugin` (پیش‌فرض) | `{ meta, rules, processors, configs }` | پلاگین کامل ESLint |
| `rules` | `Record<string, Rule.RuleModule>` | نگاشت کامل قوانین با نام (`options-object`، قوانین کد و `template/*`) |
| `configs` | `Record<string, Linter.Config[]>` | `recommended`، `library`، `template`، `strict` |
| `ruleContracts` | `Readonly<Record<string, string>>` | نگاشت نام قانون به مرجع قرارداد (برای traceability) |
| `htmlProcessor` | `Linter.Processor` | پردازشگر HTML با `parse5` |
| `createOptionsObjectRule` | `(options?: RuleOptions) => Rule.RuleModule` | ساخت قانون `options-object` با allowlist/workspaceOnly |
| `optionsObjectRule` | `Rule.RuleModule` | نمونهٔ پیش‌فرض قانون `options-object` |

تایپ‌ها:

```ts
interface LegacySignature {
  pkg: string;
  name: string;
  params?: string[];
  file?: string;
}

interface RuleOptions {
  allowlist?: LegacySignature[];
  workspaceOnly?: boolean;
}
```

## محدودیت‌ها

- تحلیل ایستا جایگزین بررسی‌های مرورگر axe/APG یا type-checking قرارداد `Disposable` نیست.
- `dispose-required` فقط returnهای آشکارا غیر-Disposable را می‌گیرد؛ حل نوع سراسری/importشده با type checker است.
- `no-module-state` و `tsdoc-default` advisory هستند و ادعای اثبات مالکیت کل برنامه را ندارند.
- ساختار پویا/شرطی قالب‌ها که فقط در runtime مشخص می‌شود در بررسی ایستا قابل تشخیص نیست.

## مستندات مرتبط

- [`@zenith/expressions`](../expressions/README.md) — parser/validator عبارت‌ها در قوانین قالب
- [`@zenith/schema`](../schema/README.md) — متادیتای دایرکتیوها و گزینه‌ها
- [`@zenith/errors`](../errors/README.md) — کدهای خطا و `developerError`
- [`@zenith/logger`](../logger/README.md) — جانشین `console`
- [README ریشه](../../README.md)

## مجوز

MIT
