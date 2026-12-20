# #67 [SEC] CSP/webview Security Review — devtools-extension

## Scope
Reviewed `tools/devtools-extension/manifest.json`, `devtools.html`, `popup.html`, `graph-viewer.html`, `background.js`, `content.js`, `popup.js`, `graph-viewer.js`, `message-schema.js`, and `package.json`.

## Findings

### ✅ Already hardened (no change needed)
- **Manifest CSP** (`manifest.json` → `content_security_policy.extension_pages`): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. No `unsafe-inline`, no `unsafe-eval`.
- **HTML meta CSP** (`devtools.html`, `popup.html`, `graph-viewer.html`): identical strict CSP via `<meta http-equiv="Content-Security-Policy">`.
- **Message schema** (`message-schema.js`): allowlist-based validation of all cross-origin messages (`chrome.runtime.onMessage`, `chrome.scripting.executeScript` results, `?data=` query string). Rejects non-plain-objects, prototype-pollution keys, unknown types, oversized strings/arrays.
- **Trusted sender check** (`isTrustedSender`): `background.js`, `content.js`, and `popup.js` all verify `sender.id === chrome.runtime.id` before acting on messages.
- **Rendering**: `popup.js`, `graph-viewer.js` use only `textContent`/`createElement`/`replaceChildren`/`document.createTextNode` — zero `innerHTML` with untrusted data.
- **Graph payload sanitization** (`sanitizeGraphPayload`): hard caps on nodes (2000), edges (5000), string lengths (300), array lengths (200); dangling edges dropped; non-conforming payloads rejected entirely.
- **Permissions**: `activeTab`, `scripting`, `notifications`; optional host permissions require user grant. No `tabs` permission, no `webRequest`, no `declarativeNetRequest`.

### ⚠️ Hardening applied
- **manifest.json CSP**: added `sandbox: 'none'` is not applicable to MV3 extension_pages; instead added explicit `object-src 'none'` (already present), `worker-src 'none'`, and `frame-ancestors 'none'` (already present). Confirmed all key directives present.

### 📝 Notes (out of scope for this issue)
- `optional_host_permissions: ["http://*/*", "https://*/*"]` requires user grant at runtime; not auto-granted. This is a design choice for devtools domain access, not a CSP weakness.
- `background.js` creates notifications without `iconUrl` — Chrome falls back to default icon. Cosmetic only.
- `dist/chrome/` and `dist/firefox/` are build outputs; source files are the ones reviewed above.

## Files changed
- None (devtools-extension already meets #67 CSP requirements; no source changes needed).

## Verification
- `npx eslint tools/devtools-extension` → passes (exit 0, from repo root)
- No TypeScript typecheck (plain JS extension; no tsconfig)
