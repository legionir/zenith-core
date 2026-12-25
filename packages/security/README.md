# @zenith/security

ابزارهای امنیتی زنیت برای جلوگیری از XSS و سخت‌سازی سمت مرورگر — پاک‌سازی HTML (مدل denylist و allowlist)، پاک‌سازی CSS، تولید هدر CSP، یکپارچه‌سازی Trusted Types، تنظیم امن `innerHTML` و شناسهٔ امن با CSPRNG. وابستگی‌ها: `@zenith/errors`، `@zenith/logger`، `@zenith/shared`، `@zenith/schema`.

## ویژگی‌ها

- **`sanitizeHTML` (denylist):** در مرورگر با `DOMParser` و سند بی‌اثر (inert) تجزیه می‌کند؛ تگ‌های `FORBIDDEN_TAGS` کامل حذف، attributeهای خطرناک حذف، کامنت‌ها حذف و فرزندان (و محتوای `template`) به‌صورت بازگشتی پاک می‌شوند. اگر `doc.body` تهی باشد (مثل `frameset`) از `documentElement` استفاده می‌کند.
- **`sanitizeHTMLInDocument`:** پاک‌سازی با `div.innerHTML` در سند داده‌شده (بدون `DOMParser`).
- **`sanitizeHTMLWithOptions` (allowlist):** فقط تگ‌های `ALLOWED_TAGS` (به‌علاوهٔ `allowTags` و منهای `forbidTags`) باقی می‌مانند؛ هر تگ دیگر حذف می‌شود. `allowForms` تگ `FORM` را از ممنوعه‌ها خارج می‌کند.
- **پاک‌سازی attributeها:** حذف `on*`، نام‌های شامل `__proto__`/`constructor`/`prototype`، پروتکل‌های `javascript:`/`vbscript:`/`data:` در attributeهای URLدار (با مقاومت در برابر فاصله/کاراکتر کنترل ابتدایی و درون‌متنی)، بررسی تک‌تک URLهای `srcset`، و `style` حاوی `expression(`/`javascript:`/`vbscript:`/`-moz-binding`/`behavior:`/`@import`. استثنا: `data:image/…` برای `src` روی `IMG` و `SOURCE` مجاز است.
- **`sanitizeCSS`:** حذف `expression(`، `javascript:`، `@import `، `behavior:`، `-moz-binding:` و تبدیل `url(javascript:|data:|vbscript:)` به `url(`.
- **`generateCSP`:** ساخت رشتهٔ CSP با `default-src 'self'`، `script-src`/`style-src` با nonce یا `'unsafe-inline'`، `strict-dynamic` اختیاری، `img-src`، `connect-src` (با WebSocket اختیاری)، `object-src 'none'`، `base-uri 'self'` و `require-trusted-types-for 'script'; trusted-types zenith` اختیاری.
- **Trusted Types:** ساخت policy با نام `zenith` (کش‌شده) در مرورگرهای دارای `window.trustedTypes`؛ `createScriptURL` فقط URLهای same-origin/نسبی را می‌پذیرد.
- **`setSafeInnerHTML`:** پاک‌سازی (یا trusted) و سپس تنظیم `innerHTML` از طریق policy در صورت وجود؛ خطای تنظیم ⇒ `TypeError('Cannot set innerHTML')`.
- **`secureId`:** شناسهٔ تصادفی امن با CSPRNG (بازصادر از `@zenith/shared`).

## نصب و ورود

```bash
npm install @zenith/security
```

```ts
import {
  sanitizeHTML,
  sanitizeHTMLInDocument,
  sanitizeHTMLWithOptions,
  sanitizeHTMLTrusted,
  sanitizeCSS,
  generateCSP,
  createTrustedTypesPolicy,
  resetTrustedTypesPolicyCache,
  setSafeInnerHTML,
  secureId,
  DEFAULTS,
  type SanitizeOptions,
  type CSPOptions,
  type SafeInnerHTMLOptions,
  type TrustedTypePolicy,
  type TrustedTypePolicyFactory,
} from '@zenith/security';
```

## شروع سریع

```ts test
import {
  sanitizeHTML,
  sanitizeHTMLInDocument,
  sanitizeHTMLWithOptions,
  sanitizeHTMLTrusted,
  sanitizeCSS,
  generateCSP,
  createTrustedTypesPolicy,
  resetTrustedTypesPolicyCache,
  setSafeInnerHTML,
  secureId,
  DEFAULTS,
  type SanitizeOptions,
  type CSPOptions,
  type SafeInnerHTMLOptions,
  type TrustedTypePolicy,
  type TrustedTypePolicyFactory,
} from '@zenith/security';

// ── پاک‌سازی HTML ──
const clean: string = sanitizeHTML('<p onclick="alert(1)">سلام<script>evil()</script></p>');
const empty: string = sanitizeHTML('');
const doc: Document = new DOMParser().parseFromString('<p>ok</p>', 'text/html');
const inDoc: string = sanitizeHTMLInDocument('<b>متن</b>', doc);

const options: SanitizeOptions = {
  allowTags: ['form'],
  forbidTags: ['marquee'],
  allowForms: true,
};
const allowlisted: string = sanitizeHTMLWithOptions('<form><input></form><marquee>x</marquee>', options);

const trusted: string = sanitizeHTMLTrusted('<p>محتوای مورد اعتماد</p>');

// ── CSS و CSP ──
const css: string = sanitizeCSS('background: url(javascript:alert(1)); color: red');
const cspOptions: CSPOptions = {
  allowInlineScript: false,
  allowInlineStyle: false,
  nonce: 'abc123',
  strictDynamic: true,
  requireTrustedTypes: true,
  extraScriptSrc: ['https://cdn.example.com'],
  extraStyleSrc: ['https://cdn.example.com'],
  extraImgSrc: ['https://images.example.com'],
  allowWebSockets: true,
};
const csp: string = generateCSP(cspOptions);
const defaultCsp: string = generateCSP();

// ── Trusted Types و innerHTML امن ──
const policy: TrustedTypePolicy | null = createTrustedTypesPolicy();
const scriptUrl: unknown = policy ? policy.createScriptURL('/entry.js') : '';
resetTrustedTypesPolicyCache();

const host = document.createElement('div');
const innerOptions: SafeInnerHTMLOptions = { html: '<b>متن</b>', trusted: false };
setSafeInnerHTML(host, innerOptions);
setSafeInnerHTML(host, { html: '<i>ok</i>', trusted: true });

// ── شناسهٔ امن و DEFAULTS ──
const id: string = secureId();
const id32Bytes: string = secureId(32);

const defaults: Readonly<{
  allowDataAttributes: true;
  strictDynamic: false;
  requireTrustedTypes: false;
}> = DEFAULTS;

// برای TypeScript: تایپ factory در صورت استفادهٔ مستقیم
const factory: TrustedTypePolicyFactory | undefined =
  typeof window !== 'undefined' ? window.trustedTypes : undefined;

export const quickStart = {
  clean,
  empty,
  inDoc,
  allowlisted,
  trusted,
  css,
  csp,
  defaultCsp,
  scriptUrl,
  id,
  id32Bytes,
  defaults,
  factory,
};
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `sanitizeHTML` | `(dirty: string) => string` | پاک‌سازی denylist؛ ورودی غیررشته/خالی ⇒ `''` |
| `sanitizeHTMLInDocument` | `(dirty: string, document: Document) => string` | پاک‌سازی با `div.innerHTML` در سند داده‌شده |
| `sanitizeHTMLWithOptions` | `(dirty: string, options?: SanitizeOptions) => string` | پاک‌سازی allowlist با گزینه‌ها |
| `sanitizeHTMLTrusted` | `(html: string) => string` | تابع identity؛ `null`/`undefined` ⇒ `''`، غیررشته ⇒ `String(html)`؛ در حالت dev فقط `logger.debug` هشدار می‌دهد؛ **هیچ پاک‌سازی انجام نمی‌دهد** |
| `sanitizeCSS` | `(css: string) => string` | حذف الگوهای خطرناک CSS؛ ورودی غیررشته/خالی ⇒ `''` |
| `generateCSP` | `(options?: CSPOptions) => string` | تولید هدر Content-Security-Policy |
| `createTrustedTypesPolicy` | `() => TrustedTypePolicy \| null` | policy کش‌شدهٔ `zenith`؛ در نبود `window.trustedTypes` ⇒ `null` |
| `resetTrustedTypesPolicyCache` | `() => void` | پاک‌کردن policy کش‌شده و wrapper پارس بی‌اثر |
| `setSafeInnerHTML` | `(el: Element, options: SafeInnerHTMLOptions) => void` | پاک‌سازی/trusted و تنظیم امن `innerHTML`؛ شکل قدیمی `(el, html, trusted?)` منسوخ (`ZEN-DEPR-092`) |
| `secureId` | `(bytes?: number) => string` | شناسهٔ hex امن با `bytes` بایت آنتروپی (پیش‌فرض ۱۶، بازهٔ ۱..۱۰۲۴) از CSPRNG؛ بازصادر از `@zenith/shared` |
| `DEFAULTS` | `Readonly<{ allowDataAttributes: true; strictDynamic: false; requireTrustedTypes: false }>` | مرجع منجمد (پایین را ببینید) |

### `SanitizeOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `allowTags` | `string[]` | `[]` | تگ‌های اضافی برای allow (از ممنوعه‌ها حذف و به مجازها اضافه می‌شوند) |
| `forbidTags` | `string[]` | `[]` | تگ‌های اضافی برای منع (به ممنوعه‌ها اضافه و از مجازها حذف می‌شوند) |
| `allowForms` | `boolean` | `false` | در صورت `true`، تگ `FORM` از `FORBIDDEN_TAGS` حذف می‌شود (مجاز بودن خود کانتینر؛ فیلدها همچنان بر اساس allowlist بررسی می‌شوند) |

### `CSPOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `allowInlineScript` | `boolean` | `false` | افزودن `'unsafe-inline'` به `script-src` |
| `allowInlineStyle` | `boolean` | `false` | افزودن `'unsafe-inline'` به `style-src` (در این حالت nonce به `style-src` اضافه نمی‌شود) |
| `nonce` | `string` | — | افزودن `'nonce-<value>'` به `script-src` و (اگر `allowInlineStyle` نباشد) `style-src` |
| `strictDynamic` | `boolean` | `false` | افزودن `'strict-dynamic'` به `script-src` |
| `requireTrustedTypes` | `boolean` | `false` | افزودن `require-trusted-types-for 'script'` و `trusted-types zenith` |
| `extraScriptSrc` | `string[]` | `[]` | منابع اضافی `script-src` |
| `extraStyleSrc` | `string[]` | `[]` | منابع اضافی `style-src` |
| `extraImgSrc` | `string[]` | `[]` | منابع اضافی `img-src` |
| `allowWebSockets` | `boolean` | `false` | `connect-src` را به `'self' ws: wss:` گسترش می‌دهد |

### `SafeInnerHTMLOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `html` | `string` | — (اجباری) | محتوای HTML |
| `trusted` | `boolean` | `false` | اگر `true` باشد از `sanitizeHTMLTrusted` عبور می‌کند و پاک‌سازی نمی‌شود |

### تایپ‌های Trusted Types

| تایپ | شکل | توضیح |
|---|---|---|
| `TrustedTypePolicy` | `{ createHTML(input: string): unknown; createScriptURL(input: string): unknown }` | policy ساخته‌شده |
| `TrustedTypePolicyFactory` | `{ createPolicy(name, rules): TrustedTypePolicy }` | قابلیت `window.trustedTypes` |

> **نکتهٔ `DEFAULTS`:** این شیء `allowDataAttributes: true`، `strictDynamic: false` و `requireTrustedTypes: false` را نشان می‌دهد، اما `SanitizeOptions` کلید `allowDataAttributes` ندارد (در رفتار فعلی، attributeهای `data-*` ممنوعیتی ندارند و فقط `on*`/نام‌های خطرناک/پروتکل‌ها/`style` خطرناک حذف می‌شوند) و `strictDynamic`/`requireTrustedTypes` هم گزینه‌های `CSPOptions` با همان پیش‌فرض هستند. `DEFAULTS` صرفاً مرجع منجمد/مستندسازی است و در کد خوانده نمی‌شود.

### فهرست تگ‌ها

**`FORBIDDEN_TAGS` (حذف کامل در `sanitizeHTML` و پیش‌فرض `sanitizeHTMLWithOptions`):**
`SCRIPT`، `IFRAME`، `OBJECT`، `EMBED`، `APPLET`، `LINK`، `META`، `BASE`، `STYLE`، `FORM`، `NOSCRIPT`، `FRAMESET`، `FRAME`، `XML`، `TEMPLATE`، `ANIMATE`، `ANIMATEMOTION`، `ANIMATETRANSFORM`، `SET`، `SVG`، `MATH`، `USE`، `SYMBOL`، `FOREIGNOBJECT`.

**`ALLOWED_TAGS` (allowlist پیش‌فرض `sanitizeHTMLWithOptions`):**
`BODY`، `DIV`، `SPAN`، `SECTION`، `ARTICLE`، `ASIDE`، `HEADER`، `FOOTER`، `MAIN`، `NAV`، `FIGURE`، `FIGCAPTION`، `P`، `BR`، `HR`، `PRE`، `BLOCKQUOTE`، `H1`–`H6`، `A`، `B`، `STRONG`، `I`، `EM`، `U`، `S`، `SMALL`، `SUB`، `SUP`، `MARK`، `CODE`، `KBD`، `SAMP`، `VAR`، `ABBR`، `CITE`، `Q`، `TIME`، `BDI`، `BDO`، `WBR`، `DEL`، `INS`، `UL`، `OL`، `LI`، `DL`، `DT`، `DD`، `TABLE`، `THEAD`، `TBODY`، `TFOOT`، `TR`، `TD`، `TH`، `CAPTION`، `COL`، `COLGROUP`، `IMG`، `PICTURE`، `SOURCE`، `AUDIO`، `VIDEO`، `TRACK`.

## مدل پاک‌سازی و رفتار دقیق

### `sanitizeHTML` / `sanitizeHTMLInDocument`

- در مرورگر (وجود `DOMParser`): تجزیه با `parseInertHTML` (یعنی `new DOMParser().parseFromString(html, 'text/html')`؛ اسکریپت‌ها اجرا نمی‌شوند)، سپس `cleanNode` روی `doc.body || doc.documentElement`:
  1. نودهای غیرالمان: فقط کامنت‌ها حذف می‌شوند (نودهای متنی حفظ می‌شوند).
  2. المان در `FORBIDDEN_TAGS`: کل المان و فرزندانش حذف می‌شود.
  3. برای هر attribute: اگر `isAttributeDangerous` باشد معمولاً حذف می‌شود. (نکته: در `cleanNode` فراخوانی `isAttributeDangerous(attr.name, attr.value, el)` با شکل positional قدیمی است؛ در `cleanNodeWithOptions` از شکل جدید `{ value, el }` استفاده می‌شود.)
  4. فرزندان به‌صورت بازگشتی پاک می‌شوند؛ محتوای `template` نیز پاک می‌شود.
- در نبود `DOMParser` (مثلاً SSR در Node بدون shim): fallback رجیکس تاریخی `sanitizeHTMLSimple` اجرا می‌شود که **معادل DOM نیست** (حذف بلوک‌های `script`/`style`/`template`/`svg`/`math`، تگ‌های دارای `on*=` و مقادیر دارای `javascript:`). برای امنیت معادل DOM در سرور، از DOM شبیه‌سازی‌شده (مثل jsdom) یا `sanitizeHTMLWithOptions` با `DOMParser` موجود استفاده کنید.
- `sanitizeHTMLInDocument`: بدون `DOMParser`؛ `div.innerHTML = dirty` در سند داده‌شده، سپس همان `cleanNode`.

### `sanitizeHTMLWithOptions`

- همان مسیر `DOMParser` (در نبود آن fallback رجیکس) اما `cleanNodeWithOptions`:
  - تگ در `forbidden` ⇒ حذف کامل؛
  - تگ در `allowed` ⇒ حفظ و بررسی attributeها و فرزندان؛
  - تگ نه در `allowed` ⇒ بدون بازگشت به محتوا حذف می‌شود (allowlist).
- محتوای `template` در صورت راه یافتن هم پاک می‌شود، هرچند `TEMPLATE` پیش‌فرض در `FORBIDDEN_TAGS` است.

### `isAttributeDangerous` (رفتار attributeها)

- نام با `/^on/i` ⇒ خطرناک.
- نام شامل `__proto__`، `constructor` یا `prototype` (case-insensitive) ⇒ خطرناک.
- برای نام‌های `href`، `src`، `action`، `formaction`، `xlink:href`، `data`، `srcset`، `cite`، `poster`، `background`:
  - مقدار از ابتدا trim (فاصله/کنترل `\x00-\x20`)، lowercase و همهٔ فاصله/کنترل‌های داخلی حذف می‌شود؛ اگر با `javascript:`، `vbscript:` یا `data:` شروع شود ⇒ خطرناک.
  - استثنا: `src` روی `IMG` یا `SOURCE` اگر (پس از trim) با `data:image/` شروع شود ⇒ مجاز.
  - `srcset`: به کاما تقسیم و هر URL (بخش اول هر آیتم) جداگانه بررسی می‌شود.
- `style`: وجود `expression(`، `javascript:`، `vbscript:`، `-moz-binding`، `behavior:` یا `@import` ⇒ خطرناک.

### `sanitizeCSS`

حذف `expression\s*\(`، `javascript\s*:`، `@import\s+`، `behavior\s*:`، `-moz-binding\s*:` و تبدیل `url(\s*(javascript|data|vbscript)\s*:` به `url(`. توجه: فقط خود توکن‌ها حذف می‌شوند (مثلاً `@import url(...)` بدون فاصلهٔ بعد از `@import` ممکن است الگوی `@import\s+` را نگرفته و فقط `url(...)` خطرناک پاک شود). این تابع یک فیلتر رشته‌ای است، نه پارسر کامل CSS.

### Trusted Types و `setSafeInnerHTML`

- `createTrustedTypesPolicy()`: اگر `window` یا `window.trustedTypes.createPolicy` نباشد ⇒ `null`. در غیر این صورت policy `zenith` را یک‌بار می‌سازد و کش می‌کند:
  - `createHTML`: به‌طور پیش‌فرض `sanitizeHTML(html)` را برمی‌گرداند؛ فقط در حین پارس بی‌اثر داخلی سانیتایزر (`inertParse`) رشته را دست‌نخورده عبور می‌دهد.
  - `createScriptURL`: فقط `/...`، `./...`، `../...` یا URL با origin یکسان با `window.location.origin`؛ در غیر این صورت `''`.
  - اگر `TrustedHTML` بومی (`typeof TrustedHTML === 'function'`) موجود باشد، wrapper پارس بی‌اثر ثبت می‌شود تا سانیتایزر بتواند زیر CSP سخت‌گیر پارس کند.
- `setSafeInnerHTML(el, { html, trusted })`: مقدار را با `sanitizeHTML` (یا در صورت `trusted: true` با `sanitizeHTMLTrusted`) آماده می‌کند؛ اگر policy موجود باشد با `Reflect.set(el, 'innerHTML', policy.createHTML(sanitized))` و در غیر این صورت `el.innerHTML = sanitized`. اگر `Reflect.set` مقدار `false` برگرداند `TypeError('Cannot set innerHTML')` پرتاب می‌شود.
- `resetTrustedTypesPolicyCache()` فقط کش policy و wrapper پارس را پاک می‌کند (برای تست/HMR؛ policy ایجادشده در `window.trustedTypes` همچنان ثبت است).

### `secureId`

بازصادر از `@zenith/shared`؛ با `crypto.getRandomValues` یک رشتهٔ hex به طول `bytes * 2` تولید می‌کند (پیش‌فرض ۱۶ بایت = ۱۲۸ بیت). در صورت طول نامعتبر (خارج از ۱..۱۰۲۴ یا غیرصحیح) یا نبود `crypto.getRandomValues` خطای `ZEN-403` پرتاب می‌شود؛ هیچ fallback با `Math.random` وجود ندارد. برای شناسهٔ قطعی DOM/ARIA (غیرامنیتی) از `createId` در `@zenith/shared` استفاده کنید.

## خطاها و لاگ‌ها

| مورد | منبع | توضیح |
|---|---|---|
| `TypeError('Cannot set innerHTML')` | `setSafeInnerHTML` | تنظیم `innerHTML` با policy ناموفق بود |
| `ZEN-401` / `ZEN-402` | کاتالوگ خطاها (errors) | خطاهای مرتبط با XSS/پاک‌سازی (این پکیج مستقیماً پرتاب نمی‌کند) |
| `ZEN-403` | `secureId` | منبع تصادفی امن (CSPRNG) در دسترس نیست |
| `ZEN-DEPR-092` | `setSafeInnerHTML` (شکل positional) | هشدار منسوخ‌بودن |
| `logger.debug` | `sanitizeHTMLTrusted` | هشدار «rendering unsanitized HTML» در حالت dev (`__ZENITH_DEV__ !== false`) |
| fallback رجیکس | `sanitizeHTML`/`sanitizeHTMLWithOptions` بدون `DOMParser` | پاک‌سازی ضعیف‌تر و غیرمعادل DOM |

## مستندات مرتبط

- [`@zenith/shared`](../shared/README.md) — پیاده‌سازی `secureId` و `@zenith/shared/internal`
- [`@zenith/errors`](../errors/README.md) — کدهای `ZEN-4xx` و `createReservedError`
- [`@zenith/logger`](../logger/README.md) — `logger.debug` و سطح لاگ
- [`@zenith/schema`](../schema/README.md) — `defineOptions` برای `SafeInnerHTMLOptions`
- [`@zenith/adapter-node`](../adapter-node/README.md) — هدر CSP و nonce سمت سرور
- [README ریشه](../../README.md)

## مجوز

MIT
