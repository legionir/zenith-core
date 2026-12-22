---
'@zenith/templates': patch
---

boot آفلاین قالب PWA دیگر به هدر `Vary` میزبان (مثلاً `Vary: Origin` که `vite preview` می‌فرستد) وابسته نیست: هر چهار `cache.match` سرویس‌ورکر با `ignoreVary: true` انجام می‌شوند. مرحلهٔ `install` کش را با درخواست‌های بدون هدر پر می‌کند (طبق spec فهرست هدر درخواست در `addAll` خالی است)، اما زیرمنابع CORS (اسکریپت `crossorigin`) هدر `Origin` می‌فرستند؛ lookup وابسته به Vary بی‌صدا miss می‌شد و دارایی کش‌شده سرو نمی‌شد (`net::ERR_FAILED` روی `/index.zenith.js` و خالی ماندن شمارنده پس از reload آفلاین). پوشش: همان تست «pwa template boots offline from cache and applies an sw update» در job «Template fixtures + e2e (#33)». بامپ/انتشار انجام نشده؛ این ورودی فقط بدهی نسخه‌گذاری را ثبت می‌کند.
