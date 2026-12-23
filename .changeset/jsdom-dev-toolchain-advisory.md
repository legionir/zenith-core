---
'@zenith/compiler': patch
'@zenith/adapter-node': patch
'@zenith/ssr': patch
---

`jsdom` در گراف توسعه به `^29.1.0` و `@types/jsdom` به `^28.0.3` ارتقا یافت تا `parse5` آسیب‌پذیر (7.x) از درخت dev حذف شود و دروازهٔ «production + development» سبز شود؛ بازهٔ peer اختیاری `jsdom` در `@zenith/compiler`، `@zenith/adapter-node` و `@zenith/ssr` به `^24.0.0 || ^29.1.0` بازتر شد (فقط widening، بدون شکستن مصرف‌کنندهٔ فعلی). بامپ/انتشار انجام نشده؛ این ورودی فقط بدهی نسخه‌گذاری را ثبت می‌کند.
