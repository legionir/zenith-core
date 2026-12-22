---
'@zenith/eslint-plugin': patch
---

`parse5` به `^8.1.1` بامپ شد تا advisory سطح‌بالا (DoS در parse5 7.0.0–8.1.0) از گراف وابستگی‌های تولیدی حذف شود (`GHSA-wp8c-jm64-5g84`).

`parse5@8.1.1` هم ESM است (پکیج با `"type": "module"`) و همان API مصرفی (`parseFragment` و `DefaultTreeAdapterMap`) را دارد. گراف توسعه (jsdom/@types/jsdom) هم در همین PR به خط رفع‌شدهٔ `jsdom@^29.1.0` ارتقا یافت، پس هیچ `parse5@7.x` (nested یا hoisted) باقی نمی‌ماند و دروازهٔ «production + development» هم صفر آسیب‌پذیری می‌دهد.
