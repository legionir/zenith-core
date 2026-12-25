# @zenith/language-server

سرور زبان واقعی LSP 3.17 برای Zenith (#160) — ورودی `@zenith/language-server` (Tooling، Node).

قرارداد thin-client: افزونهٔ `vscode-extension` (و هر ادیتور دیگر) از طریق `attachStdioTransport` با JSON-RPC روی stdio صحبت می‌کند، یا `createZenithLanguageServer` را درون‌فرایندی اجرا می‌کند. هستهٔ حافظه‌ای قدیمی (`createZenithServerCore`، `createServerLifecycle`، `analyzeZenithDocument`) در زیر آن byte-compatible باقی مانده است.

## نصب و ورود

```bash
npm install @zenith/language-server
```

```ts
import {
  // سرور LSP
  createZenithLanguageServer, DEFAULTS,
  type ZenithLanguageServer, type ZenithLanguageServerOptions, type ZenithTextDocumentChange,
  // stdio
  attachStdioTransport, createLspMessageBuffer, decodeLspMessages, encodeLspMessage,
  type LspMessageBuffer, type LspStdioTransport, type ZenithStdioTransportOptions,
  // ثابت‌ها
  LSP_METHODS, LSP_ERROR_CODES,
  LSP_COMPLETION_ITEM_KIND, LSP_DIAGNOSTIC_SEVERITY, LSP_DIAGNOSTIC_TAG, LSP_SYMBOL_KIND,
  // تحلیل/ابزارها
  analyzeZenithDocument, scanSignalOccurrences, scanZenithAttributes,
  createDocumentStore, lspOffsetAt, lspPositionAt,
  KNOWN_DIRECTIVES, isKnownDirective, describeDirective, listKnownDirectives,
  directiveBaseName, directiveKindOf, closestDirectiveName,
  computeDiagnostics, DEPRECATED_IDENTIFIER_RENAMES,
  completeAt, completeDirectives, completeSignals,
  hoverAt,
  findSignalDefinition, findSignalReferences, findSignalReferencesInDocuments,
  renameSignal, signalNameAt, signalReferenceAtPosition,
  documentSymbols, foldingRanges,
  documentLinks,
  semanticTokensFor, decodeSemanticTokens, LSP_SEMANTIC_TOKENS_LEGEND,
  codeActionsFor,
  formatDocument, FORMAT_DEFAULTS,
  createZenithServerCore, createServerLifecycle,
} from '@zenith/language-server';
```

## شروع سریع

```ts test
import {
  createZenithLanguageServer,
  DEFAULTS,
  FORMAT_DEFAULTS,
  formatDocument,
  computeDiagnostics,
  completeAt,
  hoverAt,
  documentSymbols,
  foldingRanges,
  documentLinks,
  semanticTokensFor,
  codeActionsFor,
  LSP_METHODS,
} from '@zenith/language-server';

const server = createZenithLanguageServer({
  strict: true,
  maxFileSizeKb: 512,
  onDiagnostics: (params) => void params,
  onLog: (message) => void message,
});

const uri = 'file:///app/index.html';
const text = '<div zen-text="count">   \n';

server.openDocument({ uri, text, version: 1, languageId: 'html' });
server.handleMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
server.changeDocument(uri, { changes: [{ text: '<div zen-text="name"></div>' }], version: 2 });
server.handleMessage({ jsonrpc: '2.0', method: 'textDocument/didClose', params: {} });
server.dispose();

// استفادهٔ مستقیم از توابع:
const edits = formatDocument(text);
const diagnostics = computeDiagnostics(text, { strict: true, uri });
const completions = completeAt('<div zen-', 9);
const hover = hoverAt('<div zen-text="count"></div>', 6);
const symbols = documentSymbols(text);
const folds = foldingRanges(text);
const links = documentLinks('<a zen-link="/about">About</a>');
const tokens = semanticTokensFor(text);
const actions = codeActionsFor(text, { uri, diagnostics });

export const summary = {
  edits,
  diagnostics,
  completions,
  hover,
  symbols,
  folds,
  links,
  tokens,
  actions,
  defaults: DEFAULTS,
  formatDefaults: FORMAT_DEFAULTS,
  initializeMethod: LSP_METHODS.InitializeRequest,
};
```

## API — سرور

### `createZenithLanguageServer(options?)`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `strict` | `boolean` | `false` | آینهٔ حالت strict کامپایلر (دایرکتیو ناشناخته خطا به‌جای هشدار) |
| `stateTypes` | `TemplateStateTypes` | — | schema نوع قالب (#111، موتور مشترک با کامپایلر)؛ در صورت وجود، یافته‌های expression به‌صورت `ZEN-502` با span دقیق منتشر می‌شوند. نبودن ⇒ رفتار قدیمی |
| `maxFileSizeKb` | `number` | `1024` | اسناد بزرگ‌تر از این (UTF-16 code unit) ویژگی‌های خالی می‌گیرند تا سرور روی pasteهای مگابایتی پاسخ‌گو بماند |
| `onDiagnostics` | `(params: LspPublishDiagnosticsParams) => void` | — | sink انتشار تشخیص‌ها (`textDocument/publishDiagnostics`) |
| `onLog` | `(message: string) => void` | — | sink لاگ داخلی (هرگز مستقیماً console نمی‌نویسد؛ قرارداد `no-console`) |

`DEFAULTS = { strict: false, maxFileSizeKb: 1024 }` (فریز شده).

### `ZenithLanguageServer` (شیء برگشتی)

| عضو | امضا | توضیح |
|---|---|---|
| `openDocument` | `({ uri, text, version, languageId? }) => void` | باز کردن سند و انتشار تشخیص‌ها |
| `changeDocument` | `(uri, { changes, version }) => boolean` | اعمال تغییرات (متن کامل یا جایگزینی range)؛ `false` اگر سند باز نباشد. شکل positional `(uri, changes, version)` منسوخ است |
| `closeDocument` | `(uri) => void` | بستن سند |
| `diagnosticsFor` | `(uri) => LspDiagnostic[]` | تشخیص‌های سند باز |
| `completionFor` | `(uri, position) => LspCompletionItem[]` | تکمیل در موقعیت LSP |
| `hoverFor` | `(uri, position) => LspHover \| null` | hover در موقعیت LSP |
| `definitionFor` | `(uri, position) => LspLocation \| null` | تعریف signal |
| `referencesFor` | `(uri, { position, includeDeclaration? }) => LspLocation[]` | ارجاعات signal (شکل positional منسوخ است) |
| `renameFor` | `(uri, { position, newName }) => { changes } \| { error }` | rename signal (شکل positional منسوخ است) |
| `formatFor` | `(uri, options?) => { range, newText }[]` | ویرایش‌های فرمت‌بندی سند |
| `symbolsFor` | `(uri) => LspDocumentSymbol[]` | نمادهای سند |
| `foldingFor` | `(uri) => LspFoldingRange[]` | محدوده‌های تاشو |
| `linksFor` | `(uri) => LspDocumentLink[]` | لینک‌های سند |
| `tokensFor` | `(uri) => LspSemanticTokens` | توکن‌های معنایی |
| `actionsFor` | `(uri, diagnostics) => LspCodeAction[]` | code actionها برای تشخیص‌های داده‌شده |
| `handleMessage` | `(message: unknown) => JsonRpcResponse \| null` | پردازش یک پیام JSON-RPC؛ نوتیفیکیشن‌ها `null` برمی‌گردانند |
| `dispose` | `() => void` | آزادسازی سرور (idempotent) |

متدهای JSON-RPC پشتیبانی‌شده در `LSP_METHODS`: `initialize`، `initialized`، `shutdown`، `exit`، `textDocument/didOpen`، `didChange`، `didClose`، `publishDiagnostics`، `completion`، `hover`، `definition`، `references`، `rename`، `formatting`، `foldingRange`، `documentLink`، `semanticTokens/full`، `codeAction`. کدهای خطای استاندارد در `LSP_ERROR_CODES` (`ParseError`، `InvalidRequest`، `MethodNotFound`، `InvalidParams`، `InternalError`).

### stdio

| نماد | امضا | توضیح |
|---|---|---|
| `attachStdioTransport` | `(server, { stdin, stdout, onProtocolError? }) => LspStdioTransport` | اتصال سرور به جریان‌های stdio با framing JSON-RPC؛ پاسخ‌ها نوشته و نوتیفیکیشن‌ها بی‌صدا رد می‌شوند. همهٔ خطاها (JSON نامعتبر، writer خطادار، سرور disposeشده) مهار می‌شوند |
| `encodeLspMessage` / `decodeLspMessages` / `createLspMessageBuffer` | — | framing پیام‌های LSP (`Content-Length`) برای تست/ادیتورهای سفارشی |

## API — توابع تحلیلی

| نماد | امضا | توضیح |
|---|---|---|
| `computeDiagnostics` | `(text: string, options?: { strict?, stateTypes?, uri? }) => LspDiagnostic[]` | تشخیص‌های سند (شکل positional `(text, uri, options)` منسوخ) |
| `completeAt` | `(text: string, offset: number) => LspCompletionItem[]` | تکمیل در offset داده‌شده |
| `completeDirectives` | `(prefix: string) => LspCompletionItem[]` | تکمیل نام دایرکتیوها |
| `completeSignals` | (در `completion.ts`) | تکمیل نام signalها |
| `hoverAt` | `(text: string, offset: number) => LspHover \| null` | hover روی نام دایرکتیو با توضیح/سینتکس |
| `documentSymbols` | `(text: string) => LspDocumentSymbol[]` | درخت نمادهای سند |
| `foldingRanges` | `(text: string) => LspFoldingRange[]` | محدوده‌های تاشو |
| `documentLinks` | `(text: string) => LspDocumentLink[]` | لینک‌های سند از `zen-link` با مقصد ثابت |
| `semanticTokensFor` | `(text: string) => LspSemanticTokens` | توکن‌های معنایی رمزنگاری‌شده |
| `decodeSemanticTokens` | — | رمزگشایی توکن‌ها (`LSP_SEMANTIC_TOKENS_LEGEND`) |
| `codeActionsFor` | `(text, { uri, diagnostics }) => LspCodeAction[]` | actionهای اصلاحی (مثل rename شناسه‌های منسوخ)؛ شکل positional منسوخ است |
| `findSignalDefinition` / `findSignalReferences` / `findSignalReferencesInDocuments` | — | جست‌وجوی تعریف/ارجاعات signal |
| `renameSignal` | — | rename signal (`ZenithRenameOutcome`) |
| `signalNameAt` / `signalReferenceAtPosition` | — | تشخیص نام/ارجاع signal در موقعیت |
| `analyzeZenithDocument` | `(text: string) => ZenithDocumentAnalysis` | تحلیل حافظه‌ای (directives و signals) |
| `scanSignalOccurrences` / `scanZenithAttributes` | — | اسکن خام signalها/attributeها |
| `createDocumentStore` | `() => ZenithDocumentStore` | store اسناد باز (`open`/`get`/`change`/`close`) |
| `lspOffsetAt` / `lspPositionAt` | — | تبدیل offset ↔ موقعیت LSP (line/character) |
| `KNOWN_DIRECTIVES` / `isKnownDirective` / `describeDirective` / `listKnownDirectives` | — | واژگان دایرکتیوها (`info`: `name`, `kind`, `description`, `syntax?`) |
| `directiveBaseName` / `directiveKindOf` / `closestDirectiveName` | — | کمکی‌های نام دایرکتیو |
| `DEPRECATED_IDENTIFIER_RENAMES` | — | نگاشت شناسه‌های منسوخ به نام جدید (مبنای code actionها) |
| `createZenithServerCore` / `createServerLifecycle` | — | هستهٔ حافظه‌ای قدیمی (سازگاری) |
| `LSP_COMPLETION_ITEM_KIND` / `LSP_DIAGNOSTIC_SEVERITY` / `LSP_DIAGNOSTIC_TAG` / `LSP_SYMBOL_KIND` | — | ثابت‌های عددی LSP |

## فرمت‌کننده (`formatDocument`)

```ts
formatDocument(text: string, options?: ZenithFormatOptions): LspTextEdit[]
```

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `trimTrailingWhitespace` | `boolean` | `true` | حذف فاصله/تب انتهای خطوط |
| `insertFinalNewline` | `boolean` | `true` | افزودن newline پایانی |

`FORMAT_DEFAULTS = { trimTrailingWhitespace: true, insertFinalNewline: true }` (فریز شده). برای متن پاک، آرایهٔ خالی برمی‌گرداند.

## کدها و خطاها

| کد | معنا |
|---|---|
| `ZEN-501` | خطای تشخیص/پارس سند در سرور |
| `ZEN-502` | یافتهٔ expression در حالت `stateTypes` (نوع ناسازگار/شناسهٔ ناشناخته) |
| `ZEN-DEPR-001/005/042/043/044` | تشخیص/action برای شناسه‌های منسوخ |
| `ZEN-2510` | خطای پروتکل/transport LSP |

## مستندات مرتبط

- [`@zenith/compiler`](../compiler/README.md) — موتور مشترک `stateTypes` و `ZEN-502`
- [`@zenith/directives`](../directives/README.md) — واژگان دایرکتیوها (`KNOWN_DIRECTIVES`)
- [`@zenith/unplugin-zenith`](../unplugin-zenith/README.md) — compile در ابزارهای build
- `tools/vscode-extension/` — مشتری این سرور
- [README ریشه](../../README.md)

## مجوز

MIT
