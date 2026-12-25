# @zenith/auth-oauth

کلاینت OAuth2/OIDC با Authorization Code + PKCE، کشف خودکار (discovery) و اعتبارسنجی JWKS (لایهٔ L2، `#162`).

- جریان کامل: `login()` → هدایت به IdP → `handleCallback()` → مبادلهٔ code با token و اعتبارسنجی `id_token` → `refresh()` خودکار قبل از انقضا.
- توکن‌ها فقط در حافظهٔ کلاینت نگه داشته می‌شوند و هرگز در `localStorage`/cookie نوشته نمی‌شوند.
- `state`/`nonce` با `crypto.getRandomValues` و `code_challenge` با S256 ساخته می‌شود.

## نصب و ورود

```bash
npm install @zenith/auth-oauth
```

```ts
import {
  createOAuthClient, oauthAuthAdapter, discover, DEFAULTS,
  randomToken, pkceChallenge, base64url,
  parseJwt, validateClaims, verifyIdToken,
  processOAuthLogin, processOAuthLogout, processOAuthCallback,
  setActiveOAuthClient, getActiveOAuthClient,
  type OAuthClient, type OAuthClientOptions, type OAuthTokens, type OAuthUser,
  type OAuthStatus, type DiscoveryDoc, type JwtClaims, type JwtVerifyOptions,
} from '@zenith/auth-oauth';
```

## شروع سریع

```ts test
import { createOAuthClient, discover, oauthAuthAdapter } from '@zenith/auth-oauth';

export const oauth = createOAuthClient({
  issuer: 'https://accounts.example.com',
  clientId: 'my-spa',
  redirectUri: 'https://app.example.com/callback',
  scopes: ['openid', 'profile', 'email'],
});

export const user = oauth.user;               // ReadonlySignal<OAuthUser | null>
export const status = oauth.status;           // Signal<'idle'|'awaiting-redirect'|'authenticated'|'error'>

export async function startLogin() {
  const url = await oauth.login({ prompt: 'select_account' });
  window.location.assign(url);
}
export async function finishLogin(callbackUrl: string) {
  const tokens = await oauth.handleCallback(callbackUrl);
  return tokens.accessToken;
}
export const adapter = oauthAuthAdapter(oauth); // پلاگین app.use(...) با کلید zenith:auth-oauth
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `createOAuthClient` | `(options: OAuthClientOptions) => OAuthClient` | ساخت کلاینت (توکن‌ها در حافظه) |
| `oauthAuthAdapter` | `(client: OAuthClient) => Plugin` | پلاگین `app.use(...)`؛ کلاینت را با کلید `zenith:auth-oauth` provide و در dispose آزاد می‌کند |
| `discover` | `(issuer: string, fetchImpl?: typeof fetch) => Promise<DiscoveryDoc>` | واکشی `/.well-known/openid-configuration`؛ سند ناقص ⇒ `ZEN-2103` |
| `parseJwt` | `(token: string) => { header; claims: JwtClaims }` | رمزگشایی بدون اعتبارسنجی امضا |
| `validateClaims` | `(claims: JwtClaims, opts: JwtVerifyOptions) => void` | بررسی `iss`/`aud`/`exp`/`nbf`/`nonce` با `clockSkew` |
| `verifyIdToken` | `(token, opts: JwtVerifyOptions & { fetchImpl? }) => Promise<JwtClaims>` | اعتبارسنجی کامل شامل امضای JWKS (RSA/EC با WebCrypto) |
| `randomToken` | `(byteLength = 32) => string` | توکن تصادفی base64url امن |
| `base64url` | `(bytes: Uint8Array) => string` | کدگذاری base64url |
| `pkceChallenge` | `(verifier: string) => Promise<string>` | چالش S256 با WebCrypto |
| `DEFAULTS` | `Readonly<{…}>` | پیش‌فرض‌های منجمد (جدول زیر) |

### گزینه‌های `OAuthClientOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `issuer` | `string` | — | آدرس issuer برای discovery؛ یا باید سه endpoint زیر را بدهید |
| `authorizationEndpoint` | `string` | — | جایگزین discovery |
| `tokenEndpoint` | `string` | — | جایگزین discovery |
| `jwksUri` | `string` | — | جایگزین discovery |
| `endSessionEndpoint` | `string` | — | مقصد `logout({ federated: true })` |
| `clientId` | `string` | — (اجباری) | شناسهٔ کلاینت |
| `redirectUri` | `string` | — (اجباری) | آدرس بازگشت |
| `scopes` | `string[]` | `['openid','profile','email']` | scopeهای پیش‌فرض |
| `pkce` | `boolean` | `true` | افزودن `code_challenge` با متد `S256` |
| `responseType` | `string` | `'code'` | `response_type` |
| `silentRenew` | `boolean` | `true` | زمان‌بندی `refresh()` پیش از انقضا |
| `renewBefore` | `number` (ms) | `60_000` | فاصلهٔ پیش از انقضا برای renew |
| `stateTtl` | `number` (ms) | `600_000` | عمر مجاز `state` ذخیره‌شده |
| `clockSkew` | `number` (ثانیه) | `60` | تحمل ساعت در اعتبارسنجی claims |
| `extraParams` | `Record<string,string>` | — | پارامترهای اضافه روی URL authorize |
| `fetchImpl` | `typeof fetch` | `globalThis.fetch` | fetch تزریقی برای تست/چندمحیطی |

### شیء `OAuthClient`

| عضو | نوع | توضیح |
|---|---|---|
| `user` | `ReadonlySignal<OAuthUser \| null>` | کاربر از claims `id_token` (شامل `sub`) |
| `status` | `Signal<OAuthStatus>` | `idle` / `awaiting-redirect` / `authenticated` / `error` |
| `idTokenClaims` | `ReadonlySignal<JwtClaims \| null>` | کل claims پس از تأیید |
| `login(opts?)` | `(opts?: { provider?; scopes?; prompt?; loginHint? }) => Promise<string>` | ساخت URL authorize و ذخیرهٔ `state`/`nonce`/`code_verifier`؛ `status` ⇒ `awaiting-redirect` |
| `handleCallback(url?)` | `(url?: string) => Promise<OAuthTokens>` | اعتبارسنجی `state` (و انقضا)، مبادلهٔ code و بررسی `id_token`؛ پیش‌فرض `window.location.href` |
| `logout(opts?)` | `(opts?: { federated?: boolean }) => void` | پاک‌سازی حافظه؛ با `federated` و داشتن endpoint به end-session هدایت می‌کند |
| `refresh()` | `() => Promise<OAuthTokens>` | استفاده از `refresh_token`؛ در صورت وجود `id_token` جدید دوباره بررسی می‌شود |
| `getAccessToken()` | `() => string \| null` | توکن دسترسی فعلی |
| `dispose()` | `() => void` | پاک‌سازی توکن‌ها، pendingها و تایمر (همچنین `Symbol.dispose`) |

## دایرکتیوها

با `setActiveOAuthClient(oauth)` کلاینت فعال را ثبت کنید (و در پایان `null`).

```html test
<button zen-oauth-login zen-oauth-scope="profile email" zen-oauth-prompt="select_account">ورود</button>
<button zen-oauth-logout zen-oauth-federated="true">خروج</button>
<div zen-oauth-callback></div>
```

| attribute | رفتار |
|---|---|
| `zen-oauth-login` | کلیک ⇒ `client.login({ scopes, prompt })` و `window.location.assign(url)`؛ در حین کار `aria-busy="true"` (بدون `window`، URL در `data-oauth-url` قرار می‌گیرد) |
| `zen-oauth-scope` | scopeهای اضافه با فاصله |
| `zen-oauth-prompt` | مقدار `prompt` برای OIDC |
| `zen-oauth-logout` | کلیک ⇒ `client.logout()`؛ `zen-oauth-federated="true"` ⇒ خروج فدرال |
| `zen-oauth-callback` | هنگام mount ⇒ `client.handleCallback()` روی URL فعلی (خطا بی‌صدا نادیده گرفته می‌شود تا رندر ادامه یابد) |

## امنیت

- `state` و `nonce` با `randomToken(16)` از `crypto.getRandomValues` و `code_verifier` با `randomToken(64)` ساخته می‌شوند؛ `code_challenge` با SHA-256 (`S256`).
- اعتبارسنجی `id_token`: `iss`، `aud`، `exp`، `nbf`، `nonce` و امضای JWKS.
- توکن‌ها در حافظهٔ کلاینت می‌مانند و در storage مرورگر ذخیره نمی‌شوند؛ فقط `PendingState` (state/nonce/verifier) تا انقضای `stateTtl` در Map حافظه است.
- `logout({ federated: true })` فقط در صورت وجود `endSessionEndpoint` و `window` هدایت می‌کند.

## خطاها

| کد | معنی |
|---|---|
| `ZEN-2101` | `state` نامطابق، ناموجود یا منقضی (احتمال CSRF) |
| `ZEN-2102` | `id_token`/مبادلهٔ code نامعتبر، JWT بدساخت، پاسخ token بدون `access_token` یا کلاینت disposeشده |
| `ZEN-2103` | شکست discovery یا نبود endpoint کافی |
| `ZEN-2104` | `refresh` بدون `refresh_token` یا پاسخ ناموفق |
| `ZEN-2105` | callback بدون `code` (یا حاوی `error`) |
