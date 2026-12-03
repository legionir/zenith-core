# Internal `any` inventory — GH#38

Scope: `packages/*/src` (and `tools/*/src`, which has none). Generated from the
source on 2026-12-03; recount with the commands at the bottom.

## Counts (2026-12-03, after GH#38)

| Where | `any` type annotations | Status |
| --- | --- | --- |
| Public API surface (`dist/**/*.d.ts` signatures) | **0** | `artifacts/api-reports/public-api-analysis.json`: `publicAny: []` over 3,671 surface entries; `npm run api:strict` reports `publicAny: 0` |
| `src` — replaced with precise/`unknown` types | 41 | see table below |
| `src` — remaining, justified | **4** | each carries an `eslint-disable-next-line @typescript-eslint/no-explicit-any` comment with its reason; `no-explicit-any` is `error` for src since #38 |
| `src` total | **4** | criterion is ≤ 100 — met |
| `test` (`packages/*/test`) | 157 across 39 files | out of #38 scope (issue counts internal `any` in src); `no-explicit-any` stays `warn` for tests (see `eslint.config.mjs`) |

## Remaining justified `any`s in src (4)

| # | File | Site | Justification |
| --- | --- | --- | --- |
| 1 | `packages/expressions/src/operators.ts:13` | `const left: any = operands.left` in `binaryOperation` | Native JS operator boundary: `+`/`-`/`<`/`==` must see the real runtime values to preserve ToPrimitive, BigInt/Symbol errors, loose equality and coercion order. Narrowing to `number`/`string` would change semantics. The evaluator's public result is `unknown`. |
| 2 | `packages/expressions/src/operators.ts:15` | `const right: any = operands.right` | Same as #1 (right operand). |
| 3 | `packages/expressions/src/operators.ts:49` | `unaryOperation(operator, value: any): unknown` | Same boundary: unary `+`/`-` must still reject BigInt and coerce like the language does; return type is already `unknown`. |
| 4 | `packages/transition/src/animate.ts:292` | `(options as any)[key] = rawVal` for `easing`/`direction` | Dynamic string key on the typed options object; only the two `case` keys reach this line (switch above). A cast to a record type would hide the same dynamic access without adding safety. |

## Replaced in GH#38 (41 sites — no `any` left)

| File | Sites | Replacement |
| --- | --- | --- |
| `packages/crud/src/crud.ts` | 9 | `Array<Record<string, unknown>>` for resource rows (`rollbackWithMerge`, snapshot, `setData` updater); `Record<string, unknown>` / `unknown` for `setNestedValue` / `collectFormData` (traversal cast is to the precise record type) |
| `packages/service-worker/src/sw-setup.ts` | 8 | New shared `ServiceWorkerEvent` type (`Event & { waitUntil?, request?, respondWith?, tag?, data?, source? }`); message payload narrowed to `Record<string, unknown>` |
| `packages/data/src/fetch-helpers.ts` | 7 | `Record<string, unknown>` for `parentContext` (the `Record<string, any>` the issue calls out) — the caller (`fetcher.ts`) already passes `Record<string, unknown>` |
| `packages/cli/src/lighthouse.ts` | 6 | `http.IncomingMessage` / `http.ServerResponse`; `startStaticServer` return corrected to `Promise<{ process: http.Server; … }>` (was mistyped as `ChildProcess` and hidden by `as any`); structural `LighthouseRawResult` / `LighthouseRunner` types for the untyped `lighthouse` package |
| `packages/service-worker/src/sw-listeners.ts` | 2 | `self.addEventListener` / `removeEventListener` used directly (DOM lib types suffice); `ServiceWorkerEvent` defined here |
| `packages/service-worker/src/sw-killswitch.ts` | 2 | `(event: ServiceWorkerEvent)` — handlers only use `waitUntil` |
| `packages/feature-flags/src/flags.ts` | 2 | `globalThis.__ZENITH_DEV__` (declared global in `@zenith/shared`); `as unknown as Record<symbol, () => void>` for `[Symbol.dispose]` (repo precedent: `state/async.ts`, `auth-oauth/client.ts`) |
| `packages/data/src/fetch-perform.ts` | 1 | `let data: unknown` (flows into `Signal<FetchState>` with `T = unknown`) |
| `packages/expressions/src/validator.ts` | 1 | `(node as { type: unknown }).type` in the `default` branch (only the type string is read, for the error message) |
| `packages/permission/src/permission-foundation.ts` | 1 | `(obj as Record<PropertyKey, unknown>)[name]` in generic `deepFreeze<T>` |
| `packages/stateful/src/resource-view.ts` | 1 | `signal<unknown>(item)` — `RenderedItem.itemSignal` is already `Signal<unknown>` |
| `packages/theme/src/theme.ts` | 1 | `as unknown as Record<symbol, () => void>` for `[Symbol.dispose]` (same precedent as flags) |

Also cleaned (not `any` types, but grep false positives): `packages/schema/src/json-schema.ts`
renamed the local `const any: JsonSchema[]` to `variants`; `packages/data/src/fetcher.ts`
comment updated from `data: any | null` to `data: unknown | null`.

## Not `any` types (do not count)

- The word `any` in comments / JSDoc prose (e.g. `packages/state/src/devtools.ts`,
  `packages/shared/src/types.ts` — historical notes about the old cast).
- The permission-expression syntax `any(...)` / `any:` in strings and comments
  (`packages/permission/src/*`) — a DSL combinator, not a type.
- The `'any'` delegation-phase literal (`packages/events/src/*`).

## Recount

```sh
# type annotations in src (should print only the 4 justified sites + 2 prose mentions)
grep -rn --include='*.ts' -E '(: *any|as any|<any>|any\[\]|Array<any>|Promise<any>|Record<[^>]*any[^>]*>)' packages/*/src tools/*/src
# public any (should be 0)
node scripts/api-report.mjs --strict   # reports publicAny
# tests (informational only)
grep -rn --include='*.ts' -oE '(: *any|as any|<any>|any\[\]|Array<any>|Promise<any>|Record<[^>]*any[^>]*>)' packages/*/test | wc -l
```
