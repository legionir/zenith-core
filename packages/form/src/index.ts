import { signal, type Signal } from '@zenith/state';

export interface ValidationResult {
  valid: boolean;
  error: string | null;
  rule?: string;
}

export type SyncRuleFn = (
  value: any,
  allValues?: Record<string, any>,
  param?: string,
) => ValidationResult | boolean;

export type AsyncRuleFn = (
  value: any,
  allValues?: Record<string, any>,
  param?: string,
) => Promise<ValidationResult>;

const customSyncRules = new Map<string, SyncRuleFn>();
const customAsyncRules = new Map<string, AsyncRuleFn>();

export function defineRule(name: string, fn: SyncRuleFn): void {
  customSyncRules.set(name, fn);
}

export function defineAsyncRule(name: string, fn: AsyncRuleFn): void {
  customAsyncRules.set(name, fn);
}

export function clearCustomRules(): void {
  customSyncRules.clear();
  customAsyncRules.clear();
}

function isEmpty(val: unknown): boolean {
  return val === null || val === undefined || (typeof val === 'string' && val.trim() === '');
}

function luhnCheck(numStr: string): boolean {
  const digits = numStr.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function getValueByPath(obj: Record<string, any> | undefined, path: string): any {
  if (!obj) return undefined;
  if (path in obj) return obj[path];
  const parts = path.split('.');
  let cur: any = obj;
  for (const part of parts) {
    if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
    cur = cur[part];
  }
  return cur;
}

function splitCommaRespectingBraces(input: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '{' || ch === '(' || ch === '[') depth++;
    else if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);

    if (ch === ',' && depth === 0) {
      const trimmed = current.trim();
      if (trimmed) result.push(trimmed);
      current = '';
    } else {
      current += ch;
    }
  }
  const tail = current.trim();
  if (tail) result.push(tail);
  return result;
}

function parseRules(rules: string | string[]): Array<{ name: string; param?: string }> {
  const list = Array.isArray(rules)
    ? rules
    : splitCommaRespectingBraces(String(rules ?? ''));

  return list.map((raw) => {
    const idx = raw.indexOf(':');
    if (idx === -1) return { name: raw };
    return { name: raw.slice(0, idx).trim(), param: raw.slice(idx + 1) };
  });
}

function runBuiltinSyncRule(
  name: string,
  param: string | undefined,
  value: any,
  allValues?: Record<string, any>,
): ValidationResult {
  if (customSyncRules.has(name)) {
    const res = customSyncRules.get(name)!(value, allValues, param);
    if (typeof res === 'boolean') {
      return { valid: res, error: res ? null : `خطا در قانون ${name}`, rule: name };
    }
    return { valid: res.valid, error: res.error ?? null, rule: res.rule ?? name };
  }

  if (name === 'required') {
    const valid = !isEmpty(value);
    return { valid, error: valid ? null : 'این فیلد الزامی است', rule: 'required' };
  }

  if (name !== 'equals' && name !== 'equalsField' && isEmpty(value)) {
    return { valid: true, error: null };
  }

  switch (name) {
    case 'email': {
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value));
      return { valid, error: valid ? null : 'فرمت ایمیل معتبر نیست', rule: 'email' };
    }
    case 'url': {
      try {
        const u = new URL(String(value));
        const valid = u.protocol === 'http:' || u.protocol === 'https:';
        return { valid, error: valid ? null : 'آدرس وب معتبر نیست', rule: 'url' };
      } catch {
        return { valid: false, error: 'آدرس وب معتبر نیست', rule: 'url' };
      }
    }
    case 'min': {
      const n = Number(param);
      if (typeof value === 'number') {
        const valid = !Number.isNaN(value) && value >= n;
        return { valid, error: valid ? null : `مقدار باید حداقل ${n} باشد`, rule: 'min' };
      }
      const valid = String(value).length >= n;
      return { valid, error: valid ? null : `حداقل ${n} کاراکتر وارد کنید`, rule: 'min' };
    }
    case 'max': {
      const n = Number(param);
      if (typeof value === 'number') {
        const valid = !Number.isNaN(value) && value <= n;
        return { valid, error: valid ? null : `مقدار باید حداکثر ${n} باشد`, rule: 'max' };
      }
      const valid = String(value).length <= n;
      return { valid, error: valid ? null : `حداکثر ${n} کاراکتر مجاز است`, rule: 'max' };
    }
    case 'pattern': {
      const re = new RegExp(param ?? '');
      const valid = re.test(String(value));
      return { valid, error: valid ? null : 'فرمت ورودی معتبر نیست', rule: 'pattern' };
    }
    case 'equals': {
      const valid = String(value ?? '') === String(param ?? '');
      return { valid, error: valid ? null : `مقدار باید برابر ${param} باشد`, rule: 'equals' };
    }
    case 'equalsField': {
      const target = getValueByPath(allValues, param ?? '');
      const valid = value === target;
      return { valid, error: valid ? null : 'مقادیر مطابقت ندارند', rule: 'equalsField' };
    }
    case 'number': {
      const num = Number(value);
      const valid = value !== '' && !Number.isNaN(num) && Number.isFinite(num);
      return { valid, error: valid ? null : 'مقدار باید عدد معتبر باشد', rule: 'number' };
    }
    case 'integer': {
      const num = Number(value);
      const valid = value !== '' && Number.isInteger(num);
      return { valid, error: valid ? null : 'مقدار باید عدد صحیح باشد', rule: 'integer' };
    }
    case 'positive': {
      const num = Number(value);
      const valid = value !== '' && !Number.isNaN(num) && num > 0;
      return { valid, error: valid ? null : 'مقدار باید عدد مثبت باشد', rule: 'positive' };
    }
    case 'negative': {
      const num = Number(value);
      const valid = value !== '' && !Number.isNaN(num) && num < 0;
      return { valid, error: valid ? null : 'مقدار باید عدد منفی باشد', rule: 'negative' };
    }
    case 'date': {
      const t = Date.parse(String(value));
      const valid = !Number.isNaN(t);
      return { valid, error: valid ? null : 'تاریخ معتبر نیست', rule: 'date' };
    }
    case 'phone': {
      const valid = /^\+?[0-9\s\-()]{8,16}$/.test(String(value));
      return { valid, error: valid ? null : 'شماره تلفن معتبر نیست', rule: 'phone' };
    }
    case 'creditCard': {
      const valid = luhnCheck(String(value));
      return { valid, error: valid ? null : 'شماره کارت معتبر نیست', rule: 'creditCard' };
    }
    case 'differentFrom': {
      const target = getValueByPath(allValues, param ?? '');
      const valid = value !== target;
      return { valid, error: valid ? null : 'مقدار نباید با فیلد مقابل یکسان باشد', rule: 'differentFrom' };
    }
    case 'requiresField': {
      const target = getValueByPath(allValues, param ?? '');
      const valid = !isEmpty(target);
      return { valid, error: valid ? null : `فیلد ${param} نیز باید پر شود`, rule: 'requiresField' };
    }
    case 'nationalId': {
      const code = String(value).trim();
      let valid = /^\d{10}$/.test(code) && !/^(\d)\1{9}$/.test(code);
      if (valid) {
        const check = Number(code[9]);
        const sum = code
          .slice(0, 9)
          .split('')
          .reduce((acc, ch, idx) => acc + Number(ch) * (10 - idx), 0);
        const rem = sum % 11;
        valid = rem < 2 ? check === rem : check === 11 - rem;
      }
      return { valid, error: valid ? null : 'کد ملی معتبر نیست', rule: 'nationalId' };
    }
    case 'persianPhone': {
      const valid = /^(?:\+98|0)?9\d{9}$/.test(String(value).replace(/[\s-]/g, ''));
      return { valid, error: valid ? null : 'شماره موبایل معتبر نیست', rule: 'persianPhone' };
    }
    default:
      return { valid: true, error: null };
  }
}

export function validateField(
  value: any,
  rules: string | string[],
  allValues?: Record<string, any>,
): ValidationResult {
  const parsed = parseRules(rules);
  for (const r of parsed) {
    if (customAsyncRules.has(r.name)) continue;
    const res = runBuiltinSyncRule(r.name, r.param, value, allValues);
    if (!res.valid) return res;
  }
  return { valid: true, error: null };
}

export async function validateFieldAsync(
  value: any,
  rules: string | string[],
  allValues?: Record<string, any>,
): Promise<ValidationResult> {
  const syncRes = validateField(value, rules, allValues);
  if (!syncRes.valid) return syncRes;

  const parsed = parseRules(rules);
  for (const r of parsed) {
    const asyncFn = customAsyncRules.get(r.name);
    if (!asyncFn) continue;
    if (isEmpty(value)) continue;
    const res = await asyncFn(value, allValues, r.param);
    if (!res.valid) {
      return { valid: false, error: res.error ?? `خطا در ${r.name}`, rule: res.rule ?? r.name };
    }
  }
  return { valid: true, error: null };
}

export function validateForm(
  values: Record<string, any>,
  rulesMap: Record<string, string | string[]>,
  stopOnFirstError = false,
): { valid: boolean; fields: Record<string, ValidationResult> } {
  const fields: Record<string, ValidationResult> = {};
  let allValid = true;

  for (const [path, rules] of Object.entries(rulesMap)) {
    const val = getValueByPath(values, path);
    const res = validateField(val, rules, values);
    fields[path] = res;
    if (!res.valid) {
      allValid = false;
      if (stopOnFirstError) break;
    }
  }

  return { valid: allValid, fields };
}

export async function validateFormAsync(
  values: Record<string, any>,
  rulesMap: Record<string, string | string[]>,
  stopOnFirstError = false,
): Promise<{ valid: boolean; fields: Record<string, ValidationResult> }> {
  const fields: Record<string, ValidationResult> = {};
  let allValid = true;

  for (const [path, rules] of Object.entries(rulesMap)) {
    const val = getValueByPath(values, path);
    const res = await validateFieldAsync(val, rules, values);
    fields[path] = res;
    if (!res.valid) {
      allValid = false;
      if (stopOnFirstError) break;
    }
  }

  return { valid: allValid, fields };
}

export interface ValidationLifecycleHooks {
  onBeforeValidate?: (values: Record<string, any>) => boolean | void | Promise<boolean | void>;
  onFieldError?: (fieldName: string, error: string | null) => void;
  onFormValid?: () => void | Promise<void>;
  onFormInvalid?: (result: { valid: boolean; fields: Record<string, ValidationResult> }) => void | Promise<void>;
  onAfterValidate?: (result: { valid: boolean; fields: Record<string, ValidationResult> }) => void | Promise<void>;
}

export async function validateWithLifecycle(
  values: Record<string, any>,
  rulesMap: Record<string, string | string[]>,
  hooks: ValidationLifecycleHooks = {},
  stopOnFirstError = false,
): Promise<{ valid: boolean; fields: Record<string, ValidationResult> }> {
  if (hooks.onBeforeValidate) {
    const proceed = await hooks.onBeforeValidate(values);
    if (proceed === false) {
      const aborted = { valid: false, fields: {} };
      await hooks.onAfterValidate?.(aborted);
      return aborted;
    }
  }

  const result = await validateFormAsync(values, rulesMap, stopOnFirstError);

  if (hooks.onFieldError) {
    for (const [name, res] of Object.entries(result.fields)) {
      if (!res.valid) hooks.onFieldError(name, res.error);
    }
  }

  if (result.valid) {
    await hooks.onFormValid?.();
  } else {
    await hooks.onFormInvalid?.(result);
  }

  await hooks.onAfterValidate?.(result);
  return result;
}

export interface FieldConfig {
  initial?: any;
  rules?: string | string[];
}

export interface FieldState {
  value: any;
  initial: any;
  touched: boolean;
  dirty: boolean;
  validating: boolean;
  validation: ValidationResult;
}

export interface FormState {
  valid: boolean;
  dirty: boolean;
  submitting: boolean;
  submitted: boolean;
  formError: string | null;
  fields: Record<string, FieldState>;
}

export class FormStore {
  readonly schema: Record<string, FieldConfig>;
  readonly signal: Signal<FormState>;
  private asyncTimers = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(schema: Record<string, FieldConfig>) {
    this.schema = schema ?? {};
    this.signal = signal<FormState>(this.buildInitialState());
  }

  private getValuesMap(fields: Record<string, FieldState>): Record<string, any> {
    const out: Record<string, any> = {};
    for (const [k, f] of Object.entries(fields)) {
      out[k] = f.value;
    }
    return out;
  }

  private buildInitialState(): FormState {
    const rawValues: Record<string, any> = {};
    for (const [k, cfg] of Object.entries(this.schema)) {
      rawValues[k] = cfg?.initial ?? '';
    }

    const fields: Record<string, FieldState> = {};
    let allValid = true;

    for (const [k, cfg] of Object.entries(this.schema)) {
      const val = rawValues[k];
      const validation = validateField(val, cfg?.rules ?? '', rawValues);
      if (!validation.valid) allValid = false;
      fields[k] = {
        value: val,
        initial: cfg?.initial ?? '',
        touched: false,
        dirty: false,
        validating: false,
        validation,
      };
    }

    return {
      valid: allValid,
      dirty: false,
      submitting: false,
      submitted: false,
      formError: null,
      fields,
    };
  }

  private hasAsyncRule(rules?: string | string[]): boolean {
    if (!rules) return false;
    return parseRules(rules).some((r) => customAsyncRules.has(r.name));
  }

  private _updateField(name: string, value: any, markTouched: boolean): void {
    const prev = this.signal.peek();
    const existing = prev.fields[name];
    if (!existing) return;

    const nextFields: Record<string, FieldState> = { ...prev.fields };
    nextFields[name] = {
      ...existing,
      value,
      touched: markTouched ? true : existing.touched,
      dirty: value !== existing.initial,
    };

    const allValues = this.getValuesMap(nextFields);

    // Re-validate this field and any sibling fields referencing equalsField:name
    for (const [key, cfg] of Object.entries(this.schema)) {
      const rules = cfg?.rules ?? '';
      if (
        key === name ||
        (typeof rules === 'string' && rules.includes(`equalsField:${name}`)) ||
        (Array.isArray(rules) && rules.some((r) => r === `equalsField:${name}`))
      ) {
        const f = nextFields[key];
        nextFields[key] = {
          ...f,
          validation: validateField(f.value, rules, allValues),
        };
      }
    }

    const allDirty = Object.values(nextFields).some((f) => f.dirty);
    const allValid = Object.values(nextFields).every((f) => f.validation.valid);

    this.signal.set({
      ...prev,
      valid: allValid,
      dirty: allDirty,
      fields: nextFields,
    });

    const fieldRules = this.schema[name]?.rules;
    if (this.hasAsyncRule(fieldRules)) {
      const prevTimer = this.asyncTimers.get(name);
      if (prevTimer) clearTimeout(prevTimer);

      const curSyncValid = nextFields[name].validation.valid;
      if (curSyncValid && !isEmpty(value)) {
        const s1 = this.signal.peek();
        this.signal.set({
          ...s1,
          fields: {
            ...s1.fields,
            [name]: { ...s1.fields[name], validating: true },
          },
        });

        const timer = setTimeout(async () => {
          const latestVal = this.signal.peek().fields[name]?.value;
          const allNow = this.getValuesMap(this.signal.peek().fields);
          const asyncRes = await validateFieldAsync(latestVal, fieldRules ?? '', allNow);
          const curState = this.signal.peek();
          if (curState.fields[name]?.value !== latestVal) return;

          const updatedFields = {
            ...curState.fields,
            [name]: {
              ...curState.fields[name],
              validating: false,
              validation: asyncRes,
            },
          };
          this.signal.set({
            ...curState,
            valid: Object.values(updatedFields).every((f) => f.validation.valid),
            fields: updatedFields,
          });
        }, 300);

        this.asyncTimers.set(name, timer);
      }
    }
  }

  setValue(name: string, value: any): void {
    this._updateField(name, value, false);
  }

  setValueAndTouch(name: string, value: any): void {
    this._updateField(name, value, true);
  }

  async submit(handler: (values: Record<string, any>) => any): Promise<boolean> {
    const cur = this.signal.peek();
    const touchedFields: Record<string, FieldState> = {};
    for (const [k, f] of Object.entries(cur.fields)) {
      touchedFields[k] = { ...f, touched: true };
    }
    const allValues = this.getValuesMap(touchedFields);

    let allValid = true;
    for (const [k, cfg] of Object.entries(this.schema)) {
      const res = await validateFieldAsync(allValues[k], cfg?.rules ?? '', allValues);
      touchedFields[k] = { ...touchedFields[k], validating: false, validation: res };
      if (!res.valid) allValid = false;
    }

    this.signal.set({
      ...cur,
      valid: allValid,
      fields: touchedFields,
    });

    if (!allValid) {
      return false;
    }

    this.signal.set({
      ...this.signal.peek(),
      submitting: true,
      formError: null,
    });

    try {
      await handler(allValues);
      this.signal.set({
        ...this.signal.peek(),
        submitting: false,
        submitted: true,
      });
      return true;
    } catch (err) {
      this.signal.set({
        ...this.signal.peek(),
        submitting: false,
        formError: err instanceof Error ? err.message : String(err),
      });
      return false;
    }
  }

  reset(): void {
    for (const timer of this.asyncTimers.values()) {
      clearTimeout(timer);
    }
    this.asyncTimers.clear();
    this.signal.set(this.buildInitialState());
  }
}

export default {
  FormStore,
  defineRule,
  defineAsyncRule,
  clearCustomRules,
  validateField,
  validateFieldAsync,
  validateForm,
  validateFormAsync,
  validateWithLifecycle,
};
