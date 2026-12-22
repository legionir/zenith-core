---
'@zenith/eslint-plugin': patch
---

`parse5` به `^8.1.1` بامپ شد تا advisory سطح‌بالا (DoS در parse5 7.0.0–8.1.0) از گراف وابستگی‌های تولیدی حذف شود (`GHSA-wp8c-jm64-5g84`).

`parse5@8.1.1` هم ESM است (پکیج با `"type": "module"`) و همان API مصرفی (`parseFragment` و `DefaultTreeAdapterMap`) را دارد؛ jsdom در گراف توسعه است و روی `parse5@7.3.0` می‌ماند (nested).
