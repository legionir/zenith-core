import type { Dependency } from '@zenith/dependency-graph';
/** @public */
export interface CompiledTemplate {
  /** کد JavaScript تولیدشده. */
  code: string;
  /** وابستگی‌های استخراج‌شده. */
  dependencies: Dependency[];
  /** تعداد عناصر. */
  elementCount: number;
  /** تعداد Effect های تولیدشده. */
  effectCount: number;
  /** آیا قالب static است (هیچ Effect ندارد)؟ */
  isStatic: boolean;
  /**
   * لیست directiveهایی که compiler نتوانست compile کند و به runtime سپرده‌اند.
   * هر مورد شامل: { directive, value, elementPath }
   *
   * اگر این لیست خالی نباشد، generated module باید runtime walker را
   * پس از render() فراخوانی کند تا این directiveها پردازش شوند.
   */
  runtimeDirectives: Array<{ directive: string; value: string; elementPath: string }>;
  /**
   * Warningهای تولیدشده در حین compile (مثلاً syntax error در expression).
   */
  warnings: string[];
}

/**
 * Re-exported from the facade `compiler.ts`, where the single canonical
 * definition lives (#50; GH#56: a second copy here produced a
 * `CompilerOptions$1` duplicate). `engine.ts` / `session.ts` keep
 * importing it from here to avoid a facade cycle (#79).
 * @public
 */
export type { CompilerOptions, CompileOptions } from './compiler';
