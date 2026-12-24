# @zenith/form

سیستم فرم واکنش‌گرای زنیت: چهار API روی یک موتور اعتبارسنجی مشترک —

- **`FormStore`** — کلاس فرم مبتنی بر `Signal<FormStoreState>` با فیلدهای flat، قواعد رشته‌ای، اعتبارسنجی async با debounce و آرایه‌های ساده.
- **`createForm`** — کارخانهٔ یکپارچه که براساس ورودی یکی از سه حالت را می‌سازد: فرم پیشرفته (`AdvancedFormApi`)، ویزارد (`WizardFormApi`) یا `FormStore`.
- **`createAdvancedForm`** — فرم واکنش‌گرا با فیلدها، فیلدهای تودرتو، آرایه‌ها، schema، اعتبارسنج‌های async، auto-save و ردیابی `touched`/`dirty`.
- **`createWizardForm`** — همان فرم پیشرفته به‌علاوهٔ ناوبری مرحله‌ای.
- **`createReactiveForm`** — API کوچک واکنش‌گرا (`values`/`errors`/`submitting` + `startSubmit`/`endSubmit`/`dispose`) بدون اعتبارسنجی/auto-save.

همراه با موتور اعتبارسنجی (`validateField`, `validateFieldAsync`, `validateForm`, `validateFormAsync`, `validateWithLifecycle`)، رجیستری قواعد سفارشی، چند سازنده/تبدیل‌گر schema و `DEFAULTS`.

> وضعیت: بخشی از فراخوانی‌های `createForm`/`FormStore` در مخزن «کاندید/اعتبارسنجی‌نشده» علامت‌گذاری شده‌اند و fixtureهای runtime/type آن‌ها در این محیط اجرا/کامپایل نشده‌اند؛ این README قرارداد پیاده‌سازی فعلی سورس است.

## نصب و ورود

```bash
npm install @zenith/form
```

```ts
import {
  FormStore,
  createForm,
  createReactiveForm,
  createAdvancedForm,
  createWizardForm,
  validateField,
  validateFieldAsync,
  validateForm,
  validateFormAsync,
  validateWithLifecycle,
  defineRule,
  defineAsyncRule,
  clearCustomRules,
  getRule,
  hasRule,
  listRules,
  unregisterRule,
  getAsyncRule,
  hasAsyncRule,
  listAsyncRules,
  unregisterAsyncRule,
  getNestedValue,
  setNestedValue,
  flattenValues,
  schemaToFormConfig,
  schemaToHtml,
  fromZod,
  validateWithZod,
  fromJsonSchema,
  createFormFromSchema,
  DEFAULTS,
  type FormStoreState,
  type FormFieldState,
  type ValidationRule,
  type FormOptions,
  type ReactiveFormApi,
  type FormFieldDefinition,
  type FormFieldDefinitions,
  type ValidationResult,
  type Validator,
  type FieldState,
  type FormState,
  type AdvancedFormOptions,
  type AdvancedFormApi,
  type FieldArrayApi,
  type WizardStep,
  type WizardFormApi,
  type FieldValidation,
  type FieldValidationRule,
  type AsyncFieldValidationRule,
  type FormValidation,
  type FormValidationLifecycle,
  type FormSchema,
  type SchemaField,
  type ZodSchema,
  type JsonSchema,
  type FieldValidationOptions,
  type AsyncFieldValidationOptions,
  type AsyncFormValidationOptions,
  type LifecycleValidationOptions,
  type MoveFormItemOptions,
  type AddFormFieldOptions,
} from '@zenith/form';
```

- فقط ورودی `.` (ESM + CJS). وابستگی‌ها: `@zenith/errors`، `@zenith/logger`، `@zenith/schema`، `@zenith/shared`؛ peer: `@zenith/state ^2.0.0-rc.1`.
- `FormStore` پیاده‌ساز `Disposable` از `@zenith/shared` است (`dispose()`).

## شروع سریع (فرم پیشرفته)

```ts test
import {
  createForm,
  validateField,
  validateForm,
  defineRule,
  DEFAULTS,
  type FormOptions,
} from '@zenith/form';

type LoginValues = {
  email: string;
  password: string;
  remember: boolean;
};

const options = {
  initialValues: { email: '', password: '', remember: false },
  rules: {
    email: 'required,email',
    password: 'required,min:8',
  },
  validate: {
    email: (value) =>
      value.endsWith('@example.com') ? true : 'ایمیل باید از دامنهٔ مثال باشد',
  },
  validateForm: (values) =>
    values.email === values.password ? 'ایمیل و رمز نباید یکسان باشند' : true,
  onSubmit: async (values) => {
    void values.email;
  },
} satisfies FormOptions<LoginValues>;

const loginForm = createForm(options);

// خواندن سیگنال‌ها
const values = loginForm.values.get();
const isValid: boolean = loginForm.valid.get();
void values;
void isValid;

// فیلد: value/error/touched/dirty (computed فقط‌خواندنی) و validating (Signal مشترک)
const emailField = loginForm.field('email');
const emailValue: string = emailField.value.get();
const emailError: string | null = emailField.error.get();
void emailValue;
void emailError;

// نوشتن از طریق متدهای فرم
loginForm.setFieldValue('email', 'ali@example.com');
loginForm.setFieldTouched('email');
loginForm.setFieldError('password', null);
loginForm.setFieldValue('password', 'secret123');

const fieldError: string | null = await loginForm.validateField('password');
void fieldError;
const ok = await loginForm.submit();
void ok;

loginForm.reset();
loginForm.dispose(); // idempotent

// اعتبارسنجی مستقل با شکل canonical آبجکتی
const required = validateField('', { rules: 'required' });
const email = validateField('bad', { rules: 'email,min:3' });
void required.valid;
void email.error;

const formResult = validateForm(
  { email: 'ali@example.com', password: '12345678' },
  { email: 'required,email', password: 'required,min:8' },
);
void formResult.valid;
void formResult.fields.email?.valid;

// قاعدهٔ سفارشی با Cleanup
const releaseRule = defineRule('noSpace', (value) => {
  const valid = !String(value ?? '').includes(' ');
  return { valid, error: valid ? null : 'فاصله مجاز نیست' };
});
void validateField('a b', { rules: 'noSpace' });
releaseRule();

const defaults: { readonly debounceMs: number; readonly validateOnChange: boolean; readonly validateOnBlur: boolean } =
  DEFAULTS;
void defaults;
```

### استفاده در HTML

```html
<input name="email" zen-model="loginForm.values.email" />
<span zen-if="loginForm.errors.email" zen-text="loginForm.errors.email"></span>
<button zen-action:click="submitLogin" zen-bind:disabled="!loginForm.valid">ورود</button>
```

> در `schemaToHtml` از attributeهای `zen-model`، `zen-validate`، `zen-if`، `zen-text`، `zen-action:submit.prevent` و `zen-bind:disabled` استفاده می‌شود.
>
> دکمهٔ submit تولیدشده هم متن مرئی و هم `aria-label` را از `submitLabel` (یا `'Submit'` در نبود آن) می‌گیرد؛ هر دو escape می‌شوند و پیشوند انگلیسی اضافه نمی‌شود تا نام دسترس‌پذیر با متن مرئی هم‌خوان باشد (DEC-060).

## انتخاب حالت با `createForm`

`createForm` ورودی را با وجود کلیدهای مسیریابی (`initialValues`, `steps`, `validate`, `validation`, `schema`, `rules`, `onSubmit`) تشخیص می‌دهد:

| ورودی | خروجی |
|---|---|
| آبجکت گزینه‌ها با `initialValues` (بدون `steps`) | `AdvancedFormApi<T>` |
| آبجکت گزینه‌ها با `steps` (حتی آرایهٔ خالی) | `WizardFormApi<T>` |
| آبجکت گزینه‌ها با `initialValues: undefined` | `AdvancedFormApi<Record<string, unknown>>` (رکورد داینامیک) |
| آبجکت تعاریف فیلد `{ name: { initial, rules? } }` بدون کلید مسیریابی | `FormStore` |
| تعاریف فیلد داینامیک (نام‌ها می‌توانند با کلیدهای مسیریابی برخورد کنند) | union: `FormStore \| AdvancedFormApi \| WizardFormApi` |

- بدون `initialValues`، مقدار اولیهٔ فرم پیشرفته/ویزارد `{}` (داینامیک) است و هیچ `T` ساختگی به callback تایپ‌شده داده نمی‌شود.
- اگر حالت `FormStore` قطعی می‌خواهید (خصوصاً وقتی نام فیلدی `rules`، `initialValues`، `steps` و… است) از `new FormStore(defs)` استفاده کنید.

## `createForm` / `createAdvancedForm` — فرم پیشرفته

```ts
createAdvancedForm<T extends Record<string, unknown>>(options: AdvancedFormOptions<T>): AdvancedFormApi<T>
createForm<T>(options: FormOptions<T> & { initialValues: T }): AdvancedFormApi<T>
```

`AdvancedFormOptions<T>` همان `FormOptions<T>` است با `initialValues: T` الزامی.

### `FormOptions<T>`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `initialValues` | `T` | — | مقادیر اولیه؛ در فرم پیشرفته الزامی (در `createReactiveForm` اختیاری). در فرم پیشرفته سطح اول با spread کم‌عمق کپی می‌شود. |
| `rules` | `Partial<Record<keyof T, string>>` | — | قواعد رشته‌ای per-field مثل `'required,email'`. در فرم پیشرفته جداکنندهٔ `\|` هم پیش از ارسال به `validateFieldAsync` به `,` تبدیل می‌شود. |
| `validation` | `{ [K in keyof T]?: ValidationRule<T[K]> \| ValidationRule<T[K]>[] }` | — | `{ validate(value) => boolean \| string \| Promise<boolean \| string>, message? }`. `false` ⇒ خطا با `message` یا `'Invalid value'`؛ رشته ⇒ همان پیام. |
| `validate` | `{ [K in keyof T]?: Validator<T[K], T> \| Validator<T[K], T>[] }` | — | `(value, formValues) => boolean \| string \| Promise<boolean \| string>`؛ `false` ⇒ `'Invalid value'`. |
| `validateForm` | `(values: T) => ValidationResult` | — | اعتبارسنجی کل فرم؛ `false` ⇒ `formError = 'Form is invalid'`، رشته ⇒ همان پیام. |
| `schema` | `{ parse; safeParse }` | — | آداپتور Zod-مانند: خروجی `safeParse` با `success === false` و `error` یا `ok === false` با `issues` (`{ path?, message? }`) بررسی می‌شود. |
| `steps` | `WizardStep[]` | — | وجود آرایه (حتی خالی) ⇒ مسیر ویزارد. |
| `onSubmit` | `(values: T) => void \| Promise<void>` | — | پس از موفقیت اعتبارسنجی در `submit()` صدا زده می‌شود؛ خطای آن در `formError` (پیام خطا) ثبت و بازپرتاب می‌شود. |
| `autoSave` | `{ enabled: boolean; interval?: number; handler: (values: T) => void \| Promise<void> }` | `interval` واقعی: `2000`ms | با هر تغییر `values` تایمر ریست می‌شود؛ در صورت خطا `formError = 'Auto-save failed'`. |
| `validateOnChange` | `boolean` | `true` | در صورت `true` بودن و `validateOnBlur` بودن `false`، با هر `setFieldValue` اعتبارسنجی پس‌زمینهٔ همان فیلد اجرا می‌شود. |
| `validateOnBlur` | `boolean` | `false` | با `setFieldTouched(name, true)` اعتبارسنجی پس‌زمینهٔ همان فیلد اجرا می‌شود. |

> **نکتهٔ مهم:** شرط فعال‌سازی اعتبارسنجی پس‌زمینه روی تغییر `validateOnChange && !validateOnBlur` است؛ اگر هر دو را `true` بگذارید، تغییر فیلد اعتبارسنجی پس‌زمینه را اجرا **نمی‌کند** (فقط blur آن را اجرا می‌کند). `validateField`/`submit` همیشه اعتبارسنجی را صریحاً اجرا می‌کنند.

### `AdvancedFormApi<T>` (بسط‌یافتهٔ `FormState<T>`)

| عضو | امضا / نوع | توضیح |
|---|---|---|
| `values` | `Signal<T>` | مقدار فعلی (spread کم‌عمق هنگام ساخت/تنظیم). |
| `errors` | `Signal<Record<string, string \| null>>` | خطای هر فیلد یا `null`. |
| `formError` | `Signal<string \| null>` | خطای سطح فرم. |
| `submitting` | `Signal<boolean>` | وضعیت ارسال. |
| `validating` | `Signal<boolean>` | در حال اعتبارسنجی کل فرم. |
| `touched` | `ReadonlySignal<boolean>` | محاسباتی: دست‌کم یک فیلد touched. |
| `dirty` | `ReadonlySignal<boolean>` | محاسباتی: دست‌کم یک فیلد dirty. |
| `valid` | `ReadonlySignal<boolean>` | محاسباتی: همهٔ `errors` `null`/`undefined`. |
| `field(name)` | `<K extends keyof T>(name: K) => FieldState<T[K]>` | نمای فیلد: `value`/`error`/`touched`/`dirty` (computed فقط‌خواندنی) و `validating` (Signal مشترک کل فرم). خواندن `value` از `values.get()[name]`. |
| `nested(path)` | `<K = unknown>(path: string) => FieldState<K>` | مثل `field` اما با مسیر نقطه‌ای برای `value`/`error`/`touched`/`dirty` (فقط خواندن؛ نوشتن ندارد). |
| `array(path)` | `<K = unknown>(path: string) => FieldArrayApi<K>` | نمای آرایه در `values.get()[path]`. مقدار `null`/`undefined` ⇒ آرایهٔ خالی؛ مقدار غیرآرایه ⇒ `developerError` (`Form array "<path>" requires an array value`). |
| `setFieldValue(name, value)` | `<K extends Extract<keyof T, string>>(name: K, value: T[K]) => void` | نوشتن مقدار سطح اول، به‌روزرسانی `dirty` نسبت به `initialValues[name]`، سپس اعتبارسنجی پس‌زمینه در صورت شرط `validateOnChange && !validateOnBlur`. |
| `setFieldError(name, error)` | `(name: string, error: string \| null) => void` | ثبت دستی خطا و supersede اعتبارسنجی در جریان. |
| `setFieldTouched(name, touched?)` | `(name: string, touched?: boolean) => void` | پیش‌فرض `touched = true`؛ در صورت `validateOnBlur` اعتبارسنجی پس‌زمینه. |
| `validate()` | `() => Promise<boolean>` | اعتبارسنجی همهٔ فیلدهای شناخته‌شده (کلیدهای `initialValues` + `rules` + `validation` + `validate` + `values` فعلی) به‌صورت هم‌زمان، سپس `validateForm`؛ در پایان `validating = false` (حتی در rejection). |
| `validateField(name)` | `(name: string) => Promise<string \| null>` | اعتبارسنجی یک فیلد و اطلاع خطای آن؛ نتیجهٔ کهنه با نسل‌بندی/نسخهٔ snapshot سرکوب می‌شود. |
| `setFieldError`/نوشتن‌ها پس از dispose | — | همهٔ متدهای جهش‌دهنده پس از `dispose` بی‌اثرند. |
| `reset(values?)` | `(values?: T) => void` | بازگردانی به `values` داده‌شده یا `{ ...initialValues }`؛ پاک‌کردن `errors`/`formError`/`touched`/`dirty` و صفر کردن runهای در جریان. |
| `submit()` | `() => Promise<void>` | `validate()`؛ اگر معتبر نبود برمی‌گردد؛ در غیر این صورت `submitting = true`، `formError = null` و `onSubmit(snapshot)`. خطای `onSubmit` در `formError` (پیام `Error` یا `'Submission failed'`) ثبت و rethrow می‌شود؛ `finally` مقدار `submitting` را برمی‌گرداند. |
| `startSubmit()` / `endSubmit()` | `() => void` | کنترل دستی `submitting` (بدون `submitted`). |
| `dispose()` | `() => void` | idempotent؛ scope فرم را dispose می‌کند (viewهای ساخته‌شده، effectها و تایمرهای auto-save). viewهای تازه پس از dispose با `developerError` (`Cannot enter a disposed form scope`) رد می‌شوند؛ viewهای محاسباتی قبلی snapshot آخر را نگه می‌دارند. |

`FieldState<T>`: `{ value: ReadonlySignal<T>; error: ReadonlySignal<string | null>; touched: ReadonlySignal<boolean>; dirty: ReadonlySignal<boolean>; validating: Signal<boolean> }`.

### `FieldArrayApi<T>`

| عضو | امضا | توضیح |
|---|---|---|
| `items` | `ReadonlySignal<T[]>` | آرایهٔ فعلی (computed). |
| `length` | `ReadonlySignal<number>` | طول آرایه. |
| `push(item)` | `(item: T) => void` | افزودن به انتها (ایمutable: آرایهٔ جدید). |
| `insert(index, item)` | `(index: number, item: T) => void` | درج با `splice`. |
| `remove(index)` | `(index: number) => void` | حذف با `splice`. |
| `move(from, to)` | `(from: number, to: number) => void` | برداشتن آیتم و درج در `to`؛ اگر `from` خارج از محدوده باشد بی‌اثر. |
| `swap(a, b)` | `(a: number, b: number) => void` | جابه‌جایی دو اندیس صحیح و معتبر؛ در غیر این صورت نادیده گرفته می‌شود. |
| `clear()` | `() => void` | تنظیم روی آرایهٔ خالی. |

`dirty` نسبت به `initialValues[path]` با مقایسهٔ ساختاری (`equalFormValue`) تعیین می‌شود؛ پس از dispose همهٔ عملیات نوشتن بی‌اثرند.

### نمونهٔ فیلد آرایه و ویزارد

```ts test
import { createForm, createWizardForm, schemaToHtml, schemaToFormConfig, createFormFromSchema, type FormSchema } from '@zenith/form';

interface OrderValues extends Record<string, unknown> {
  customer: string;
  items: { name: string; quantity: number; price: number }[];
}

const orderForm = createForm({
  initialValues: { customer: '', items: [{ name: '', quantity: 1, price: 0 }] } as OrderValues,
  autoSave: {
    enabled: true,
    interval: 3000,
    handler: async (values) => {
      void values.customer;
    },
  },
});

const items = orderForm.array<{ name: string; quantity: number; price: number }>('items');
items.push({ name: 'کتاب', quantity: 2, price: 50000 });
items.insert(0, { name: 'دفتر', quantity: 1, price: 20000 });
items.swap(0, 1);
items.move(1, 0);
items.remove(1);
const count: number = items.length.get();
void count;
orderForm.setFieldValue('customer', 'علی');
orderForm.dispose();

interface SignupValues extends Record<string, unknown> {
  name: string;
  email: string;
  password: string;
  address: string;
  city: string;
}

const wizard = createWizardForm({
  initialValues: { name: '', email: '', password: '', address: '', city: '' } as SignupValues,
  steps: [
    { id: 'account', title: 'حساب', fields: ['name', 'email', 'password'] },
    {
      id: 'address',
      title: 'آدرس',
      fields: ['address', 'city'],
      validate: async () => true,
    },
  ],
  onSubmit: async (values) => {
    void values.name;
  },
});

const step: number = wizard.currentStep.get();
const canNext: boolean = wizard.canGoNext.get();
const canBack: boolean = wizard.canGoBack.get();
void step;
void canNext;
void canBack;
await wizard.next();
wizard.previous();
wizard.goToStep(0);
const complete: boolean = wizard.isStepComplete(0);
void complete;
wizard.reset();
wizard.dispose();

// Schema → config / HTML / FormStore
const schema: FormSchema = {
  fields: {
    email: { initial: '', rules: 'required,email', label: 'ایمیل', type: 'email', placeholder: 'name@example.com' },
    age: { initial: '', rules: 'integer,min:18', label: 'سن', type: 'number' },
    city: {
      initial: 'tehran',
      label: 'شهر',
      type: 'select',
      options: [
        { value: 'tehran', label: 'تهران' },
        { value: 'shiraz', label: 'شیراز' },
      ],
    },
    bio: { label: 'درباره', type: 'textarea' },
    accept: { label: 'می‌پذیرم', type: 'checkbox', rules: 'required' },
  },
  nested: {
    address: { fields: { city: { initial: '', rules: 'required', label: 'شهر' } } },
  },
  submitLabel: 'ثبت',
};
const config = schemaToFormConfig(schema);
const html: string = schemaToHtml(schema, '$form');
void html;
const schemaStore = createFormFromSchema(schema);
schemaStore.dispose();
void config;
```

## `createWizardForm` — ویزارد

```ts
createWizardForm<T>(options: AdvancedFormOptions<T> & { steps: WizardStep[] }): WizardFormApi<T>
```

`WizardStep = { id: string; title: string; fields: string[]; validate?: () => Promise<boolean> }`.

`WizardFormApi<T>` همهٔ `AdvancedFormApi<T>` را دارد به‌علاوهٔ:

| عضو | نوع | توضیح |
|---|---|---|
| `currentStep` | `Signal<number>` | اندیس مرحلهٔ فعلی (شروع `0`). |
| `steps` | `Signal<WizardStep[]>` | مراحل (قابل جایگزینی). |
| `canGoNext` | `Signal<boolean>` | محاسباتی با effect: مرحله وجود دارد و هیچ‌کدام از `step.fields` خطا ندارند. |
| `canGoBack` | `ReadonlySignal<boolean>` | `currentStep > 0`. |
| `next()` | `() => Promise<void>` | همهٔ فیلدهای مرحلهٔ فعلی را با `validateField` اعتبارسنجی می‌کند؛ در صورت معتبر بودن `step.validate` را اجرا می‌کند؛ سپس مرحله را کامل‌شده ثبت و به مرحلهٔ بعد می‌رود؛ در آخرین مرحله `form.submit()` را صدا می‌زند. نتیجهٔ کهنه/تغییر stage در میانهٔ کار نادیده گرفته می‌شود. |
| `previous()` | `() => void` | به مرحلهٔ قبل (اگر > 0)؛ بدون اعتبارسنجی. |
| `goToStep(index)` | `(index: number) => void` | پرش به اندیس معتبر؛ بدون اعتبارسنجی. |
| `isStepComplete(index)` | `(index: number) => boolean` | آیا مرحله با `next()` کامل شده است. |
| `reset(values?)` | `(values?: T) => void` | ریست فرم + `currentStep = 0` + پاک‌کردن مراحل کامل‌شده. |
| `dispose()` | `() => void` | dispose فرم فرزند و effect ناوبری. |

## `createReactiveForm` — فرم واکنش‌گرای کوچک

```ts
createReactiveForm<T>(options: FormOptions<T> & { initialValues: T }): ReactiveFormApi<T>
createReactiveForm<T>(options: FormOptions<T>): ReactiveFormApi<T | Record<string, unknown>>
```

`ReactiveFormApi<T> = { values: Signal<T>; errors: Signal<Record<string, string>>; submitting: Signal<boolean>; startSubmit(): Promise<void>; endSubmit(): Promise<void>; dispose(): void }`.

```ts test
import { createReactiveForm } from '@zenith/form';

const reactive = createReactiveForm({ initialValues: { name: 'one' } });
const name: string = reactive.values.get().name;
void name;
await reactive.startSubmit(); // submitting = true و errors = {}
reactive.errors.set({ name: 'نامعتبر' });
await reactive.endSubmit(); // submitting = false
reactive.dispose();
```

- هویت `initialValues` حفظ می‌شود (کپی نمی‌شود)؛ نبود `initialValues` ⇒ رکورد خالی داینامیک.
- فقط `startSubmit`/`endSubmit` و `dispose` را دارد؛ اعتبارسنجی، آرایه و auto-save فرم پیشرفته را **ندارد**.

## `FormStore` — کلاس فرم

```ts
new FormStore(fields: FormFieldDefinitions)
type FormFieldDefinition = { initial: unknown; rules?: string }
type FormFieldDefinitions = Record<string, FormFieldDefinition>
```

| عضو | امضا | توضیح |
|---|---|---|
| `signal` | getter `Signal<FormStoreState>` | `{ fields, submitting, submitted, valid, dirty, formError, validating }`. هر فیلد: `{ value, touched, dirty, validation: FieldValidation, validating }`. |
| `getValue(name)` | `(name: string) => unknown` | مقدار فیلد از snapshot فعلی. |
| `setValue(name, value)` | `(name: string, value: unknown) => void` | اعتبارسنجی sync (با `allValues` flat)، به‌روزرسانی `dirty`، اعتبارسنجی مجدد خودکار فیلدهای cross-field (`equalsField`/`differentFrom`/`requiresField`) و زمان‌بندی اعتبارسنجی async با debounce. |
| `setValueAndTouch(name, value)` | `(name: string, value: unknown) => void` | مثل بالا با `touched = true`. |
| `setFieldDebounce(field, ms)` | `(field: string, ms: number) => void` | debounce مخصوص یک فیلد؛ پیش‌فرض **۳۰۰ms**. |
| `touch(name)` / `touchAll()` | — | علامت‌گذاری lمس‌شده. |
| `validate()` | `() => FormValidation` | اعتبارسنجی sync کل فرم با `validateForm(values, rules)` و به‌روزرسانی `valid`/`fields`. |
| `validateAsync()` | `() => Promise<FormValidation>` | اعتبارسنجی async کل فرم (قواعد sync سپس async). |
| `isValid()` | `() => boolean` | `signal.get().valid`. |
| `startSubmit()` / `endSubmit()` | `() => void` | `endSubmit` علاوه بر `submitting:false` مقدار `submitted:true` را ست می‌کند. |
| `submit(handler)` | `(handler: (values: Record<string, unknown>) => Promise<void> \| void) => Promise<boolean>` | `touchAll` → `validate()` sync → `validateAsync()` async → `submitting = true` → `handler(getValues())` → `endSubmit()` و `true`. خطای اعتبارسنجی/نامعتبر ⇒ `false`؛ خطای handler ⇒ `formError` (پیام) و `false`. |
| `getValues()` | `() => Record<string, unknown>` | فقط مقادیر فیلدها. |
| `setFormError(error)` | `(error: string \| null) => void` | خطای سطح فرم. |
| `addField(options)` | `({ name, initial, rules? }: AddFormFieldOptions) => void` | افزودن فیلد داینامیک (اگر نام تکراری باشد بی‌اثر). شکل positional `addField(name, initial, rules?)` **منسوخ** (`ZEN-DEPR-100`). |
| `removeField(name)` | `(name: string) => void` | حذف فیلد، قواعد و تایمر async آن. |
| `pushItem(fieldName, item)` | `(fieldName: string, item: unknown) => void` | افزودن به آرایهٔ یک فیلد. |
| `removeItem(fieldName, index)` | `(fieldName: string, index: number) => void` | حذف آیتم آرایه. |
| `moveItem(fieldName, options)` | `(fieldName: string, { from, to }: MoveFormItemOptions) => void` | جابه‌جایی آیتم (اندیس‌ها صحیح نامنفی). شکل positional `moveItem(fieldName, from, to)` **منسوخ** (`ZEN-DEPR-099`). |
| `reset()` | `() => void` | پاک‌کردن تایمرها، `submitting`/`submitted` و بازگردانی به `initialValues`/`rules` با اعتبارسنجی مجدد. |
| `dispose()` | `() => void` | idempotent؛ لغو تایمرها، dispose اعتبارسنجی async، حذف Cleanup owner و dispose سیگنال. |
| `destroy()` | `() => void` | **منسوخ** (`ZEN-DEPR-022`) — alias برای `dispose()`. |

```ts test
import { FormStore } from '@zenith/form';

const store = new FormStore({
  email: { initial: '', rules: 'required,email' },
  password: { initial: '', rules: 'required,min:8' },
  confirm: { initial: '', rules: 'equalsField:password' },
  tags: { initial: [] as string[], rules: '' },
});
store.setFieldDebounce('email', 500);
store.setValue('email', 'ali@example.com');
store.setValueAndTouch('password', 'secret123');
const current = store.getValue('email');
void current;
store.touch('confirm');
store.touchAll();
const syncResult = store.validate();
void syncResult.valid;
const asyncResult = await store.validateAsync();
void asyncResult.fields.email?.valid;
const validNow: boolean = store.isValid();
void validNow;
store.pushItem('tags', 'a');
store.pushItem('tags', 'b');
store.moveItem('tags', { from: 1, to: 0 });
store.removeItem('tags', 0);
store.addField({ name: 'nickname', initial: '', rules: 'max:20' });
store.setValue('nickname', 'ali');
store.removeField('nickname');
store.setFormError(null);
store.startSubmit();
store.endSubmit();
const submitted = await store.submit(async (values) => {
  void values.email;
});
void submitted;
store.reset();
store.dispose();
```

## موتور اعتبارسنجی

### قواعد رشته‌ای

```ts
parseRules(rulesStr) // داخلی — تقسیم با «,» و param پس از «:»
```

- قالب: `required,email,min:8,equalsField:password` (جداکنندهٔ **کاما**؛ پارامتر بعد از اولین `:` و می‌تواند شامل `:` باشد).
- در توابع مستقل (`validateField` و `validateForm`/`validateFormAsync`/`validateWithLifecycle`) تجزیه با `parseRules` است، پس `|` جداکننده **نیست**. فقط `FormOptions.rules` در فرم پیشرفته `|` را به `,` تبدیل می‌کند.
- نام ناشناخته: هشدار از `logger.warn` و عبور (invalid محسوب نمی‌شود).
- اولین قاعدهٔ نامعتبر نتیجه را برمی‌گرداند (`{ valid, error, rule }`).

### قواعد built-in (`builtinRules`)

| قاعده | پارامتر | شرط معتبر |
|---|---|---|
| `required` | — | نه `null`/`undefined`/`''`/`false` و آرایهٔ ناتهی |
| `email` | — | مقدار خالی معتبر؛ `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| `url` | — | مقدار خالی معتبر؛ `new URL(value)` |
| `min` | عدد | اگر مقدار (یا رشتهٔ عددی) عدد باشد: `>= n`؛ وگرنه طول رشته `>= n` |
| `max` | عدد | اگر عدد باشد: `<= n`؛ وگرنه طول رشته `<= n` |
| `pattern` | regex | مقدار خالی معتبر؛ طول > 1000 ⇒ نامعتبر؛ `new RegExp(param).test(...)` |
| `equals` | مقدار | تبدیل `'true'`/`'false'`/عدد و مقایسهٔ `===` |
| `equalsField` | نام فیلد | `value === allValues[param]` |
| `differentFrom` | نام فیلد | `value !== allValues[param]` |
| `requiresField` | نام فیلد | اگر این فیلد خالی باشد معتبر؛ وگرنه فیلد دیگر باید `null`/`undefined`/`''` نباشد |
| `number` | — | خالی معتبر (به‌جز `0`)؛ `!isNaN(Number(value))` |
| `integer` | — | خالی معتبر؛ `Number.isInteger(Number(value))` |
| `positive` | — | خالی معتبر؛ `Number(value) > 0` |
| `negative` | — | خالی معتبر؛ `Number(value) < 0` |
| `date` | — | خالی معتبر؛ `new Date(value)` معتبر |
| `phone` | — | خالی معتبر؛ `^[\d\s+()-]{7,20}$` |
| `creditCard` | — | خالی معتبر؛ ۱۳ تا ۱۹ رقم + الگوریتم Luhn |
| `nationalId` | — | خالی معتبر؛ کد ملی ۱۰ رقمی ایران با رقم کنترل (رد ارقام تکراری) |
| `persianPhone` | — | خالی معتبر؛ `^09\d{9}$` (حذف فاصله) |

پیام‌های پیش‌فرض قواعد به فارسی‌اند.

### امضای توابع اعتبارسنجی

| تابع | شکل canonical | شکل منسوخ (ZEN-DEPR) |
|---|---|---|
| `validateField(value, options)` | `{ rules: string; allValues?: Record<string, unknown> }` → `FieldValidation` | `validateField(value, rules, allValues?)` (`ZEN-DEPR-095`) |
| `validateFieldAsync(value, options)` | `{ rules; allValues?; signal? }` → `Promise<FieldValidation>` | `(value, rules, allValues?, signal?)` (`ZEN-DEPR-096`) |
| `validateForm(values, rules)` | `(values: Record<string, unknown>, rules: Record<string, string>)` → `FormValidation` | — |
| `validateFormAsync(options)` | `{ values; rules; signal? }` → `Promise<FormValidation>` | `(values, rules, signal?)` (`ZEN-DEPR-097`) |
| `validateWithLifecycle(values, options)` | `{ rules; lifecycle; async? }` → `Promise<FormValidation>` | `(values, rules, lifecycle, async?)` (`ZEN-DEPR-098`) |

- گزینه‌های canonical با اسکیمای `@zenith/schema` اعتبارسنجی می‌شوند؛ در توابع async خطای کانفیگ به‌صورت **Promise rejection** است نه throw همگام. بسته‌های گزینهٔ معتبر با `ZEN-DEPR-095..100` هشدار یک‌باره می‌دهند (حذف پیشنهادی در ۲.۰).
- `validateForm`/`validateFormAsync` مقادیر را flat می‌کنند (`flattenValues`) تا قواعد cross-field روی کلیدهای نقطه‌ای (مثل `address.city`) کار کنند.
- `validateFieldAsync`: ابتدا قواعد sync؛ اگر نامعتبر بود همان نتیجه. سپس فقط قواعد ثبت‌شده در رجیستری async اجرا می‌شوند؛ اگر `signal.aborted` باشد `{ valid: true, error: null }` برمی‌گردد.
- `FieldValidation = { valid: boolean; error: string | null; rule?: string }`؛ `FormValidation = { valid: boolean; fields: Record<string, FieldValidation> }`.
- خطای قلاب‌های lifecycle (در `evaluateWithLifecycle`) به caller منتقل می‌شود؛ `onBeforeValidate` می‌تواند Promise باشد و با `false` اعتبارسنجی را skip کند.

### رجیستری قواعد سفارشی

| نماد | امضا | توضیح |
|---|---|---|
| `defineRule(name, fn)` | `(name: string, fn: FieldValidationRule) => Cleanup` | `FieldValidationRule = (value, allValues, param?) => FieldValidation`. Cleanup فقط در صورت هنوز ثبت‌بودن همان `fn` حذف می‌کند. |
| `defineAsyncRule(name, fn)` | `(name: string, fn: AsyncFieldValidationRule) => Cleanup` | `AsyncFieldValidationRule = (value, allValues, param?, signal?) => Promise<FieldValidation>`. |
| `getRule` / `hasRule` / `listRules` / `unregisterRule` | — | دسترسی/حذف قواعد sync سفارشی. |
| `getAsyncRule` / `hasAsyncRule` / `listAsyncRules` / `unregisterAsyncRule` | — | همان برای async. |
| `clearCustomRules()` | `() => void` | پاک‌کردن هر دو رجیستری؛ روی `onGlobalReset` از `@zenith/errors` هم ثبت شده است. |

### چرخهٔ عمر اعتبارسنجی (`FormValidationLifecycle`)

| قلاب | امضا | توضیح |
|---|---|---|
| `onBeforeValidate` | `(values) => boolean \| Promise<boolean>` | پیش از اعتبارسنجی؛ `false` ⇒ skip (نتیجه: valid). |
| `onAfterValidate` | `(result, values) => void` | پس از اعتبارسنجی. |
| `onFieldChange` | `(name, value, allValues) => void` | تغییر فیلد. |
| `onFieldError` | `(name, error, allValues) => void` | خطای فیلد. |
| `onFormValid` | `(values) => void` | کل فرم معتبر. |
| `onFormInvalid` | `(result, values) => void` | کل فرم نامعتبر. |

```ts test
import {
  validateField,
  validateFieldAsync,
  validateFormAsync,
  validateWithLifecycle,
  defineRule,
  defineAsyncRule,
  listRules,
  listAsyncRules,
  getRule,
  hasRule,
  hasAsyncRule,
  unregisterRule,
  unregisterAsyncRule,
  getNestedValue,
  setNestedValue,
  flattenValues,
  type FieldValidationRule,
  type AsyncFieldValidationRule,
  type FormValidationLifecycle,
} from '@zenith/form';

const rule: FieldValidationRule = (value, allValues, param) => {
  const valid = param === 'strict' ? value === allValues['other'] : value !== '' ;
  return { valid, error: valid ? null : 'مقدار نامعتبر', rule: 'sameOther' };
};
const offRule = defineRule('sameOther', rule);
void hasRule('sameOther');
void getRule('sameOther');
void listRules().includes('sameOther');

const asyncRule: AsyncFieldValidationRule = async (value, _allValues, _param, signal) => {
  await Promise.resolve();
  if (signal?.aborted) return { valid: true, error: null };
  const valid = String(value) !== 'taken';
  return { valid, error: valid ? null : 'قبلاً ثبت شده است', rule: 'unique' };
};
const offAsync = defineAsyncRule('unique', asyncRule);
void listAsyncRules();

// اعتبارسنجی یک فیلد
const f1 = validateField('a', { rules: 'sameOther:other', allValues: { other: 'a' } });
const f2 = validateField('', { rules: 'required' });
void f1.valid;
void f2.error;

// async با AbortSignal
const controller = new AbortController();
const fa = await validateFieldAsync('taken', { rules: 'unique', signal: controller.signal });
void fa.valid;

// کل فرم async
const controller2 = new AbortController();
const formAsync = await validateFormAsync({
  values: { email: 'ali@example.com', address: { city: 'تهران' } },
  rules: { email: 'required,email', 'address.city': 'required' },
  signal: controller2.signal,
});
void formAsync.valid;

// چرخهٔ عمر
const lifecycle: FormValidationLifecycle = {
  onBeforeValidate: (values) => {
    void values;
    return true;
  },
  onAfterValidate: (result) => {
    void result.valid;
  },
  onFieldError: (name, error) => {
    void name;
    void error;
  },
  onFormInvalid: (result) => {
    void result.fields;
  },
};
const withLifecycle = await validateWithLifecycle(
  { name: 'ali', email: 'ali@example.com' },
  { rules: { name: 'required', email: 'required,email' }, lifecycle, async: true },
);
void withLifecycle.valid;

// کمک‌کننده‌های تودرتو
const nestedValue = getNestedValue({ address: { city: 'تهران' } }, 'address.city');
void nestedValue;
const updated = setNestedValue({ address: { city: 'تهران' } }, 'address.zip', '12345');
void updated;
const flat = flattenValues({ address: { city: 'تهران' }, name: 'علی' });
void flat['address.city'];

unregisterRule('sameOther');
unregisterAsyncRule('unique');
offRule(); // idempotent
offAsync();
```

## schema و تبدیل‌ها

| نماد | امضا | وضعیت | توضیح |
|---|---|---|---|
| `schemaToFormConfig(schema)` | `(schema: FormSchema) => Record<string, { initial: unknown; rules?: string }>` | فعّال | فیلدها به تعاریف `FormStore`؛ مقدار اولیهٔ پیش‌فرض: checkbox ⇒ `false`، بقیه ⇒ `''`. `nested` با کلید `group.field` تخت می‌شود. |
| `schemaToHtml(schema, formVar = '$form')` | `(schema: FormSchema, formVar?: string) => string` | فعّال | تولید HTML با `zen-model`، `zen-validate`، `zen-if`، `zen-text`، `zen-action:submit.prevent`، `zen-bind:disabled`؛ label/placeholder/optionها و هر دو متن مرئی و `aria-label` دکمهٔ submit escape می‌شوند. `label` و `id` جفت می‌شوند (`field-<name>`). از `label`/`placeholder`/`options[].value`/`options[].label` استفاده می‌کند. نام دسترس‌پذیر دکمهٔ submit دقیقاً همان `submitLabel` (یا `'Submit'`) است؛ پیشوند انگلیسی `Submit form: ` حذف شده تا با متن مرئی هم‌خوان باشد (WCAG 2.5.3، DEC-060). |
| `createFormFromSchema(schema)` | `(schema: FormSchema) => FormStore` | فعّال | `new FormStore(schemaToFormConfig(schema))`. |
| `fromZod(zodSchema, fieldConfig?)` | `(zodSchema, Record<string, Partial<SchemaField>>?) => FormStore` | **منسوخ** (`ZEN-DEPR-016`) | جانشین: `fromZod` از `@zenith/schema/zod` + `createForm`. |
| `validateWithZod(form, zodSchema)` | `(form: FormStore, zodSchema: ZodSchema) => Promise<boolean>` | **منسوخ** (`ZEN-DEPR-017`) | با `safeParse` اعتبارسنجی می‌کند، در خطا `form.setFormError` (اولین issue) و `false`. جانشین: `@zenith/schema/zod`. |
| `fromJsonSchema(jsonSchema, initialValues?)` | `(jsonSchema, values?) => FormStore` | **منسوخ** (`ZEN-DEPR-018`) | JSON Schema را به قواعد فرم نگاشت می‌کند. جانشین: `@zenith/schema/json-schema`. |

`FormSchema = { fields: Record<string, SchemaField>; submitLabel?: string; nested?: Record<string, FormSchema> }`.

`SchemaField = { initial?: unknown; rules?: string; label?: string; type?: 'text' | 'number' | 'email' | 'password' | 'checkbox' | 'select' | 'textarea'; options?: { value: string; label: string }[]; placeholder?: string }`.

## `DEFAULTS`

```ts
DEFAULTS = Object.freeze({
  debounceMs: 300,
  validateOnChange: true,
  validateOnBlur: true,
})
```

> **مغایرت شناخته‌شده:** این آبجکت صادر می‌شود اما مستقیماً توسط پیاده‌سازی **مصرف نمی‌شود**:
> - debounce واقعی `FormStore` وابسته به ثابت `DEFAULT_DEBOUNCE_MS = 300` است (برابر با `debounceMs`، ولی از `DEFAULTS` خوانده نمی‌شود).
> - فرم پیشرفته `validateOnChange = true` و `validateOnBlur = false` را به‌عنوان پیش‌فرض destructure می‌کند؛ بنابراین `validateOnBlur` در `DEFAULTS` (`true`) با پیش‌فرض واقعی (`false`) یکی نیست.
> - `createReactiveForm` این گزینه‌ها را اعمال نمی‌کند.

## خطاها و محدودیت‌ها

| موقعیت | رفتار |
|---|---|
| آرایهٔ نامعتبر در `array(path)` | `developerError` (`Form array "<path>" requires an array value`) |
| ساخت view پس از `dispose()` | `developerError` (`Cannot enter a disposed form scope`) |
| نوشتن روی فرم disposeشده | متدهای جهش‌دهنده بی‌اثر؛ `validate()` فرم پیشرفته `false` برمی‌گرداند (متد `validate` پیشرفته Promise است). |
| `values` اولیهٔ فرم پیشرفته/ویزارد | `undefined` ⇒ رکورد `{}` داینامیک؛ `T` ساختگی ساخته نمی‌شود. |
| `initialValues` در `createReactiveForm` | هویت آبجکت ورودی حفظ می‌شود (بدون کپی). |
| `FormStore` و مقدار `undefined` | فیلدهای تعریف‌نشده در `setValue` نادیده گرفته می‌شوند (`fields[name]` نبود ⇒ return). |
| `validateOnChange` و `validateOnBlur` هر دو `true` | اعتبارسنجی پس‌زمینه در تغییر اجرا نمی‌شود (شرط `validateOnChange && !validateOnBlur`)؛ در blur اجرا می‌شود. |
| `FieldState.validating` | همان `Signal` مشترک `validating` کل فرم است، نه وضعیت اختصاصی هر فیلد. |
| اعتبارسنجی async در `validateFieldAsync` | فقط قواعد async **ثبت‌شده با `defineAsyncRule`** اجرا می‌شوند؛ `rules` همچنان باید شامل نام آن قاعده باشد. |
| مقایسهٔ dirty | مقایسهٔ ساختاری (`equalFormValue`) برای داده‌های ساده (سازگار با cycle/bigint/undefined/symbol)؛ تابع‌ها/کلاس‌ها/شیءهای بومی با هویت مقایسه می‌شوند و getter/toJSON اجرا نمی‌شود؛ سقف پیمایش ۱۰٬۰۰۰ جفت با خطای محافظه‌کارانهٔ dirty. |
| `nested(path)` | فقط خواندنی؛ `setFieldValue` فقط کلیدهای سطح اول `Extract<keyof T, string>` را می‌پذیرد (مقدار `T[K]`، بدون رمزگشایی runtime). |
| `array(path)` | کلید `path` در `values` سطح اول جایگزین می‌شود (مسیر نقطه‌ای تودرتو برای نوشتن آرایه‌ها وجود ندارد). |
| `defineOptions` options bags | کانفیگ نامعتبر شکل canonical در توابع sync throw و در توابع async Promise rejection می‌دهد. |

- بعد از `dispose()`، `createAdvancedForm`/`createWizardForm` viewهای تازه را رد می‌کنند، ولی field/nested/array ساخته‌شدهٔ قبلی snapshot خود را نگه می‌دارد؛ سیگنال‌های Signal خام با نوشتن مستقیم اعتبارسنجی را دور می‌زنند — برای هماهنگی چرخهٔ عمر از متدهای فرم استفاده کنید.
- فراخوانی‌های کاربر که قبلاً invoked شده‌اند لغو نمی‌شوند؛ Promiseهای دلخواه کاربر abort اجباری نمی‌شوند. نتیجهٔ دیررس/کهنه نوشته نمی‌شود.
- `createForm` با فیلدهای داینامیک ممکن است union برگرداند؛ در صورت نیاز به `FormStore` قطعی از `new FormStore(defs)` استفاده کنید.
- fixtureهای runtime/type این پکیج در مخزن نوشته شده‌اند اما در این محیط اجرا/کامپایل نشده‌اند؛ این README قرارداد پیاده‌سازی فعلی است.

## مستندات مرتبط

- [`@zenith/state`](../state/README.md) — `Signal`/`computed`/`createOwner` مورد استفاده
- [`@zenith/schema`](../schema/README.md) — `defineOptions` و آداپتورهای Zod/JSON Schema
- [`@zenith/errors`](../errors/README.md) — `deprecate`/`developerError`/`onGlobalReset`
- [`@zenith/shared`](../shared/README.md) — `Cleanup`/`Disposable`
- [`@zenith/expressions`](../expressions/README.md) — ارزیابی `zen-model`/`zen-action` در HTML تولیدی
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md)
- [README ریشه](../../README.md)

## مجوز

MIT
