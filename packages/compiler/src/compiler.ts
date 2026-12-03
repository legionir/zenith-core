/** Established compiler import facade; one canonical factory and classification sets. */
import type { TemplateStateTypes } from './template-typecheck';
export { compileTemplate } from './engine';
export { COMPILABLE_DIRECTIVES, RUNTIME_DIRECTIVES } from './directives';
export type { CompiledTemplate } from './types';

/**
 * Canonical compiler options (#50: `CompilerOptions` is the one unique
 * public name; `CompileOptions` below is the deprecated alias).
 *
 * NOTE: `types.ts` keeps an identical internal copy for `engine.ts` /
 * `session.ts` — those modules cannot import this facade (compiler →
 * engine → compiler would cycle, forbidden by #79 no-circular). Keep both
 * in sync; the public export is this one.
 * @public
 */
export interface CompilerOptions {
  /**
   * اگر true، در صورت وجود directive پشتیبانی‌نشده خطا پرتاب کند.
   * اگر false (پیش‌فرض)، warning چاپ کند و directive را به runtime بسپارد.
   */
  strict?: boolean;
  /**
   * قرارداد اختیاری نوع state برای type-safe opt-in (#111).
   *
   * غایب = حالت legacy (بدون هیچ تحلیلی). حاضر = موتور مشترک
   * `analyzeTemplateTypes` روی template اجرا می‌شود؛ یافته‌ها (ZEN-502)
   * در حالت عادی به `warnings` می‌روند و در حالت `strict` build را
   * می‌شکنند (throw). کلیدها با/بدون `$` پذیرفته‌اند.
   */
  stateTypes?: TemplateStateTypes;
}

/** @public @deprecated Use CompilerOptions. */
export type CompileOptions = CompilerOptions;

/**
 * #111 — موتور مشترک typecheck قالب (compiler و language-server).
 * @public
 */
export {
  analyzeTemplateTypes,
  type TemplateStateTypes,
  type TemplateTypeDiagnostic,
  type TemplateTypeIssueKind,
} from './template-typecheck';
