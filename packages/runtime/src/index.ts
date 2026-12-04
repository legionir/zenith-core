/** Public runtime facade; implementation leaves share one canonical Zen. @packageDocumentation */
// IMP-RUNT-02، IMP-RUNT-03، IMP-RUNT-04، IMP-RUNT-08 — شناسه‌های ردیابی سری
// بهبودهای runtime؛ پیاده‌سازی در start.ts (teardown/delegation)، stop.ts
// (پاکسازی registryها) و zen.ts (perf) است و این facade سطح عمومی بهبودیافته را
// re-export می‌کند. در CHANGELOG توصیف جداگانه‌ای برای این چهار شناسه باقی
// نمانده است؛ ردیابی در docs/TRACEABILITY.md.
export { Zen } from './zen';
export type { PerfMeasure, ZenPerf, ZenithPlugin, ZenStartOptions, ZenApi } from './api-types';
export {
  zenStartOptions,
  ZEN_START_OPTIONS_DEFAULTS,
  zenStartOptionsSchema,
  resolveZenStartOptions,
} from './options';
export * from './exports';
