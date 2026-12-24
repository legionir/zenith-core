# Zenith DevTools Extension (`zenith-devtools-extension`)

> نسخه `1.4.0` · Manifest V3 · Chrome و Firefox · `private: true`

افزونهٔ توسعه‌دهنده برای بازرسی runtime فریم‌ورک Zenith: بازرسی Signalها، Timeline تغییرات، کامپوننت‌های ثبت‌شده، Effectها، ویژگی‌های v1.0 (fast path `zen-static`، Resourceهای destroy‌شده، آمار کش `compileExpression`، SSR storeهای فعال) و نمایشگر تعاملی گراف وابستگی (Signal → Effect → Directive → DOM) در یک popup، یک تب DevTools و یک صفحهٔ Graph Viewer مستقل؛ همه با CSP سخت‌گیرانه، بدون `innerHTML` روی دادهٔ ورودی و با اعتبارسنجی schema برای هر دادهٔ غیرقابل‌اعتماد.

## ویژگی‌ها

- **۶ تب در popup:** `Signals`، `Timeline`، `Components`، `Effects`، `⚡ v1.0`، `📊 Graph`.
- **بازخوانی خودکار با بازهٔ قابل تنظیم:** اسلایدر ۵۰۰ تا ۵۰۰۰ میلی‌ثانیه (پلهٔ ۱۰۰، پیش‌فرض ۲۰۰۰) که مقدار در `localStorage` با کلید `zenith_devtools_refresh_interval` ذخیره می‌شود (مقدار خوانده‌شده بین ۵۰۰ تا ۳۰۰۰۰ clamp می‌شود).
- **کنترل دستی:** `↻ Refresh` و `Clear All` (با تأیید).
- **تب اختصاصی `Zenith` در DevTools** از طریق `devtools_page` (`devtools.html` → `devtools-panel.js`).
- **Graph Viewer تعاملی SVG:** زوم لنگرشده به نشانگر ماوس (۰.۱۵ تا ۶)، پَن، درگ نودها، انتخاب نود و هایلایت یال‌های ورودی/خروجی، پنل جزئیات، خروجی JSON.
- **اعلان‌های محلی:** پیام `ZENITH_NOTIFICATION` با متن کوتاه (حداکثر ۲۰۰ کاراکتر، بدون کاراکتر کنترلی) به `chrome.notifications.create` می‌رسد (بدون `iconUrl`؛ آیکون پیش‌فرض مرورگر).
- **بدون درخواست دسترسی سراسری در نصب:** فقط `activeTab`، `scripting`، `notifications`؛ دسترسی دامنه‌ها در `optional_host_permissions` است.
- **امنیت:** CSP بدون `unsafe-inline`/`unsafe-eval` در manifest و `<meta>` همهٔ صفحات، رندر فقط با DOM API و `textContent`، اعتبارسنجی allowlist پیام‌ها، بررسی `sender.id`، سقف‌های سخت روی دادهٔ گراف و پاسخ بازرسی.

## ساختار فایل‌ها

```
devtools-extension/
├── manifest.json          — Manifest V3 (JSON استاندارد، بدون کامنت)
├── message-schema.js      — اعتبارسنجی/پاک‌سازی پیام‌ها و دادهٔ ورودی (#67) روی globalThis.ZenithDevtoolsSchema
├── popup.html             — UI با ۶ تب و CSP سخت‌گیرانه
├── popup.css              — استایل خارجی popup (بدون unsafe-inline)
├── popup.js               — منطق popup (رندر همهٔ پنل‌ها، بدون innerHTML)
├── graph-viewer.html      — نمایشگر گراف وابستگی (بدون اسکریپت/استایل inline)
├── graph-viewer.css       — استایل خارجی graph-viewer
├── graph-viewer.js        — منطق نمایشگر گراف وابستگی
├── content.js             — content script (ارتباط با window.__ZENITH__)
├── background.js          — service worker (اعلان‌ها، install log)
├── devtools.html          — ورودی devtools_page
├── devtools-panel.js      — ثبت تب Zenith در DevTools
├── PRIVACY.md             — سیاست حریم خصوصی (داخل بستهٔ نصب می‌شود)
├── SECURITY-FINDINGS.md   — گزارش بررسی امنیتی #67
├── package.json           — اسکریپت‌های build/lint/package
└── dist/                  — خروجی بیلد: chrome/ و firefox/
```

## بیلد و بسته‌بندی

```bash
cd tools/devtools-extension
npm run build      # node ../../scripts/build-tools.mjs --only=devtools-extension
npm run package    # همان build + ساخت zip در artifacts/tools/
npm run lint       # eslint .
```

`scripts/build-tools.mjs` هنگام بیلد:

- `manifest.version` و `package.json` version را هم‌راستا بررسی می‌کند (خطای drift).
- همهٔ فایل‌های `js|html|css|json|png|svg` (به‌جز `package.json`/`package-lock.json`) را جمع می‌کند؛ symlink در سورس را رد می‌کند.
- هر `.js` را با esbuild (`platform: browser`, `format: iife`, `target: ['chrome109', 'firefox115']`) بازتولید می‌کند.
- وجود entryها (`devtools_page`، `action.default_popup`، `background.service_worker`/`scripts`) و CSP شامل `script-src 'self'` و `object-src 'none'` را اعتبارسنجی می‌کند (`validateExtension`) و HTMLها را از نظر asset راه دور یا فایل‌های مفقود بررسی می‌کند.
- `LICENSE`، `README.md` و `PRIVACY.md` را به بسته اضافه می‌کند.
- خروجی را در `dist/chrome/` و `dist/firefox/` می‌نویسد. برای Firefox: `background.scripts` به‌جای `service_worker`، و `browser_specific_settings.gecko` با `id: "zenith-devtools@legionir.github.io"`، `strict_min_version: "115.0"` و `data_collection_permissions: { required: ["none"] }`.
- با `--package` فایل‌های `artifacts/tools/zenith-devtools-chrome-<version>.zip` و `artifacts/tools/zenith-devtools-firefox-<version>.zip` ساخته می‌شوند.

## نصب

### Chrome

1. `npm run build` را اجرا کنید (یا از `dist/chrome/` استفاده کنید).
2. به `chrome://extensions/` بروید و **Developer mode** را فعال کنید.
3. **Load unpacked** را بزنید و `tools/devtools-extension/dist/chrome` را انتخاب کنید.
4. یک صفحهٔ Zenith را باز کنید، روی آیکون افزونه بزنید یا در DevTools به تب `Zenith` بروید.

> پوشهٔ `tools/devtools-extension` (سورس) هم در Chrome قابل Load unpacked است، اما برای Firefox باید از خروجی بیلد (`dist/firefox/manifest.json`) استفاده کنید چون manifest سورس `background.service_worker` دارد و نسخهٔ Firefox با `background.scripts` ساخته می‌شود.

### Firefox

1. `npm run build` را اجرا کنید.
2. در `about:debugging#/runtime/this-firefox` روی **Load Temporary Add-on** کلیک کنید و `tools/devtools-extension/dist/firefox/manifest.json` را انتخاب کنید.

## قرارداد `window.__ZENITH__`

افزونه داده‌ها را از hook دیباگ صفحهٔ میزبان می‌خواند. اعضای مصرف‌شده در `content.js`:

| عضو | فراخوانی | خروجی موردانتظار |
|---|---|---|
| `version` | `hook.version` | رشتهٔ نسخه (پیش‌فرض در ویجت: `'unknown'`) |
| `getSignals()` | `hook.getSignals()` | آرایه‌ای از `{ id, name, value, subscriberCount }` |
| `getTimeline(limit)` | `hook.getTimeline(50)` | آخرین تغییرها با `{ signalId, signalName, oldValue, newValue, timestamp }` |
| `components` | `hook.components instanceof Map` | `Map<name, template>`؛ تعداد استفاده با `document.querySelectorAll(name).length` شمرده می‌شود و `hasTemplate: !!template` |
| `getEffects()` | `hook.getEffects()` | آرایه‌ای از `{ id, disposed, source, dependencies }` |
| `getStaticFors()` | `hook.getStaticFors()` | آرایه‌ای از `{ expr, itemCount }` (لیست‌های `zen-static` با fast path) |
| `getDestroyedResources()` | `hook.getDestroyedResources()` | آرایه‌ای از `{ name, url, destroyedAt }` |
| `getCacheStats()` | `hook.getCacheStats()` | `{ hits, misses, total, hitRatio, uniqueExpressions, size }` |
| `getActiveSSRStores()` | `hook.getActiveSSRStores()` | آرایه‌ای از شناسه‌ها (یا اشیای دارای `id`؛ در schema به `{ id }` نرمال می‌شوند) |
| `getDependencyGraph()` | در Graph Viewer / دکمهٔ Graph popup | `GraphSnapshot`: `{ nodes, edges, counts?, generatedAt? }` |
| `clearTimeline()` | با پیام `ZENITH_CLEAR` | پاک‌سازی Timeline |
| `clearDependencyGraph()` | با پیام `ZENITH_CLEAR` | پاک‌سازی گراف وابستگی |

اگر hook وجود نداشته باشد یا `installed` نباشد، popup پیام «❌ Zenith در این صفحه فعال نیست» را نشان می‌دهد.

### شکل `GraphSnapshot`

```json
{
  "generatedAt": 1730000000000,
  "counts": { "signals": 1, "effects": 1, "directives": 1, "dom": 1, "edges": 3 },
  "nodes": [
    { "id": "sig:count", "type": "signal", "label": "count", "value": 3 },
    { "id": "eff:1", "type": "effect", "label": "effect #1", "deps": ["sig:count"] },
    { "id": "dir:text:1", "type": "directive", "directiveType": "zen-text", "elementSelector": "#app", "expression": "$count" },
    { "id": "dom:1", "type": "dom", "domTag": "span" }
  ],
  "edges": [
    { "from": "sig:count", "to": "eff:1", "type": "triggers" },
    { "from": "eff:1", "to": "dir:text:1", "type": "drives" },
    { "from": "dir:text:1", "to": "dom:1", "type": "updates" }
  ]
}
```

- نوع‌های نود رنگی در Viewer: `signal` (آبی دایره)، `effect` (نارنجی لوزی)، `directive` (بنفش مستطیل)، `dom` (سبز مربع).
- یال‌های رسم‌شده در Viewer: `Signal → Effect` (خوانده‌شدن)، `Effect → Directive` (هدایت)، `Directive → DOM` (به‌روزرسانی).

## پنل‌های popup

| تب | داده‌ها و نمایش |
|---|---|
| **Signals** | برای هر signal: `#id`، نام (اگر موجود)، `subscriberCount subs` و مقدار. مقدار به‌صورت شیء با `JSON.stringify(value, null, 2)` و در غیر این صورت با `String(value)` آماده می‌شود و به ۲۰۰ کاراکتر + `...` بریده می‌شود. توجه: `sanitizeInspectionResponse` مقدار را با `cleanText` نرمال می‌کند (رشته/عدد/بولی)؛ برای مقدار شیء نتیجه رشتهٔ خالی است. |
| **Timeline** | آخرین ۲۰ مورد از Timeline به‌صورت معکوس (`slice(-20).reverse()`)؛ زمان محلی، `Signal #id (name)`، `oldValue → newValue` (مقادیر با `formatVal` تا ۵۰ کاراکتر). |
| **Components** | هر کامپوننت ثبت‌شده به‌شکل `<name>` و در صورت استفاده در DOM، `used Nx`. |
| **Effects** | هر effect: `Effect #id`، `source` (اگر موجود)، وضعیت `Active`/`Disposed` و در صورت وجود وابستگی‌ها: `Deps: a, b`. |
| **⚡ v1.0** | چهار کارت: (۱) **zen-static Fast Path:** تعداد لیست‌ها و مجموع `itemCount` + لیست با نشان `STATIC`، `expr` و تعداد آیتم‌ها؛ (۲) **Resourceهای Destroy شده:** تعداد، زمان آخرین destroy و آخرین ۱۰ مورد (معکوس) با نام، `url` و زمان؛ (۳) **کش `compileExpression`:** hits، misses، نوار و درصد Hit Ratio و `Unique expressions`؛ (۴) **SSR Storeهای فعال:** تعداد و لیست `🌐 Request: <id>`. رندر این تب lazy است: داده در `window._v1Data` نگه داشته می‌شود و با فعال‌شدن تب رندر می‌شود. |
| **📊 Graph** | توضیح Viewer و دکمهٔ `📊 Open Graph Viewer` با ناحیهٔ وضعیت. کلیک روی خود تب Graph هم `loadGraph()` را اجرا می‌کند. |

### کنترل‌ها و بازخوانی خودکار

- **`↻ Refresh`:** فراخوانی فوری `fetchData()` برای تب فعال.
- **`Clear All`:** پس از `confirm('Clear all DevTools data?')` پیام `ZENITH_CLEAR` به تب فعال می‌فرستد (پاک‌سازی Timeline و گراف وابستگی در hook) و سپس دوباره داده می‌گیرد.
- **اسلایدر بازهٔ بازخوانی:** `input[type=range]` با `min=500`، `max=5000`، `step=100`، پیش‌فرض ۲۰۰۰؛ برچسب کنار آن مقدار فعلی را با `ms` نشان می‌دهد. با هر تغییر، `restartAutoRefresh(ms)` تایمر `setInterval(fetchData, ms)` را بازسازی و مقدار را در `localStorage` ذخیره می‌کند.
- خواندن مقدار ذخیره‌شده در `getRefreshInterval()`: مقدار نامعتبر ⇒ ۲۰۰۰؛ مقدار خارج از محدودهٔ ۵۰۰ تا 30000 به همان محدوده clamp می‌شود (اسلایدر UI فقط تا ۵۰۰۰ را نشان می‌دهد، اما مقداری مثل ۱۰۰۰۰ که در `localStorage` باشد در label/تایمر استفاده می‌شود و اسلایدر به ۵۰۰۰ می‌افتد).
- از آنجا که popup هنگام باز شدن `fetchData()` را اجرا و تایمر را شروع می‌کند، تا وقتی popup باز است هر `ms` میلی‌ثانیه درخواست `ZENITH_REFRESH` ارسال می‌شود.

### جریان دادهٔ popup

1. `chrome.tabs.query({ active: true, currentWindow: true })` تب فعال را می‌یابد.
2. `chrome.tabs.sendMessage(tabId, { type: 'ZENITH_REFRESH' })` به تب ارسال می‌شود.
3. `content.js` در همان تب (در صورت وجود) به `window.__ZENITH__` نگاه می‌کند و یک پاسخ همگام با `{ installed, version, signalCount, signals, timeline, components, effects, staticFors, destroyedResources, cacheStats, activeSSRStores }` برمی‌گرداند (`return true` نمی‌دهد چون پاسخ همگام است).
4. popup پاسخ را با `schema.sanitizeInspectionResponse(response)` پاک‌سازی می‌کند و در صورت معتبر بودن رندر می‌کند؛ در غیر این صورت پیام «❌ پاسخ نامعتبر از content script (schema)» نمایش می‌دهد.
5. خطاهای `chrome.runtime.lastError` (مثلاً نبود گیرنده در تب) با پیام «❌ خطا در ارتباط: …» (حداکثر ۵۰ کاراکتر) نشان داده می‌شوند.

## Graph Viewer

### باز کردن

- از popup (تب `📊 Graph` یا دکمهٔ `Open Graph Viewer`): `chrome.scripting.executeScript` در تب فعال `window.__ZENITH__.getDependencyGraph()` را اجرا می‌کند، خروجی را با `sanitizeGraphPayload` اعتبارسنجی می‌کند، به JSON تبدیل و با `btoa(unescape(encodeURIComponent(json)))` به base64 کد می‌کند و `graph-viewer.html?data=<b64>` را در تب جدید باز می‌کند (`chrome.runtime.getURL`).
- مستقیماً با باز کردن `graph-viewer.html` (یا تزریق/سرو داده در صفحه): منبع داده به ترتیب اولویت در `loadSnapshot()`:
  1. `window.__ZENITH__.getDependencyGraph()` (حالت زنده)
  2. `window.__ZENITH_GRAPH_DATA__` (payload inline صفحهٔ میزبان)
  3. `?data=<base64-JSON>` در query string
  4. در نبود همه: حالت خالی (نمونهٔ دمو خودکار بارگذاری نمی‌شود؛ با دکمهٔ «نمونه‌ی دمو»).
- هر منبع پیش از پذیرش از `sanitizeGraphPayload` عبور می‌کند؛ payload نامعتبر با toast «داده‌ی … نامعتبر است (<reason>) — نادیده گرفته شد.» رد می‌شود و به منبع بعدی می‌رود.

### کنترل‌ها

| کنترل | رفتار |
|---|---|
| چرخ ماوس | زوم با گام `1.12` (به داخل/بیرون) و محدودهٔ `0.15` تا `6`، لنگرشده به موقعیت نشانگر (`zoomAt`)؛ `preventDefault` برای جلوگیری از اسکرول صفحه |
| درگ روی فضای خالی | پَن کردن viewport (ترنسفورم `translate(panX, panY) scale(zoom)`) |
| درگ روی نود | جابه‌جایی آزاد نود (`fx`/`fy` تا رها شدن) |
| کلیک روی نود | انتخاب نود، هایلایت یال‌های ورودی/خروجی و نمایش جزئیات در پنل کنار (`#panel`) |
| کلیک روی فضای خالی | لغو انتخاب |
| `تنظیم زوم` | بازگرداندن زوم به ۱ و پَن به صفر (`resetZoom`) |
| `نمونه‌ی دمو` | بارگذاری `SAMPLE` داخلی (۴ سیگنال، ۴ افکت، ۴ دایرکتیو، ۴ DOM، ۱۲ یال) |
| `بازخوانی زنده` | اجرای دوبارهٔ `loadSnapshot()` و toast «گراف از DevTools بازخوانی شد.» |
| `خروجی JSON` | دانلود `zenith-dependency-graph.json` از snapshot فعلی (یا ساختار خالی) با `Blob` و `URL.createObjectURL` |

- شمارنده‌های بالای صفحه (سیگنال/افکت/دایرکتیو/DOM) با ارقام فارسی (`toFa`) نمایش داده می‌شوند؛ اگر `counts` در snapshot نباشد از نوع نودها شمرده می‌شود.
- با تغییر اندازهٔ پنجره، layout دوباره محاسبه می‌شود؛ با `visibilitychange` درگ‌ها/پَن نیمه‌کاره ریست می‌شوند تا نودها گیر نکنند.
- همهٔ متن‌های SVG و پنل با `createElementNS`/`textContent` ساخته می‌شوند (بدون HTML رشته‌ای).

## پنل DevTools

- `manifest.json` فیلد `devtools_page: "devtools.html"` دارد.
- `devtools.html` ابتدا `message-schema.js` و سپس `devtools-panel.js` را بارگذاری می‌کند؛ `devtools-panel.js` با `chrome.devtools.panels.create('Zenith', null, 'popup.html', …)` تب اختصاصی «Zenith» را در DevTools می‌سازد که همان popup را نشان می‌دهد.
- `background.js` هم در سطح بالا `chrome.devtools.panels.create(...)` را صدا می‌زند (علاوه بر ثبت `onInstalled` و listener پیام‌ها). توجه: API `chrome.devtools` مخصوص صفحات DevTools است؛ ثبت واقعی پنل از مسیر `devtools.html`/`devtools-panel.js` انجام می‌شود. رفتار دقیق این فراخوانی در service worker مرورگر واقعی در این محیط تست نشده است.

## پیام‌ها و schema

### انواع پیام

| نوع | فرستنده → گیرنده | رفتار |
|---|---|---|
| `ZENITH_CHECK` / `ZENITH_REFRESH` | popup → content script | بازرسی hook و پاسخ همگام با داده‌ها (یا `{ installed: false }`) |
| `ZENITH_CLEAR` | popup → content script | فراخوانی `clearTimeline()` و `clearDependencyGraph()` در صورت وجود و پاسخ `{ success: true }` |
| `ZENITH_NOTIFICATION` | هر صفحه → background | `validateNotification`: `{ type, text }` با متن غیرخالی، حداکثر ۲۰۰ کاراکتر و بدون کاراکتر کنترلی؛ سپس `chrome.notifications.create` |

- در `content.js` فقط `allowedTypes: ['ZENITH_CHECK', 'ZENITH_REFRESH', 'ZENITH_CLEAR']` پذیرفته می‌شود و در `background.js` فقط `ZENITH_NOTIFICATION` (از طریق `validateNotification`).
- همهٔ listenerها ابتدا `isTrustedSender(sender, chrome.runtime.id)` را بررسی می‌کنند (`sender.id === runtimeId`)؛ پیام نامعتبر یا از فرستندهٔ دیگر **بی‌صدا نادیده** گرفته می‌شود (بدون throw/console).
- `validateRuntimeMessage` فقط plain object با کلیدهای امن و `type` رشته‌ای در allowlist را می‌پذیرد؛ دلایل رد: `not-a-plain-object`، `unsafe-keys`، `missing-type`، `unknown-type`.

### API ماژول `message-schema.js` (روی `globalThis.ZenithDevtoolsSchema`)

| عضو | توضیح |
|---|---|
| `LIMITS` | سقف‌های سخت (جدول پایین) |
| `RUNTIME_MESSAGE_TYPES` | `['ZENITH_CHECK', 'ZENITH_REFRESH', 'ZENITH_CLEAR', 'ZENITH_NOTIFICATION']` |
| `UNSAFE_KEYS` | `['__proto__', 'constructor', 'prototype']` |
| `isPlainObject(v)` | فقط شیء ساده (prototype برابر `Object.prototype` یا `null`، نه آرایه) |
| `hasUnsafeKeys(v, depth)` | جست‌وجوی بازگشتی (تا عمق ۴) برای کلیدهای ناامن |
| `isTrustedSender(sender, runtimeId)` | بررسی `sender.id === runtimeId` |
| `validateRuntimeMessage(msg, { allowedTypes }?)` | `{ ok: true, type, message }` یا `{ ok: false, reason }` |
| `validateNotification(msg)` | `{ text }` یا `null` |
| `cleanText(value, maxLength?)` | رشته/عدد/بولی را به رشتهٔ محدود تبدیل می‌کند؛ برای شیء رشتهٔ خالی؛ برش با `…` |
| `escapeHtml(value)` | escape استاندارد HTML برای متن محدود |
| `clampCount(value, max)` | عدد صحیح نامنفی و محدود به `max` (مقدار غیرعددی/NaN ⇒ ۰) |
| `sanitizeGraphNode(node)` | فقط فیلدهای شناخته‌شدهٔ نود؛ در ناسازگاری `null` |
| `sanitizeGraphEdge(edge)` | `from`/`to` رشتهٔ غیرخالی و `type` اختیاری؛ در ناسازگاری `null` |
| `sanitizeGraphPayload(data)` | `{ ok: true, value }` یا `{ ok: false, reason }`؛ یال‌های معلق حذف می‌شوند |
| `sanitizeInspectionResponse(response)` | پاسخ content script را به ساختار شناخته‌شده نرمال می‌کند (`installed: true/false`، آرایه‌ها سقف‌دار و متن‌ها پاک) |

### سقف‌های سخت (`LIMITS`)

| ثابت | مقدار | کاربرد |
|---|---|---|
| `stringLength` | `500` | طول پیش‌فرض `cleanText` |
| `notificationText` | `200` | متن اعلان |
| `graphNodes` | `2000` | حداکثر نود گراف (و سقف تعداد signalهای بازرسی) |
| `graphEdges` | `5000` | حداکثر یال گراف |
| `graphStringLength` | `300` | حداکثر طول رشته‌های گراف/بازرسی |
| `graphArrayLength` | `200` | حداکثر طول آرایه‌های گراف/بازرسی (timeline، components، effects، deps و…) |

- `sanitizeGraphPayload`: `nodes` الزامی و آرایه است؛ `edges` اختیاری (پیش‌فرض `[]`)؛ بیش از سقف ⇒ رد کل payload (`too-many-nodes` / `too-many-edges`)؛ نود/یال ناسازگار ⇒ رد کل (`bad-node` / `bad-edge`)؛ یال با `from`/`to` ناموجود در نودها حذف می‌شود؛ `counts` با `clampCount` محدود می‌شود و `generatedAt` فقط اگر عدد متناهی باشد نگه داشته می‌شود.
- مقدار نود گراف فقط `string | number | boolean | null` پذیرفته می‌شود؛ شیء/تابع ⇒ رد کل payload.
- در `sanitizeInspectionResponse` طول `version` به ۶۴، `subscriberCount`/`used`/`itemCount`/`signalCount` به ۱٬۰۰۰٬۰۰۰، `hits`/`misses`/`uniqueExpressions`/`size` به ۱٬۰۰۰٬۰۰۰٬۰۰۰ و `hitRatio` به بازهٔ ۰..۱ محدود می‌شوند.

## مجوزها و حریم خصوصی

| مجوز | محل استفاده | دلیل |
|---|---|---|
| `activeTab` | `popup.js` (`chrome.tabs.query` و `sendMessage` به تب فعال) | بازرسی همان تبی که ابزار روی آن باز شده |
| `scripting` | `popup.js` (`chrome.scripting.executeScript` برای خواندن `window.__ZENITH__.getDependencyGraph()`) | دسترسی به دادهٔ دیباگ درون صفحه |
| `notifications` | `background.js` (`chrome.notifications.create`، بدون `iconUrl`) | اعلان محلی تغییرات state |
| `optional_host_permissions` (`http://*/*`, `https://*/*`) | فقط با تأیید صریح کاربر | بازرسی عمیق‌تر تب‌های غیرفعال، در صورت اجازهٔ کاربر |

- `host_permissions` در manifest وجود ندارد (بدون دسترسی سراسری خاموش) و `tabs`، `webRequest` و `declarativeNetRequest` درخواست نشده‌اند.
- [PRIVACY.md](./PRIVACY.md) سیاست حریم خصوصی است: هیچ جمع‌آوری، ارسال یا ذخیره‌سازی داده خارج از مرورگر وجود ندارد؛ متن اعلان‌ها محلی است؛ هیچ درخواست شبکه‌ای (`fetch`/`WebSocket`/اسکریپت یا استایل راه دور) در کد نیست (گیت‌های build و `scripts/test/extension-store.test.mjs`).

## امنیت

- **CSP (`content_security_policy.extension_pages` و `<meta>` صفحات `popup.html`، `devtools.html`، `graph-viewer.html`):**
  `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
  بدون `'unsafe-inline'` و بدون `'unsafe-eval'`؛ هیچ `<style>`، `style=""` یا inline handler در HTML نیست؛ همهٔ `<script>`ها `src` دارند و همهٔ صفحات ابتدا `message-schema.js` را بارگذاری می‌کنند.
- **رندر امن:** `popup.js` و `graph-viewer.js` فقط از `createElement`/`createElementNS`، `textContent`، `replaceChildren` و `document.createTextNode` استفاده می‌کنند؛ در کل فایل‌های JS افزونه `innerHTML`، `outerHTML`، `insertAdjacentHTML`، `document.write`، `eval(` و `new Function(` وجود ندارد (گیت: `scripts/test/extension-csp.test.mjs`).
- **اعتبارسنجی ورودی:** همهٔ داده‌های غیرقابل‌اعتماد (پیام‌های `chrome.runtime.onMessage`، خروجی `chrome.scripting.executeScript` از صفحهٔ میزبان، `window.__ZENITH_GRAPH_DATA__` و `?data=` در Graph Viewer، پاسخ content script) پیش از مصرف از schema رد می‌شوند؛ allowlist به‌جای denylist، رد کلیدهای prototype pollution و سقف‌های سخت.
- **فرستندهٔ مورد اعتماد:** بررسی `sender.id === chrome.runtime.id` در `background.js`، `content.js` و `popup.js`.
- جزئیات بررسی در [SECURITY-FINDINGS.md](./SECURITY-FINDINGS.md).

## تست‌ها

تست‌های مرتبط در ریشهٔ مخزن (با Vitest اجرا می‌شوند):

```bash
npx vitest run scripts/test/devtools-extension.test.mjs scripts/test/devtools-message-schema.test.mjs scripts/test/extension-csp.test.mjs scripts/test/extension-store.test.mjs
```

- `devtools-extension.test.mjs` — MV3 بودن manifest، نبود `host_permissions`، CSP و نبود اسکریپت inline در صفحات.
- `devtools-message-schema.test.mjs` — اعتبارسنجی پیام‌ها، سقف‌ها، حذف یال معلق و رفتار schema.
- `extension-csp.test.mjs` — CSP سخت‌گیرانه در manifest و صفحات، نبود sinkهای خطرناک.
- `extension-store.test.mjs` — هم‌راستایی `PRIVACY.md` با مجوزهای واقعی و بستهٔ نصب.

## محدودیت‌ها و نکات شناخته‌شده

- **`content.js` در manifest ثبت نشده است:** نه `content_scripts` دارد و نه `host_permissions`؛ popup هم آن را تزریق نمی‌کند (تنها `chrome.scripting.executeScript` موجود در `popup.js` مربوط به `getDependencyGraph` برای Graph Viewer است). بنابراین تب‌های Signals/Timeline/Components/Effects/v1 فقط وقتی داده می‌گیرند که `content.js` از قبل در صفحهٔ مقصد بارگذاری شده باشد؛ در غیر این صورت popup خطای ارتباط (`Receiving end does not exist`) را نشان می‌دهد. Graph Viewer مستقل از این موضوع کار می‌کند چون از `chrome.scripting.executeScript` استفاده می‌کند.
- `background.js` در سطح بالا `chrome.devtools.panels.create` را صدا می‌زند؛ در حالی که API `chrome.devtools` مخصوص صفحات DevTools است و ثبت اصلی پنل توسط `devtools.html`/`devtools-panel.js` انجام می‌شود. اثر این فراخوانی در service worker مرورگر واقعی در این محیط تست نشده است.
- اعلان‌ها `iconUrl` ندارند (آیکون پیش‌فرض مرورگر استفاده می‌شود).
- برچسب نسخه در `popup.html` به‌صورت استاتیک `v1.0.0` است و پس از اولین پاسخ موفق با `data.version` (مثلاً `v1.4.0`) جایگزین می‌شود.
- `graph-viewer.js` مقدار `?data=` را با `JSON.parse(atob(qs))` دیکد می‌کند، در حالی که `popup.js` آن را UTF-8-safe (`btoa(unescape(encodeURIComponent(json)))`) کد می‌کند؛ برای نام‌های غیر-ASCII احتمال mojibake وجود دارد.
- اسلایدر UI حداکثر ۵۰۰۰ms نشان می‌دهد، اما مقدار ذخیره‌شده تا ۳۰۰۰۰ms پذیرفته می‌شود.
- نمونهٔ دمو به‌صورت خودکار بارگذاری نمی‌شود؛ در نبود داده، حالت خالی نمایش داده می‌شود و باید «بازخوانی زنده» یا «نمونه‌ی دمو» زده شود.
- مقدار شیء در سیگنال‌ها پس از `sanitizeInspectionResponse` به رشتهٔ خالی تبدیل می‌شود (چون `cleanText` فقط رشته/عدد/بولی را نگه می‌دارد).
- تست واقعی در Chrome/Firefox (بارگذاری افزونه، تزریق content script، اعلان‌ها، Graph Viewer) در این محیط انجام نشده است؛ توضیحات بالا قرارداد سورس فعلی است.

## مستندات مرتبط

- [`PRIVACY.md`](./PRIVACY.md) — سیاست حریم خصوصی
- [`SECURITY-FINDINGS.md`](./SECURITY-FINDINGS.md) — گزارش امنیتی #67
- [`@zenith/devtools-core`](../../packages/devtools-core/README.md) — هستهٔ دادهٔ DevTools و `RuntimeGraph`
- [`@zenith/devtools`](../../packages/devtools/README.md) — لایهٔ سازگاری DevTools
- [افزونهٔ VSCode](../vscode-extension/README.md)
- [README ریشه](../../README.md)

## مجوز

MIT — بخشی از فریم‌ورک Zenith.
