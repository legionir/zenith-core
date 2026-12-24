# @zenith/schema

اعتبارسنجی گزینه‌ها/config با خطاهای `ZEN-1xxx` و تولید متادیتای ابزارها — لایهٔ L0 (SPEC §۲.۲، issue #142).

سازندهٔ `s.*`، `validate`/`safeValidate`، `defineOptions`، `parseConfigAttr`، تبدیل JSON Schema، آداپتور اختیاری zod و متادیتای دایرکتیوها برای `zenith.meta.json` و `html.customData.json`.

## اصول

- **L0 پاک:** وابستگی فقط `@zenith/errors` و `@zenith/shared`. `zod` هیچ‌وقت dependency نیست (دونگی `safeParse` — DEC-021).
- **بدون console:** حالت `mode:'warn'` از reporter تزریق‌شدهٔ `setSchemaWarnReporter` عبور می‌کند (پیش‌فرض بی‌اثر؛ prod ساکت).
- **ESM-only** با زیرمسیرهای `@zenith/schema/zod`، `@zenith/schema/json-schema` و `@zenith/schema/attr`.
- **dev/prod:** `mode` پیش‌فرض از `globalThis.__ZENITH_DEV__` می‌آید (dev: `throw`، prod: `warn` — DEC-020).
- **گره‌های serializeپذیر:** `SchemaNode`ها plain-object و سازگار با JSON/SSR هستند (جز closure در `s.custom`).

## نصب و ورود

```bash
npm install @zenith/schema
```

```ts
import {
  s, isSchemaNode,
  validate, safeValidate, defineOptions, parseConfigAttr,
  setSchemaWarnReporter,
  toJsonSchema, fromJsonSchema,
  defineDirectiveMeta, getRegisteredDirectiveMetas, toDirectiveManifest, toHtmlCustomData,
  DEFAULTS,
  type Schema, type Infer, type ShapeOf, type SchemaNode, type SchemaKind,
  type Issue, type IssueCode, type ValidateMode, type ValidateOptions,
  type ResolvedValidateOptions, type SafeResult, type WarnReporter,
  type DefinedOptions, type DirectiveMeta, type JsonSchema,
  type ZenithMetaDoc, type HtmlCustomData, type StringOpts, type NumberOpts,
} from '@zenith/schema';

// زیرمسیرها:
import { fromZod, validateWithZod, type ZodLike } from '@zenith/schema/zod';
import { parseJsonAttr, parseJsonValue, type ParseJsonAttrOptions } from '@zenith/schema/attr';
```

## شروع سریع

```ts test
import {
  s,
  isSchemaNode,
  validate,
  safeValidate,
  defineOptions,
  parseConfigAttr,
  setSchemaWarnReporter,
  toJsonSchema,
  fromJsonSchema,
  defineDirectiveMeta,
  getRegisteredDirectiveMetas,
  toDirectiveManifest,
  toHtmlCustomData,
  DEFAULTS,
  type Infer,
  type Schema,
  type SafeResult,
  type ValidateOptions,
} from '@zenith/schema';
import { fromZod, validateWithZod, type ZodLike } from '@zenith/schema/zod';
import { parseJsonAttr, parseJsonValue } from '@zenith/schema/attr';

const userSchema = s.object({
  name: s.string({ min: 1, max: 80 }),
  age: s.number({ min: 0, max: 150, int: true }),
  active: s.boolean(),
  role: s.default(s.enum(['user', 'admin']), 'user'),
  timeout: s.optional(s.duration({ min: 0 })),
  tags: s.optional(s.array(s.string())),
  meta: s.record(s.union([s.string(), s.number()])),
  handler: s.optional(s.fn()),
  onChange: s.optional(s.signal<boolean>()),
  root: s.optional(s.element()),
});

type User = Infer<typeof userSchema>;

const opts: ValidateOptions = {
  mode: 'result', // 'throw' | 'warn' | 'result'
  strict: true,
  coerce: false,
  abortEarly: false,
  name: 'User',
};

const result: SafeResult<User> = safeValidate(userSchema, { name: 'Ada', age: 30, active: true, meta: {} });
const user: User = validate(
  userSchema,
  { name: 'Ada', age: 30, active: true, meta: {}, role: 'admin' },
  opts,
);

const widgetOptions = defineOptions('WidgetOptions', userSchema, { role: 'user' });
const defaults = widgetOptions.DEFAULTS;
const resolved = widgetOptions.resolve({ name: 'Ada', age: 30, active: true, meta: {} });

const el = document.createElement('div');
el.setAttribute('zen-config', '{"name":"Ada","age":30,"active":true,"meta":{}}');
const fromAttr = parseConfigAttr(el, 'zen-config', userSchema);
const tolerant = parseJsonAttr(el, {
  attr: 'zen-config',
  fallback: {
    name: 'x',
    age: 0,
    active: false,
    role: 'user',
    meta: {},
    timeout: undefined,
    tags: undefined,
    handler: undefined,
    onChange: undefined,
    root: undefined,
  },
  schema: userSchema,
  onError: (error) => { void error; },
});
const literal = parseJsonValue('42');

setSchemaWarnReporter((message, issues) => { void message; void issues.length; });
setSchemaWarnReporter(undefined);

const jsonSchema = toJsonSchema(userSchema);
const back: Schema<unknown> = fromJsonSchema(jsonSchema);
const isNode: boolean = isSchemaNode(userSchema);

const zodLike: ZodLike = { safeParse: (data) => ({ success: true, data }) };
const zodNode = fromZod(zodLike);
const zodResult = validateWithZod(zodLike, { any: true });

defineDirectiveMeta({
  name: 'my-widget',
  description: 'نمایش یک ابزارک',
  syntax: '<div zen-my-widget></div>',
  values: ['small', 'large'],
  attributes: ['zen-my-widget-options'],
  docs: 'https://example.com/docs',
});
const metas = getRegisteredDirectiveMetas();
const manifest = toDirectiveManifest(metas);
const customData = toHtmlCustomData(metas);

export const summary = {
  result,
  user,
  defaults,
  resolved,
  fromAttr,
  tolerant,
  literal,
  back,
  isNode,
  zodNode,
  zodResult,
  manifest,
  customData,
  schemaDefaults: DEFAULTS,
};
```

## سازنده‌های `s.*`

| سازنده | امضا | گره | توضیح |
|---|---|---|---|
| `s.string` | `(opts?: StringOpts) => Schema<string>` | `string` | `StringOpts`: `min?`، `max?` (طول)، `pattern?` |
| `s.number` | `(opts?: NumberOpts) => Schema<number>` | `number` | `NumberOpts`: `min?`، `max?`، `int?` |
| `s.boolean` | `() => Schema<boolean>` | `boolean` | — |
| `s.enum` | `<const V>(values: V) => Schema<V[number]>` | `enum` | مقدارهای string/number/boolean |
| `s.duration` | `(opts?: { min?; max? }) => Schema<number>` | `duration` | میلی‌ثانیه؛ با `coerce` رشته‌های `"30s"/"5m"/"1h"/"500ms"` پذیرفته می‌شوند |
| `s.fn` | `() => Schema<(...args: never[]) => unknown>` | `fn` | فقط `typeof === 'function'` |
| `s.signal` | `<T = unknown>() => Schema<{ get(): T }>` | `signal` | ظرف دارای متد `get()` (قرارداد `Readable`) |
| `s.element` | `() => Schema<{ nodeType: number }>` | `element` | گره DOM با `nodeType === 1` (duck-type، مناسب SSR) |
| `s.array` | `<S>(item: S) => Schema<Infer<S>[]>` | `array` | — |
| `s.record` | `<S>(value: S) => Schema<Record<string, Infer<S>>>` | `record` | — |
| `s.object` | `<S>(shape: S) => Schema<ShapeOf<S>>` | `object` | با `strict` (پیش‌فرض `true`) کلید ناشناخته ⇒ `ZEN-1002` |
| `s.union` | `<A>(options: A) => Schema<Infer<A[number]>>` | `union` | حداقل دو گزینه |
| `s.optional` | `<S>(inner: S) => Schema<Infer<S> \| undefined>` | `optional` | `undefined` می‌پذیرد |
| `s.default` | `<S>(inner: S, value: Infer<S>) => Schema<Infer<S>>` | `default` | مقدار پیش‌فرض در غیاب ورودی |
| `s.custom` | `<T>(check: (v: unknown) => boolean, expected = 'custom') => Schema<T>` | `custom` | `expected` در پیام/JSON Schema نمایش داده می‌شود |

`s` به‌همراه `isSchemaNode(value)` برای تشخیص گره معتبر (`plain object` با `kind: string`) و typeهای کمکی `Schema<T>`، `Infer<S>` و `ShapeOf<S>` صادر می‌شوند.

## API اعتبارسنجی

| نماد | امضا | توضیح |
|---|---|---|
| `validate` | `<T>(schema, input, opts?) => T` | مطابق `mode`: `throw` ⇒ `ZEN-1001/1002/1004` با `details` (`name`, `path`, `expected`, `received`, `issues`)؛ `warn` ⇒ reporter و برگشت مقدار خام؛ `result` ⇒ مقدار خام بدون اثر جانبی |
| `safeValidate` | `<T>(schema, input, opts?) => SafeResult<T>` | بدون throw: `{ ok: true, value }` یا `{ ok: false, issues }` |
| `defineOptions` | `<T>(name, schema, defaults?) => DefinedOptions<T>` | `{ schema, DEFAULTS, resolve(user?) }`؛ `defaults` صریح بر `s.default` اولویت دارد؛ `resolve` پیش‌فرض‌ها و ورودی کاربر را ادغام و با schema اعتبارسنجی می‌کند |
| `parseConfigAttr` | `<T>(el, attr, schema) => T` | خواندن JSON از attribute با `coerce: true`؛ نبود/خالی ⇒ پیش‌فرض‌های schema؛ JSON خراب ⇒ `ZEN-1003` |
| `setSchemaWarnReporter` | `(fn: WarnReporter \| undefined) => void` | ثبت reporter برای `mode:'warn'` (`(message, issues) => void`) |
| `toJsonSchema` | `<T>(schema) => JsonSchema` | خروجی JSON Schema Draft 2020-12 |
| `fromJsonSchema` | `(doc: JsonSchema) => Schema<unknown>` | ورودی غیر object ⇒ `TypeError` با پیشوند `[ZEN-1001]` |

### `ValidateOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `mode` | `'throw' \| 'warn' \| 'result'` | dev: `'throw'`، prod: `'warn'` | رفتار در ناکامی |
| `strict` | `boolean` | `true` | کلید ناشناخته در `object` خطای `ZEN-1002` بدهد |
| `coerce` | `boolean` | `false` | تبدیل `"5"` → `5`، `"true"` → `true` و رشتهٔ duration → ms (فقط برای kindهای عددی/بولی/duration) |
| `abortEarly` | `boolean` | `false` | توقف در اولین issue |
| `name` | `string` | — | نام API در پیام خطا |

`DEFAULTS = { strict: true, coerce: false }` (فریز شده).

`Issue = { path: readonly (string|number)[]; code: 'ZEN-1001' | 'ZEN-1002' | 'ZEN-1004'; expected: string; received: string; message: string }`.

### `DefinedOptions<T>`

```ts
interface DefinedOptions<T> {
  readonly DEFAULTS: Readonly<T>;
  readonly schema: Schema<T>;
  resolve(user?: unknown): T;
}
```

## زیرمسیرها

### `@zenith/schema/attr` — خواندن tolerant از attribute

| نماد | امضا | توضیح |
|---|---|---|
| `parseJsonAttr` | `<T>(el, { attr, fallback, schema?, onError? }) => T` | attribute غایب/خالی ⇒ `fallback` بدون خطا؛ JSON خراب ⇒ `ZEN-1003` به `onError` و برگشت `fallback`؛ عدم تطابق schema ⇒ `ZEN-1001` و برگشت `fallback` (هرگز throw نمی‌کند) |
| `parseJsonValue` | `<T = unknown>(raw, { onError? }?) => T \| string \| null` | تبدیل مقدار خام attribute: `true/false/null/undefined`، عدد، `{…}`/`[…]` با JSON، در غیر این صورت همان رشته |
| `parseConfigAttr` | (بازصادر از ریشه) | Strict: JSON خراب ⇒ throw `ZEN-1003` |

شکل positional قدیمی `parseJsonAttr(el, attr, options)` منسوخ است.

### `@zenith/schema/zod` — آداپتور اختیاری zod

| نماد | امضا | توضیح |
|---|---|---|
| `fromZod` | `(zodSchema: ZodLike) => Schema<unknown>` | تبدیل به گره `custom`؛ فقط `safeParse` دونگی لازم است |
| `validateWithZod` | `(zodSchema: ZodLike, input) => SafeResult<unknown>` | نگاشت issueهای zod به قرارداد `Issue` ژنیت (`ZEN-1001`) |
| `ZodLike` | `{ safeParse(data) }` | حداقل رابط موردنیاز (zod v3/v4) |

### `@zenith/schema/json-schema` — تبدیل JSON Schema

`toJsonSchema` و `fromJsonSchema` از ریشه نیز در دسترس‌اند؛ این زیرمسیر برای مصرف مستقیم/سبک‌تر است.

## متادیتای دایرکتیو

| نماد | امضا | توضیح |
|---|---|---|
| `defineDirectiveMeta` | `(meta: DirectiveMeta) => DirectiveMeta` | اعتبارسنجی (`name` باید kebab-case و `description` غیرخالی باشد، وگرنه `ZEN-1001`)، فریز عمیق و ثبت در رجیستری |
| `getRegisteredDirectiveMetas` | `() => DirectiveMeta[]` | کپی فهرست ثبت‌شده |
| `toDirectiveManifest` | `(metas) => ZenithMetaDoc` | سند `zenith.meta.json` (`$schema`, `version: 1`, `directives` مرتب‌شده)؛ نام تکراری ⇒ `ZEN-1001` |
| `toHtmlCustomData` | `(metas) => HtmlCustomData` | فرمت `html.customData.json` برای VS Code (`globalAttributes`) |

`DirectiveMeta = { name, description, syntax?, values?, attributes?, docs? }`.

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1001` | نوع/مقدار نامعتبر، enum نامعتبر، الگو/عدد اعشاری نامعتبر، متادیتای نامعتبر یا نام دایرکتیو نامعتبر |
| `ZEN-1002` | کلید ناشناخته در `s.object` وقتی `strict: true` (یا `coerce` در attribute) |
| `ZEN-1003` | JSON خراب در `parseConfigAttr` (throw) یا `parseJsonAttr`/`parseJsonValue` (به `onError`) |
| `ZEN-1004` | خارج از بازه/محدوده (`min`, `max`, طول رشته) |

## مستندات مرتبط

- [`@zenith/errors`](../errors/README.md) — کدهای `ZEN-1xxx`
- [`@zenith/form`](../form/README.md) — `fromZod`/`fromJsonSchema` در اعتبارسنجی فرم
- [`@zenith/language-server`](../language-server/README.md) — مصرف متادیتا در ابزارها
- [README ریشه](../../README.md)

## مجوز

MIT
