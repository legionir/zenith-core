---
'@zenith/templates': patch
---

قالب PWA دیگر در بوت آفلاین خالی نمی‌آید: worker ساخته‌شده دارایی‌های تزریق‌شدهٔ `vite-plugin-pwa` را precache می‌کند (به‌جای اکتفا به `APP_SHELL`) و فهرست precache را بر اساس URL مطلق dedupe می‌کند — `Cache.addAll` فهرست تکراری را رد می‌کند (`index.html` هم در app shell و هم در manifest تزریقی هست) و در آن حالت نصب worker شکست می‌خورد. پوشش رگرسیون: «pwa template boots offline from cache and applies an sw update» در `e2e/templates-matrix.spec.ts` (job «Template fixtures + e2e (#33)»). بامپ/انتشار انجام نشده؛ این ورودی فقط بدهی نسخه‌گذاری را ثبت می‌کند.
