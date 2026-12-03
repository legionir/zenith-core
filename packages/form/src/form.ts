// Compatibility facade. Factory/type/lifetime changes are tracked separately
// from implementation moves in the migration ledger.
import type { ValidationRule, Validator, ValidationResult, WizardStep } from './form-types';
export { FormStore } from './form-store';
export { createAdvancedForm } from './form-advanced';
export { createWizardForm } from './form-wizard';
export { createReactiveForm } from './form-reactive';
export { createForm } from './form-factory';

/**
 * Unified reactive form options (#50 / #128: یکسان‌سازی `FormOptions` و
 * `AdvancedFormOptions`). Single definition lives here in the facade
 * (GH#56: a second copy in `form-types.ts` produced `FormOptions$1` /
 * `AdvancedFormOptions$1` duplicates in the rolled-up declarations);
 * `form-types.ts` re-exports it so implementation modules keep importing
 * it from there without a facade cycle (#79).
 * @public
 */
export interface FormOptions<T extends Record<string, unknown> = Record<string, unknown>> {
  initialValues?: T;
  /** #128: قواعد رشته‌ای اعتبارسنجی به ازای هر فیلد (مثلاً `'required|email'`) */
  rules?: Partial<Record<keyof T, string>>;
  validation?: { [K in keyof T]?: ValidationRule<T[K]> | ValidationRule<T[K]>[] };
  validate?: { [K in keyof T]?: Validator<T[K], T> | Validator<T[K], T>[] };
  validateForm?: (values: T) => ValidationResult;
  schema?: {
    parse: (values: unknown) => unknown;
    safeParse: (values: unknown) => {
      success?: boolean;
      ok?: boolean;
      error?: unknown;
      issues?: Array<{ path?: string; message?: string }>;
      data?: unknown;
      value?: unknown;
    };
  };
  /** #128: گام‌های چندمرحله‌ای (Wizard) در همان ورودی یکپارچهٔ `createForm` */
  steps?: WizardStep[];
  onSubmit?: (values: T) => void | Promise<void>;
  autoSave?: {
    enabled: boolean;
    interval?: number;
    handler: (values: T) => void | Promise<void>;
  };
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

/**
 * @deprecated از `FormOptions<T>` یکپارچه استفاده کنید (#50).
 * @public
 */
export interface AdvancedFormOptions<T extends Record<string, unknown>> extends FormOptions<T> {
  initialValues: T;
}

export type * from './form-types';
