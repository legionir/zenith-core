---
---

#266: گیت audit (گام `npm audit --audit-level=low` در CI) حالا از `scripts/audit-gate.mjs --mode full`
رد می‌شود: همان سخت‌گیری برای کل درخت prod+dev، به‌اضافهٔ استثنای مستند، `scope: dev-only` و
منقضی‌شونده در `scripts/audit-allowlist.json` (بدون `|| true`). گیت production
(`npm audit --omit=dev --audit-level=high`) دست‌نخورده و بدون استثناست و استثنا هرگز شامل درختی
که به prod می‌رسد نمی‌شود. شش advisory زنجیرهٔ dev-only پکیج `adapter-edge`
(linkedom → htmlparser2 → domutils) تا ۲۰۲۷-۰۱-۲۱ مجاز شده‌اند و #266 آن‌ها را با جایگزینی
`linkedom` برمی‌دارد. هیچ نسخه‌ای bump نمی‌شود.
