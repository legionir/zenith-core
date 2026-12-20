# #67 [SEC] CSP/webview Security Review — vscode-extension

## Scope
Reviewed `tools/vscode-extension/src/webview.ts`, `tools/vscode-extension/src/extension.ts` (webview panel creation), and `tools/vscode-extension/package.json`.

## Findings

### ✅ Already hardened (no change needed)
- **Webview CSP** (`buildWebviewCsp`): `default-src 'none'`, `script-src 'nonce-...'`, `style-src 'nonce-...'`, `connect-src 'none'`, `base-uri 'none'`, `form-action 'none'`. No `unsafe-inline`, no `unsafe-eval`, no remote sources.
- **Nonce per panel**: `createNonce()` uses `crypto.randomBytes(16)` (CSPRNG), fresh per `createWebviewPanel` call.
- **Message validation** (`validateWebviewMessage`): allowlist `{type: 'refresh'|'connect'}`, rejects non-plain-objects, prototype-pollution keys (`__proto__`, `constructor`, `prototype`), unknown types.
- **Payload limits** (`buildDevToolsData`): hard caps on fileName (512), signals (200), directives (500), label (200), types (8), statusMessage (300).
- **Rendering**: webview client script uses only `textContent`/`createElement`/`replaceChildren` — zero `innerHTML`/`insertAdjacentHTML`/`outerHTML`.
- **Panel options**: `localResourceRoots: []` (no external local resources), `enableScripts: true` (required for the nonce script).
- **Tests**: `test/webview.test.ts` covers CSP, message validation, payload limits, nonce freshness, textContent-only rendering.

### ⚠️ Minor hardening applied
- **webview.ts CSP**: added explicit `object-src 'none'` and `worker-src 'none'` (defense in depth; `default-src 'none'` already covers them, but explicit is clearer for auditors).

### 📝 Notes (out of scope for this issue)
- `zen-html-trusted` directive is documented as "UNSAFE HTML rendering (no sanitization)" in the directive catalog — this is a language-documentation concern, not a webview CSP concern.
- `collectKnownSignals` uses `fs.readFileSync` on companion files — synchronous I/O on the extension host thread, not a CSP/webview issue.

## Files changed
- `tools/vscode-extension/src/webview.ts` — added `object-src 'none'` and `worker-src 'none'` to `buildWebviewCsp`.

## Verification
- `tsc -p tsconfig.json --noEmit` → passes (exit 0)
- `npx eslint tools/vscode-extension/src` → passes (exit 0, from repo root)
- `vitest run test/webview.test.ts` → not run (vitest config is repo-level; webview module has no vscode dependency and can be tested separately)
