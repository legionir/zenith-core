# Zenith VSCode Extension (`zenith-vscode`)

> نسخه `1.4.0` · Publisher: `zenith` · `private: true`

افزونهٔ زبان VSCode برای قالب‌های HTML محور Zenith: گرامر و syntax highlighting برای `zen-*`، autocomplete دایرکتیوها با snippet، Hover برای دایرکتیوها و `$signal`ها (با خواندن companion `.ts`/`.js`)، Semantic Tokens برای `$signal`/`$signal.prop`، Diagnostics برای expressionها و Quick Fix «Did you mean»، سه دستور ساخت فایل (Component/Page/Action) و یک پنل DevTools webview با CSP سخت‌گیرانه.

## ویژگی‌ها

- **گرامر `zenith-html`** با scope `text.html.zenith` و grammar در `syntaxes/zenith-html.tmLanguage.json` (دایرکتیوهای `zen-*`، `$expressions` و `prop:*`).
- **Autocomplete** برای ۲۷ آیتم `ZENITH_DIRECTIVES` به‌همراه دو snippet ساختاری `zen-component` و `zen-router`؛ فقط بیرون از مقدار attribute و با trigger characterهای `z`، `e`، `n`.
- **Hover برای `zen-*`** با استفاده از توضیحات و مثال همان لیست دایرکتیوها (تطبیق prefix).
- **Hover برای `$signal` و `$signal.prop`** با استخراج کلیدهای object از `<script>` inline و فایل companion هم‌نام (`foo.html` → `foo.ts` / `foo.js`).
- **Semantic Tokens** برای `$signal` (نوع `variable`) و `$signal.prop` (نوع `property`).
- **Diagnostics** (قابل خاموش‌کردن با `zenith.validateExpressions`): template literal با `${}`، دسترسی به globals ممنوعه، نبود `in` در `zen-for`، modifier ناشناخته در `zen-action:*` و پیشنهاد «Did you mean» برای propertyهای ناموجود با Quick Fix.
- **دستورهای ساخت فایل:** `Zenith: Create Component`، `Zenith: Create Page`، `Zenith: Create Action`.
- **پنل Zenith DevTools** (`zenith.openDevTools` از نوار وضعیت): خلاصهٔ فایل HTML فعال (تعداد خط، دایرکتیوها و signalها) در یک webview با CSP مبتنی بر nonce و اعتبارسنجی allowlist پیام‌ها.
- **بدون وابستگی runtime:** تنها devDependency آن `@types/vscode` است؛ خروجی با `tsc` به `out/` کامپایل می‌شود.

## پیش‌نیازها و اجرا

- VSCode نسخهٔ `^1.150.0` (فیلد `engines.vscode`) و Node نسخهٔ `>=18.19`.
- افزونه `private` است و از npm منتشر نمی‌شود؛ برای توسعه به‌صورت local نصب می‌شود.

```bash
cd tools/vscode-extension
npm install
npm run compile     # tsc -p ./tsconfig.json → out/
# یا
npm run watch       # کامپایل پیوسته
```

1. پوشهٔ `tools/vscode-extension` را در VSCode باز کنید.
2. `F5` را بزنید تا پنجرهٔ **Extension Development Host** باز شود.
3. در پنجرهٔ جدید هر فایل `.html` را باز کنید (زبان `html` یا `zenith-html`).

| اسکریپت | توضیح |
|---|---|
| `compile` | `tsc -p ./tsconfig.json` (خروجی `out/extension.js`) |
| `watch` | `tsc -watch -p ./tsconfig.json` |
| `typecheck` | `tsc -p tsconfig.json --noEmit` |
| `lint` | `eslint src` |
| `vscode:prepublish` | `npm run compile` |

نقطهٔ ورود افزونه `./out/extension.js` است (`type: "commonjs"`, `zenith.target: "node"`). فایل‌های بستهٔ نهایی طبق `files` فقط شامل `out/**`، `syntaxes/**`، `snippets/**`، `language-configuration.json`، `README.md` و `LICENSE` هستند.

## شروع سریع

یک فایل HTML با دایرکتیو Zenith و یک companion هم‌نام بسازید:

```html
<!-- src/pages/home.html -->
<div zen-if="$user.name">سلام $user.name</div>
<ul>
  <li zen-for="item in $items" zen-key="item.id" zen-text="item.title"></li>
</ul>

<script>
  const user = { name: '', age: 0 };
</script>
```

```ts
// src/pages/home.ts — companion هم‌نام (اختیاری)
export const user = signal({ name: '', age: 0 });
export const items = signal<Array<{ id: string; title: string }>>([]);
```

- با تایپ `z` (یا `e`/`n`) بیرون از مقدار attribute، لیست دایرکتیوها باز می‌شود.
- با hover روی `zen-for` توضیح و مثال دایرکتیو نمایش داده می‌شود.
- با hover روی `$user.name`، نوع signal از `<script>` inline یا companion خوانده می‌شود.
- اگر بنویسید `$user.nmae` و `name` روی `user` تعریف شده باشد، هشدار «Did you mean: $user.name?» با Quick Fix «Replace with $user.name» نمایش داده می‌شود.

## قابلیت‌ها در جزئیات

### زبان و گرامر

- زبان contribute شده با شناسهٔ `zenith-html`، نام نمایشی «Zenith HTML»، پسوند `.html` و پیکربندی `language-configuration.json`.
- گرامر `syntaxes/zenith-html.tmLanguage.json` برای زبان `zenith-html` با scope `text.html.zenith` ثبت شده است؛ برای زبان `html` از grammar داخلی VSCode استفاده می‌شود.
- همهٔ providerها (Completion، Hover، Hover سیگنال، Semantic Tokens، Diagnostics، Code Action) روی هر دو زبان `html` و `zenith-html` فعال‌اند.
- snippetها طبق `contributes.snippets` فقط به زبان `html` متصل‌اند.

### Autocomplete

- در `registerCompletionItemProvider(['html', 'zenith-html'], …, 'z', 'e', 'n')` ثبت شده است.
- اگر نشانگر داخل مقدار یک attribute باشد (بعد از `=` داخل کوتیشن)، پیشنهادی داده نمی‌شود.
- ۲۷ آیتم `ZENITH_DIRECTIVES` (با `CompletionItemKind.Property` و `insertText` از نوع `SnippetString`) به‌علاوهٔ دو آیتم `zen-component` و `zen-router` (از نوع `Snippet`) برگردانده می‌شوند:

| گروه | آیتم‌ها |
|---|---|
| متن و HTML | `zen-text`, `zen-html`, `zen-html-trusted`, `zen-show`, `zen-cloak`, `zen-css` |
| شرط و لیست | `zen-if`, `zen-for`, `zen-key` |
| اتصال داده و رویداد | `zen-bind`, `zen-model`, `zen-action`, `zen-action:click`, `zen-action:keydown`, `prop:*` |
| مسیر و داده | `zen-link`, `zen-fetch`, `zen-state`, `zen-resource` |
| دسترسی و خطا | `zen-permission`, `zen-role`, `zen-error`, `zen-validate` |
| ساختار و composition | `zen-slot`, `zen-fallback`, `zen-suspense`, `zen-transition` |

### Hover

- **دایرکتیوها:** نشانگر روی متن منطبق با `/zen-[a-z:-]+/`؛ اولین دایرکتیو در `ZENITH_DIRECTIVES` که نامش برابر یا prefix کلمه باشد، با `MarkdownString` شامل نام و توضیح/مثال نمایش داده می‌شود.
- **`$signal`ها:** نشانگر روی `/[$][a-zA-Z_]\w*(?:\.\w+)*/`:
  - سیگنال‌ها از دو منبع جمع می‌شوند: (۱) محتوای همهٔ تگ‌های `<script>` inline در همان HTML، (۲) فایل companion هم‌نام با پسوند `.ts` یا `.js` در همان پوشه (اگر در VSCode باز باشد از نسخهٔ باز، وگرنه از دیسک).
  - الگوهای شناسایی: `const|let|var X [: type] = { ... }` و `const|let|var X [: type] = signal({ ... })`؛ objectهای تودرتو هم با نام کلید والد ثبت می‌شوند (`const state = { user: { name } }` هم `state` و هم `user` را ثبت می‌کند).
  - برای سیگنال یافته‌شده، `Signal<...>` (با join کردن مقادیر ثبت‌شده) و برای `$signal.prop` عبارت `typeof signal.prop` نمایش داده می‌شود؛ اگر پیدا نشود پیام «Signal reference `$x` — type unknown. Define in companion .ts file.» نمایش داده می‌شود.

### Semantic Tokens

- Legend: نوع‌های `variable` و `property` (modifier `readonly`).
- فقط مقادیر داخل کوتیشن دوگانهٔ دایرکتیوهای `zen-text`، `zen-if`، `zen-show`، `zen-html`، `zen-html-trusted`، `zen-model` و `zen-bind` (یا `zen-bind:<attr>`) با regex اسکن می‌شوند و اولین `$var` هر مقدار token می‌گیرد.
- `$var.prop`: بخش `var` با نوع `variable` و بخش `prop` با نوع `property` علامت‌گذاری می‌شود؛ `$var` تنها با نوع `variable`.

### Diagnostics و Quick Fix

اعتبارسنجی فقط وقتی اجرا می‌شود که `zenith.validateExpressions` (پیش‌فرض `true`) فعال باشد و روی attributeهای منطبق با این regex کار می‌کند:
`prop:*` و `zen-text`، `zen-if`، `zen-for`، `zen-bind[:attr]`، `zen-model`، `zen-action[:event.modifiers]`، `zen-fetch`، `zen-html`، `zen-key`، `zen-resource`، `zen-validate` (با کوتیشن دوگانه یا تک).

| قاعده | پیام | شدت |
|---|---|---|
| template literal | «Template literals with `${}` are not supported. Use string concatenation: 'text' + $var» | Warning |
| globals ممنوعه | «Access to "<name>" is forbidden in Zenith expressions» برای `window`, `document`, `eval`, `Function`, `globalThis`, `__proto__`, `constructor`, `prototype` | Warning |
| syntax `zen-for` | «zen-for syntax: "item in $items" or "(item, index) in $items"» وقتی ` in ` وجود نداشته باشد | Warning |
| modifier نامعتبر | «Unknown modifier "<m>". Valid: prevent, stop, immediate, enter, escape, tab, space, shift, ctrl, alt, meta» | Warning |
| property ناموجود | `Property "x" not found on $user. Did you mean: $user.name?` | Hint (با `code: zenith.suggest:<ident>.<prop>`) |
| property ناموجود بدون تطبیق | `Property "x" not found on $user.` | Hint |

- **Did you mean:** نزدیک‌ترین property با فاصلهٔ Levenshtein حداکثر `2` پیشنهاد می‌شود؛ Code Action از نوع Quick Fix («Replace with `$ident.<prop>`») با `isPreferred: true` آن را جایگزین می‌کند.
- همهٔ diagnosticها `source: 'zenith'` دارند و در collection با نام `zenith` قرار می‌گیرند.
- **کش سیگنال‌ها:** برای هر document با کلید URI و `document.version` نگهداری می‌شود؛ با تغییر متن (version جدید)، ذخیرهٔ هر فایل (`onDidSaveTextDocument`) و بسته‌شدن سند پاک/به‌روز می‌شود.
- modifierهای مجاز `zen-action` فقط همان ۱۱ مورد بالا هستند؛ modifierهای دیگری که ممکن است در runtime وجود داشته باشند (مثل `self` یا `debounce`) در این افزونه هشدار «Unknown modifier» می‌گیرند.

### دستورها

| دستور | ورودی | خروجی | جزئیات |
|---|---|---|---|
| `zenith.createComponent` (`Zenith: Create Component`) | نام PascalCase (`^[A-Z][a-zA-Z0-9]*$`) | `src/components/<kebab>.html` در اولین workspace folder | فایل دارای `<zen-component name="<kebab>">`، `<template>`، `<slot>` است؛ اگر پوشه‌ها نبود ساخته می‌شوند و فایل با `workspace.fs.writeFile` نوشته و باز می‌شود |
| `zenith.createPage` (`Zenith: Create Page`) | نام PascalCase | `pages/<kebab>.html` در اولین workspace folder | محتوای `<div class="page page-<kebab>">` با عنوان و پاراگراف |
| `zenith.createAction` (`Zenith: Create Action`) | نام camelCase (`^[a-z][a-zA-Z0-9]*$`) | `src/actions/<kebab>.ts` در اولین workspace folder | قالب `import { Zen } from '@zenith/runtime';` و `Zen.action('<name>', …)` |

- هر سه در `contributes.commands` و `contributes.menus.commandPalette` هستند.
- بدون workspace folder باز، دستور بدون انجام کاری برمی‌گردد؛ اگر فایل از قبل وجود داشته باشد پیام خطای `File already exists: …` نمایش داده می‌شود.
- تبدیل نام به kebab با regex `([a-z0-9])([A-Z])` انجام می‌شود.

### Status Bar و پنل DevTools

- هنگام `activate` یک status bar item با متن `$(tools) Zenith`، tooltip «باز کردن Zenith DevTools» و فرمان `zenith.openDevTools` ساخته می‌شود.
- `zenith.openDevTools` در `activate` با `vscode.commands.registerCommand` ثبت می‌شود اما **در `contributes.commands` نیست**؛ بنابراین از Command Palette دیده نمی‌شود و فقط از طریق کلیک روی status bar item قابل دسترسی است.
- پنل با `createWebviewPanel('zenithDevTools', 'Zenith DevTools', ViewColumn.Two, { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [] })` باز می‌شود.
- با دریافت پیام مجاز `refresh`، اگر ویرایشگر فعال یک فایل `html` یا `zenith-html` باشد: دایرکتیوهای `zen-[a-z][a-z0-9:-]*` شمارش می‌شوند، signalها از companion خوانده می‌شوند، `fileName`، `lineCount` و آرایه‌های `directives`/`signals` با `buildDevToolsData` سقف‌دار و تمیز می‌شوند و به webview ارسال می‌گردند. اگر ویرایشگر فعال HTML نباشد پیام وضعیت راهنما ارسال می‌شود.
- پیام مجاز `connect` فعلاً فقط پاسخ می‌دهد: «CDP connection not yet implemented. For real-time data, run app with --remote-debugging-port=9222».

**سقف‌های داده در webview (`WEBVIEW_LIMITS`):** طول نام فایل ۵۱۲، تعداد signalها ۲۰۰، تعداد دایرکتیوها ۵۰۰، طول برچسب ۲۰۰، طول نوع‌ها ۸ کاراکتر، طول پیام وضعیت ۳۰۰ کاراکتر.

## تنظیمات

| تنظیم | نوع | پیش‌فرض | وضعیت در سورس |
|---|---|---|---|
| `zenith.expressionPrefix` | `string` | `"$"` | contribute شده اما در سورس فعلی خوانده نمی‌شود (بی‌اثر) |
| `zenith.validateExpressions` | `boolean` | `true` | **مصرف می‌شود**؛ با `false` اجرای Diagnostics متوقف می‌شود |
| `zenith.enableAutocomplete` | `boolean` | `true` | contribute شده اما در سورس فعلی خوانده نمی‌شود (بی‌اثر) |

## Snippets

snippetها در `snippets/zenith-snippets.json` قرار دارند و زبان `html` را هدف می‌گیرند (۱۸ مورد):

| Trigger | توضیح |
|---|---|
| `zcomp` | تعریف کامپوننت |
| `ztext` | `zen-text` |
| `zif` | `zen-if` |
| `zfor` | `zen-for` |
| `zmodel` | `zen-model` |
| `zbind` | `zen-bind` |
| `zaction` | `zen-action` |
| `zaction-mod` | `zen-action` با modifier |
| `zfetch` | `zen-fetch` |
| `zlink` | `zen-link` |
| `zrouter` | `zen-router` |
| `zresource` | `zen-resource` |
| `zperm` | `zen-permission` |
| `zrole` | `zen-role` |
| `zerror` | `zen-error` |
| `zvalidate` | `zen-validate` |
| `zpage` | قالب صفحه |
| `zmain` | بویلرپلیت `main.ts` |

## امنیت (webview و پیام‌ها)

پنل «Zenith DevTools» یک `WebviewPanel` با `enableScripts: true` است و در `src/webview.ts` سخت‌گیرانه مهار شده است:

- **CSP با nonce:** در هر بار ساخت پنل، `createNonce()` یک nonce تازهٔ ۱۶ بایتی CSPRNG (۲۴ کاراکتر base64) می‌سازد و CSP زیر تزریق می‌شود:
  `default-src 'none'; script-src 'nonce-…'; style-src 'nonce-…'; img-src ${cspSource} data:; connect-src 'none'; base-uri 'none'; form-action 'none'`.
  هیچ `'unsafe-inline'`، `'unsafe-eval'`، `<script src>` خارجی یا inline handler (`onclick=`) وجود ندارد؛ استایل‌ها فقط در `<style nonce>` هستند و `localResourceRoots` خالی است.
- **اعتبارسنجی پیام (allowlist):** هر پیام ورودی از webview با `validateWebviewMessage()` بررسی می‌شود؛ فقط `{ type: 'refresh' }` و `{ type: 'connect' }` پذیرفته می‌شوند و payload غیرشیء، نوع ناشناخته و کلیدهای آلوده به prototype pollution (`__proto__`، `constructor`، `prototype`) بی‌صدا نادیده گرفته می‌شوند.
- **رندر بدون `innerHTML`:** اسکریپت سمت webview فقط با `createElement`، `textContent` و `replaceChildren` رندر می‌کند، پیام‌های host را با `isDevToolsHostMessage` دوباره اعتبارسنجی می‌کند و داده با `cleanText`/سقف‌ها محدود می‌شود.
- **واکنش به فایل‌ها:** خواندن companion فقط از همان پوشه و با پسوند `.ts`/`.js` و با try/catch انجام می‌شود.

تست‌های امنیتی webview در [`test/webview.test.ts`](./test/webview.test.ts) هستند و به `vscode` وابسته نیستند (CSP، nonce، allowlist، نبود `innerHTML`).

## بیلد و تست

```bash
# در ریشهٔ مخزن
npx vitest run tools/vscode-extension/test/webview.test.ts

# در tools/vscode-extension
npm run typecheck
npm run lint
npm run compile
```

- تست‌های `tools/*/test/**/*.test.ts` طبق `vitest.config.ts` در اجرای ریشه هم شامل می‌شوند.
- `activationEvents`: `onLanguage:html`، `onLanguage:zenith-html`، `onCommand:zenith.createComponent`، `onCommand:zenith.createPage` (دستور `zenith.createAction` و `zenith.openDevTools` در activationEvents نیستند اما پس از فعال‌شدن افزونه در دسترس‌اند).

## محدودیت‌ها

- `zenith.expressionPrefix` و `zenith.enableAutocomplete` در سورس فعلی مصرف نمی‌شوند؛ فقط `zenith.validateExpressions` اثر دارد.
- `zenith.openDevTools` از Command Palette در دسترس نیست (فقط status bar).
- اتصال CDP در پنل webview پیاده‌سازی نشده است و پیام `connect` فقط یک پاسخ وضعیت برمی‌گرداند.
- Semantic Tokens فقط مقادیر داخل کوتیشن دوگانهٔ زیرمجموعهٔ دایرکتیوهای ذکرشده را پوشش می‌دهد (کوتیشن تک و سایر دایرکتیوها token نمی‌گیرند).
- استخراج signalها heuristic و مبتنی بر regex/اسکن براکت است و فقط `const/let/var X = { … }` یا `signal({ … })` (با type annotation اختیاری) را می‌بیند؛ برای نوع‌های پیچیده، `interface`، `new Map` و… نوعی استخراج نمی‌شود.
- `createComponent`/`createPage`/`createAction` فقط در اولین workspace folder کار می‌کنند و به workspace باز نیاز دارند.
- گرامر اختصاصی `zenith-html` فقط برای فایل‌هایی است که زبان آن‌ها `zenith-html` انتخاب شود؛ فایل‌های `.html` معمولی زبان `html` دارند.

## مستندات مرتبط

- [`@zenith/language-server`](../../packages/language-server/README.md) — سرور زبان مستقل (LSP)
- [`@zenith/eslint-plugin`](../../packages/eslint-plugin/README.md) — قواعد ESLint برای Zenith
- [افزونهٔ DevTools مرورگر](../devtools-extension/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT — بخشی از فریم‌ورک Zenith.
