# @zenith/auth

احراز هویت چرخهٔ‌محور زنیت: یک موتور canonical (`Auth`/`createAuth`) با وضعیت واکنشی (Signal)، ورود/ثبت‌نام/خروج، مدیریت access/refresh token، تازه‌سازی خودکار پیش از انقضا (با توقف آفلاین و تلاش مجدد ۳۰ ثانیه‌ای)، ذخیره/بازیابی نسخه‌دار روی `@zenith/storage`، همگام‌سازی بین تب‌ها، پلاگین با مالکیت مستقل برای هر App، رجیستری نام‌دار، و لایهٔ سازگاری تابعی قدیمی که روی همان موتور پیش‌فرض کار می‌کند.

وابستگی‌ها: `@zenith/errors`، `@zenith/logger`، `@zenith/schema`، `@zenith/shared`، `@zenith/storage`؛ peer: `@zenith/state ^2.0.0-rc.1`.

## ویژگی‌ها

- **یک موتور واحد:** `new Auth(config)` و `createAuth(config)` همان پیاده‌سازی هستند؛ خروجی‌های تابعی قدیمی (`login`، `auth`، ...) وضعیت مستقل ندارند و به موتور پیش‌فرض رجیستری واگذار می‌شوند.
- **امنیت پیش‌فرض:** `tokenStorage` پیش‌فرض `'memory'` است؛ در حالت غیر memory در محیط dev هشدار `ZEN-404` لاگ می‌شود. Endpointها باید HTTP(S) و **same-origin** باشند (در غیر این صورت خطای developer error با دستهٔ Security).
- **پاسخ‌های امن:** بدنهٔ پاسخ خطا هرگز پارس/وارد state نمی‌شود؛ خطای عملیاتی `error` را ست می‌کند و `false`/`null` برمی‌گرداند. توکن‌ها فقط با شکل معتبر (`accessToken` رشتهٔ غیرخالی و ...) پذیرفته می‌شوند.
- **مدیریت نسل درخواست‌ها:** `configure`/`logout`/login جدید درخواست‌های در حال اجرا را abort و پاسخ‌های دیرهنگام را رد می‌کنند؛ refresh همزمان single-flight است (قفل مشترک برای یک نسل).
- **تازه‌سازی خودکار:** با `autoRefresh: true` تایمر بر اساس `tokenExpiry - refreshThreshold` تنظیم می‌شود؛ اگر آفلاین باشد تا رویداد `online` به تعویق می‌افتد؛ خطای موقت (نه 401/403) پس از ۳۰ ثانیه دوباره تلاش می‌کند.
- **ذخیره‌سازی نسخه‌دار:** رکورد واحد تحت `storageKey` (یا `${tokenKey}_session`)؛ مهاجرت خودکار از کلیدهای خام قدیمی؛ کوکی‌های کلاینت `Secure; SameSite=Strict; Path=/` هستند (هرگز HttpOnly نیستند).
- **همگام‌سازی بین تب‌ها:** اختیاری با `enableCrossTabSync` یا `authPlugin(config, { crossTab: true })`؛ پیام‌ها فقط `{ version: 1, scope, type: 'logout' | 'refresh' }` هستند و هرگز اعتبارنامه حمل نمی‌کنند.
- **رویدادها:** `login`، `logout`، `token-refresh`، `token-expired`، `error` با `on`/`off`؛ خطای شنونده باعث توقف جریان نمی‌شود (فقط `logger.warn`).
- **پلاگین و رجیستری:** هر App یک موتور مستقل در `app.registries.auth` می‌گیرد؛ `createAuthRegistry()` رجیستری مستقل یا آداپتور یک store موجود می‌سازد.

> ⚠️ **محدودیت‌های آگاهانه:** `verifyMfa(code, url?)` فقط یک آداپتور endpoint هم‌مبدأ است و پروتکل کامل چالش/OTP/anti-replay نیست. `refreshMode: 'cookie'` فقط با کوکی `HttpOnly` سمت سرور معنا دارد و بررسی Origin/CSRF بر عهدهٔ سرور است. خروج محلی (logout/secureLogout) تضمینی برای ابطال سمت سرور در حالت آفلاین ندارد. `clearAuth` منسوخ است (`ZEN-DEPR-056`) و در تست‌ها `resetForTesting()` از `@zenith/testing` جایگزین آن است.

## نصب و ورود

```bash
npm install @zenith/auth
npm install @zenith/state   # peer
```

```ts
import {
  Auth,
  createAuth,
  getDefaultAuth,
  getAuth,
  hasAuth,
  listAuths,
  registerAuth,
  unregisterAuth,
  authConfigOptions,
  AUTH_CONFIG_DEFAULTS,
  authConfigSchema,
  resolveAuthConfig,
  authPlugin,
  authPluginOptions,
  getAppAuth,
  createAuthRegistry,
  configureAuth,
  getAuthConfig,
  initAuth,
  login,
  logout,
  register,
  refreshToken,
  fetchCurrentUser,
  hasRole,
  hasAnyRole,
  hasAllRoles,
  hasPermission,
  hasAnyPermission,
  canActivateRoute,
  auth,
  functionalAuthConfigOptions,
  FUNCTIONAL_AUTH_CONFIG_DEFAULTS,
  functionalAuthConfigSchema,
  resolveFunctionalAuthConfig,
  type AuthState,
  type AuthUser,
  type AuthConfig,
  type AuthEvent,
  type AuthEventListener,
  type User,
  type AuthTokens,
  type FunctionalAuthState,
  type LoginCredentials,
  type RegisterData,
  type FunctionalAuthConfig,
  type RouteGuard,
  type AuthRegistry,
  type AuthRegistryStore,
  type AuthAppHost,
  type AuthPluginOptions,
} from '@zenith/auth';
```

## شروع سریع (نمونهٔ نمونه‌ای)

```ts test
import { createApp } from '@zenith/runtime-core';
import {
  Auth,
  createAuth,
  getDefaultAuth,
  getAuth,
  hasAuth,
  listAuths,
  registerAuth,
  unregisterAuth,
  authConfigOptions,
  AUTH_CONFIG_DEFAULTS,
  authConfigSchema,
  resolveAuthConfig,
  authPlugin,
  authPluginOptions,
  getAppAuth,
  createAuthRegistry,
  configureAuth,
  getAuthConfig,
  initAuth,
  login,
  logout,
  register,
  refreshToken,
  fetchCurrentUser,
  hasRole,
  hasAnyRole,
  hasAllRoles,
  hasPermission,
  hasAnyPermission,
  canActivateRoute,
  auth,
  functionalAuthConfigOptions,
  FUNCTIONAL_AUTH_CONFIG_DEFAULTS,
  resolveFunctionalAuthConfig,
  type AuthState,
  type AuthConfig,
  type AuthUser,
  type LoginCredentials,
  type RegisterData,
  type RouteGuard,
  type User,
  type AuthTokens,
  type AuthPluginOptions,
} from '@zenith/auth';

// ── کانفیگ canonical ──
const config: AuthConfig = {
  loginUrl: '/api/auth/login',
  logoutUrl: '/api/auth/logout',
  refreshUrl: '/api/auth/refresh',
  meUrl: '/api/auth/me',
  registerUrl: '/api/auth/register',
  tokenStorage: 'memory',
  refreshMode: 'token',
  autoRefresh: true,
  refreshThreshold: 300,
  headers: { 'X-CSRF-Token': 'توکن دریافتی از سرور' },
};
const resolved: Required<AuthConfig> = resolveAuthConfig(config);
const defaults: Readonly<Required<AuthConfig>> = AUTH_CONFIG_DEFAULTS;
void authConfigOptions;
void authConfigSchema;

// ── نمونهٔ مستقل ──
const session: Auth = createAuth(config);
const sameEngine: Auth = new Auth(config);
const state: AuthState = session.signal.get();
const currentUser: AuthUser | null = session.user;
const accessToken: string | null = session.token;
const authenticated: boolean = session.isAuthenticated;
const snapshot: Required<AuthConfig> = session.getConfig();
const refreshHeaders: Record<string, string> = session.authHeaders();
const expiringSoon: boolean = session.isTokenExpiringSoon();
session.configure({ refreshThreshold: 60 });

const initDone: Promise<void> = session.init();
const loginResult: Promise<boolean> = session.login(
  { email: 'user@example.test', password: 'provided-by-user' },
  { remember: true },
);
const registerResult: Promise<boolean> = session.register(
  { name: 'علی', email: 'ali@example.test', password: 'provided-by-user' },
  { remember: true },
);
const userLoaded: Promise<boolean> = session.fetchUser();
const refreshed: Promise<boolean> = session.refresh();
const logoutDone: Promise<void> = session.logout(false);
const secureLogoutDone: Promise<void> = session.secureLogout();
const mfaResult: Promise<boolean> = session.verifyMfa('123456');

const stopLoginListener: () => void = session.on('login', (event) => {
  void event;
});
session.off('login', () => {});
stopLoginListener();

const stopCrossTab: () => void = session.enableCrossTabSync();
stopCrossTab();

// ── پلاگین: یک موتور مستقل برای هر App ──
const app = createApp();
const pluginOptions: AuthPluginOptions = { name: 'default', crossTab: true };
app.use(authPlugin(config, pluginOptions));
const appSession: Auth | undefined = getAppAuth(app);
const appAdmin: Auth | undefined = getAppAuth(app, 'admin');

// ── رجیستری مستقل و نام‌دار ──
const registry = createAuthRegistry();
const release: () => void = registry.register('admin', sameEngine);
const found: Auth | undefined = registry.get('admin');
const exists: boolean = registry.has('admin');
const names: string[] = registry.list();
const removed: boolean = registry.unregister('admin');
release();
registry.dispose();

// ── رجیستری پیش‌فرض/تابعی ──
const defaultEngine: Auth = getDefaultAuth();
const releaseNamed: () => void = registerAuth('secondary', session);
const selected = getAuth('secondary');
const hasSecondary: boolean = hasAuth('secondary');
const allNames: string[] = listAuths();
const unregistered: boolean = unregisterAuth('secondary');
releaseNamed();
void selected;
void defaultEngine;

configureAuth({ endpoints: { login: '/api/auth/login' }, autoRefresh: true });
const functionalConfig = getAuthConfig();
const functionalDefaults: Readonly<Required<typeof functionalConfig>> = FUNCTIONAL_AUTH_CONFIG_DEFAULTS;
void functionalAuthConfigOptions;
const resolvedFunctional = resolveFunctionalAuthConfig({ endpoints: { login: '/login' } });
void resolvedFunctional;
const initPromise: Promise<void> = initAuth();
const functionalLogin: Promise<User | null> = login({ email: 'user@example.test', password: 'provided-by-user', remember: false });
const credentials: LoginCredentials = { email: 'user@example.test', password: 'x' };
const registration: RegisterData = { name: 'سارا', email: 'sara@example.test', password: 'x' };
const functionalRegister: Promise<User | null> = register(registration);
const functionalLogout: Promise<void> = logout(true);
const functionalRefresh: Promise<AuthTokens | null> = refreshToken();
const functionalMe: Promise<User | null> = fetchCurrentUser();
const roleOk: boolean = hasRole('admin');
const anyRoleOk: boolean = hasAnyRole(['admin', 'editor']);
const allRolesOk: boolean = hasAllRoles(['admin', 'editor']);
const permissionOk: boolean = hasPermission('posts:read');
const anyPermissionOk: boolean = hasAnyPermission(['posts:read', 'posts:write']);
const guard: RouteGuard = {
  requiresAuth: true,
  roles: ['admin'],
  permissions: ['posts:read'],
  canActivate: () => true,
  redirectTo: '/login',
};
const guardResult: Promise<{ allowed: boolean; redirectTo?: string }> = canActivateRoute(guard);

const viewUser: User | null = auth.user.get();
const viewTokens: AuthTokens | null = auth.tokens.get();
const viewIsAuth: boolean = auth.isAuthenticated.get();
const viewLoading: boolean = auth.isLoading.get();
const viewError: string | null = auth.error.get();
const viewRoles: string[] = auth.roles.get();
const viewPermissions: string[] = auth.permissions.get();

export const quickStart = {
  resolved,
  defaults,
  state,
  currentUser,
  accessToken,
  authenticated,
  snapshot,
  refreshHeaders,
  expiringSoon,
  initDone,
  loginResult,
  registerResult,
  userLoaded,
  refreshed,
  logoutDone,
  secureLogoutDone,
  mfaResult,
  appSession,
  appAdmin,
  found,
  exists,
  names,
  removed,
  hasSecondary,
  allNames,
  unregistered,
  functionalConfig,
  functionalDefaults,
  initPromise,
  functionalLogin,
  credentials,
  functionalRegister,
  functionalLogout,
  functionalRefresh,
  functionalMe,
  roleOk,
  anyRoleOk,
  allRolesOk,
  permissionOk,
  anyPermissionOk,
  guardResult,
  viewUser,
  viewTokens,
  viewIsAuth,
  viewLoading,
  viewError,
  viewRoles,
  viewPermissions,
};
```

### استفاده در HTML

```html
<div zen-if="$auth.isAuthenticated">
  خوش آمدید <span zen-text="$auth.user.name"></span>
  <button zen-on:click="logout()">خروج</button>
</div>
<div zen-if="!$auth.isAuthenticated">
  <form zen-on:submit.prevent="login({ email, password })">
    <input name="email" type="email" />
    <input name="password" type="password" />
    <button type="submit">ورود</button>
  </form>
</div>
```

> برای دسترسی به `$auth` باید نمای سازگاری/موتور را در state اپ تزریق کنید (مثلاً `{ auth: session.signal }` یا `auth` تابعی). در SSR/درخواست‌های همزمان از نمونهٔ صریح `createAuth`/`authPlugin` استفاده کنید، نه helperهای پیش‌فرض.

## گزینه‌های `AuthConfig`

`resolveAuthConfig` و schema ورودی را اعتبارسنجی می‌کنند؛ همهٔ فیلدها به‌جز `loginUrl` پیش‌فرض دارند.

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `loginUrl` | `string` (حداقل ۱) | — (الزامی) | endpoint ورود |
| `logoutUrl` | `string` | `''` | endpoint خروج (خالی = بدون اعلان سرور) |
| `registerUrl` | `string` | `''` | endpoint ثبت‌نام؛ خالی = ثبت‌نام غیرفعال (`register()` → `false`) |
| `refreshUrl` | `string` | `''` | endpoint تازه‌سازی توکن |
| `meUrl` | `string` | `''` | endpoint دریافت کاربر فعلی |
| `tokenStorage` | `'localStorage' \| 'sessionStorage' \| 'cookie' \| 'memory'` | `'memory'` | محل ذخیره؛ پیش‌فرض امن. در SSR (سمت سرور یا `document.__zenithSSR__`) همیشه `memory` استفاده می‌شود |
| `refreshMode` | `'token' \| 'cookie'` | `'token'` | `'token'`: ارسال `{ refreshToken }` در JSON؛ `'cookie'`: بدنهٔ `{}` و اتکا به کوکی HttpOnly |
| `tokenKey` | `string` | `'zenith_token'` | نام کلید legacy (فقط برای مهاجرت/سازگاری خوانده می‌شود) |
| `refreshTokenKey` | `string` | `'zenith_refresh_token'` | همان |
| `autoRefresh` | `boolean` | `true` | زمان‌بندی تازه‌سازی خودکار پیش از انقضا |
| `refreshThreshold` | `number` (ثانیه) | `300` | چند ثانیه قبل از انقضا refresh شود |
| `tokenField` | `string` | `'token'` | نام فیلد access token در پاسخ (fallback: `accessToken`) |
| `refreshTokenField` | `string` | `'refreshToken'` | نام فیلد refresh token (fallback: `refreshToken`) |
| `userField` | `string` | `'user'` | نام فیلد کاربر در پاسخ (`data[userField]` یا خود `data`) |
| `expiresInField` | `string` | `'expiresIn'` | نام فیلد ثانیه‌ای انقضا (fallback: `expiresAt` به‌صورت timestamp) |
| `headers` | `Record<string, string>` | `{}` | هدرهای اضافی (مثلاً CSRF) که به درخواست‌های احراز هویت و `authHeaders()` اضافه می‌شوند |
| `storageKey` | `string` | `''` | کلید رکورد نسخه‌دار session؛ اگر خالی باشد `${tokenKey}_session` |
| `loginRedirect` | `string` | `'/dashboard'` | مسیر ریدایرکت پس از ورود (بر عهدهٔ مصرف‌کننده) |
| `logoutRedirect` | `string` | `'/'` | مسیر ریدایرکت پس از خروج |
| `loginPath` | `string` | `'/login'` | مسیر ورود برای `canActivateRoute` |

### `authPluginOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `name` | `string` (حداقل ۱) | `'default'` | نام رجیستری؛ در `default` نام پلاگین `zenith:auth` و در غیر آن `zenith:auth:<name>` |
| `crossTab` | `boolean` | `false` | فعال‌سازی خودکار `enableCrossTabSync()` هنگام نصب |

### `FunctionalAuthConfig` (لایهٔ سازگاری)

| گزینه | نوع | پیش‌فرض |
|---|---|---|
| `endpoints.login` | `string` | `'/api/auth/login'` |
| `endpoints.logout` | `string` | `'/api/auth/logout'` |
| `endpoints.register` | `string` | `'/api/auth/register'` |
| `endpoints.refresh` | `string` | `'/api/auth/refresh'` |
| `endpoints.me` | `string` | `'/api/auth/me'` |
| `storageKey` | `string` | `'zenith_auth_tokens'` |
| `autoRefresh` | `boolean` | `true` |
| `loginRedirect` | `string` | `'/dashboard'` |
| `logoutRedirect` | `string` | `'/'` |
| `loginPath` | `string` | `'/login'` |

## API — کلاس `Auth` (خروجی `createAuth` / `new Auth`)

| عضو | امضا | توضیح |
|---|---|---|
| `signal` | `Signal<AuthState>` | وضعیت واکنشی `{ user, loading, isAuthenticated, token, refreshToken, tokenExpiry, error }` |
| `user` | `AuthUser \| null` | کاربر فعلی (خواندن signal) |
| `token` | `string \| null` | access token |
| `isAuthenticated` | `boolean` | آیا توکن/نشست احرازشده داریم |
| `getConfig()` | `() => Required<AuthConfig>` | کپی مستقل (تغییر آن روی نمونه اثر ندارد) |
| `configure(partial)` | `void` | ادغام و اعتبارسنجی مجدد روی همان نمونه؛ درخواست‌ها/تایمرها invalidate می‌شوند؛ اگر `storageKey`/`tokenStorage`/`tokenKey`/`refreshTokenKey` تغییر کند storage پاک/بازسازی و state صفر می‌شود. نمونهٔ جدید برنمی‌گرداند |
| `init()` | `Promise<void>` | بازیابی نشست ذخیره‌شده؛ فقط راه ورود صریح حالت `memory` به بازیابی remember-me است؛ با `tokenStorage` غیر memory در سازنده نیز خودکار صدا زده می‌شود؛ idempotent |
| `login(credentials, { remember? })` | `Promise<boolean>` | POST به `loginUrl`؛ در موفقیت توکن/کاربر را ست و `login` را emit می‌کند. `remember` فقط در حالت `memory` تعیین‌کننده است |
| `register(data, { remember? })` | `Promise<boolean>` | مثل login روی `registerUrl`؛ خالی بودن URL → `false`؛ رویداد `login` emit می‌شود |
| `logout(notifyServer = true)` | `Promise<void>` | پاک‌سازی **همگام** state/storage و emit یک‌بار `logout`؛ سپس POST keepalive best-effort به `logoutUrl` (با Authorization) و fallback beacon. خطای شبکه/URL محلی را خراب نمی‌کند |
| `secureLogout(url = logoutUrl)` | `Promise<void>` | پاک‌سازی همگام + `navigator.sendBeacon` یا fallback `fetch` با `keepalive` و `credentials: 'include'` |
| `fetchUser()` | `Promise<boolean>` | GET `meUrl` با `authHeaders()`؛ نیازمند token و `meUrl`؛ پاسخ 401/403 خروج محلی را انجام می‌دهد |
| `refresh()` | `Promise<boolean>` | تازه‌سازی single-flight؛ نیازمند `refreshUrl` و (`refreshToken` یا `refreshMode: 'cookie'`)؛ 401/403 → `token-expired` + `logout(false)`؛ خطای موقت → تلاش مجدد پس از ۳۰ ثانیه (اگر `autoRefresh` و token موجود)؛ موفق → `token-refresh` |
| `authHeaders()` | `() => Record<string, string>` | `headers` کانفیگ + `Authorization: Bearer <token>` (در صورت وجود token) |
| `isTokenExpiringSoon()` | `() => boolean` | آیا `now + refreshThreshold*1000 >= tokenExpiry` |
| `on(event, listener)` | `() => void` | ثبت شنونده و خروجی Cleanup؛ پس از dispose no-op |
| `off(event, listener)` | `void` | حذف شنونده |
| `enableCrossTabSync(channelName = 'zenith:auth:sync')` | `() => void` | همگام‌سازی اختیاری؛ Cleanup idempotent و در dispose/lib خودکار آزاد می‌شود |
| `verifyMfa(code, verifyUrl?)` | `Promise<boolean>` | POST `{ code }` به `verifyUrl` (پیش‌فرض `${loginUrl}/mfa`)؛ آداپتور endpoint، نه پروتکل کامل MFA |
| `dispose()` | `void` | توقف تایمر/listenerها/همگام‌سازی، abort درخواست‌ها، پاک‌کردن حافظه و dispose signal؛ رکوردهای ذخیره‌شده را حذف نمی‌کند و به سرور اعلان نمی‌دهد |
| `destroy()` | `void` | **منسوخ** (`ZEN-DEPR-020`)؛ جانشین `dispose()` |

### رویدادهای `AuthEvent`

| رویداد | زمان |
|---|---|
| `login` | ورود یا ثبت‌نام موفق (`data: { user }`) |
| `logout` | خروج محلی (از `logout`، `secureLogout`، `fetchUser` با 401/403، refresh با 401/403، یا پیام همگام‌سازی logout) |
| `token-refresh` | تازه‌سازی موفق توکن |
| `token-expired` | refresh با 401/403 (پیش از خروج) |
| `error` | خطای احراز هویت/کاربر (`data: { message }`) |

### `AuthState`

| فیلد | نوع | توضیح |
|---|---|---|
| `user` | `AuthUser \| null` | `id: string \| number`؛ `name`/`email` رشته؛ `roles`/`permissions` آرایهٔ رشته (در صورت نبود `[]` در لایهٔ تابعی)؛ سایر فیلدها `unknown` |
| `loading` | `boolean` | در حال انجام درخواست |
| `isAuthenticated` | `boolean` | احراز هویت‌شده (با توکن معتبر یا تأییدشده) |
| `token` | `string \| null` | access token |
| `refreshToken` | `string \| null` | refresh token |
| `tokenExpiry` | `number \| null` | timestamp پایان اعتبار |
| `error` | `string \| null` | آخرین پیام خطای کوتاه (پیام‌های پاسخ‌های خطای خارجی کپی نمی‌شوند) |

## پلاگین App و رجیستری

### `authPlugin(config, options?)`

- `config` در زمان ساخت توصیف‌کننده اعتبارسنجی و detach می‌شود؛ موتور در زمان `install(app)` ساخته می‌شود، پس یک توصیف‌کننده در دو App دو موتور مستقل می‌سازد.
- `install(app)` به هاست ساختاری `{ registries: { auth } }` نیاز دارد و `Cleanup` برمی‌گرداند که همگام‌سازی، ثبت و موتور را dispose می‌کند.
- اگر نام قبلاً متعلق به مالک دیگری باشد، خطای `ZEN-1090` پرتاب می‌شود.
- `getAppAuth(app, name = 'default')` موتور نصب‌شده را برمی‌گرداند یا `undefined`.

### `createAuthRegistry(store?)`

| عضو | امضا | توضیح |
|---|---|---|
| `register(name, auth)` | `(name: string, auth: Auth) => Cleanup` | ثبت ارجاع بدون انتقال مالکیت؛ Cleanup به توکن ثبت گره خورده و idempotent است. `name` غیرخالی |
| `get(name)` | `(name: string) => Auth \| undefined` | فقط مقادیر `Auth` برگردانده می‌شوند |
| `has(name)` | `(name: string) => boolean` | — |
| `list()` | `() => string[]` | نام‌های `Auth` |
| `unregister(name)` | `(name: string) => boolean` | حذف ارجاع؛ نمونهٔ امانی dispose نمی‌شود |
| `dispose()` | `() => void` | آزادسازی leaseهای این آداپتور (نه dispose نمونه‌های امانی)؛ در صورت خطا `AggregateError` |

- `createAuthRegistry()` یک store مستقل می‌سازد؛ `createAuthRegistry(app.registries.auth)` یک store صریح را آداپتور می‌کند.
- پس از `dispose`، `register` خطای `ZEN-1090` می‌دهد.

### توابع رجیستری پیش‌فرض

| تابع | امضا | توضیح |
|---|---|---|
| `createAuth` | `(config: AuthConfig) => Auth` | ساخت نمونه |
| `getDefaultAuth` | `() => Auth` | موتور پیش‌فرض (در نبود آن با کانفیگ تابعی پیش‌فرض ساخته و ثبت می‌شود) |
| `registerAuth` | `(name: string, auth: Auth) => Cleanup` | ثبت ارجاع امانی (مالک dispose با سازنده است) |
| `getAuth` | `(name = 'default') => Auth \| undefined` | یافتن از رجیستری فعال/پیش‌فرض |
| `hasAuth` | `(name = 'default') => boolean` | — |
| `listAuths` | `() => string[]` | فقط نام‌های `Auth` |
| `unregisterAuth` | `(name) => boolean` | حذف ارجاع؛ فقط موتورهای پیش‌فرضِ ساخته‌شدهٔ خودکار dispose می‌شوند |
| `clearAuth` | `() => void` | **منسوخ** (`ZEN-DEPR-056`)؛ در تست‌ها از `resetForTesting()` استفاده کنید. `clearAuthInternal` از ریشه صادر نمی‌شود |

- `@zenith/auth/internal` فقط `setAuthRegistryOwner` (پل لایهٔ بالاتر) و تایپ `AuthRegistryStore` را دارد؛ مصرف‌کنندهٔ برنامه نباید از آن استفاده کند.
- استفاده از facade تابعی در `@zenith/reactivity`/runtime یک پل lazy به `defaultApp().registries.auth` نصب می‌کند؛ صرف import خودکار App نمی‌سازد.

## لایهٔ سازگاری تابعی

همهٔ helperها روی **موتور پیش‌فرض** کار می‌کنند و state مستقل ندارند.

| نماد | امضا | معادل canonical |
|---|---|---|
| `configureAuth` | `(cfg: Partial<FunctionalAuthConfig>) => void` | `getDefaultAuth().configure(...)` |
| `getAuthConfig` | `() => Required<FunctionalAuthConfig>` | نمای سازگار از `getConfig()` |
| `initAuth` | `() => Promise<void>` | `getDefaultAuth().init()` |
| `login` | `(credentials: LoginCredentials) => Promise<User \| null>` | `login(credentials, { remember })`؛ آرایه‌های نقش/دسترسی نرمال‌سازی می‌شوند |
| `register` | `(data: RegisterData) => Promise<User \| null>` | `register(data)` (پیش‌فرض memory-only) |
| `logout` | `(notifyServer = true) => Promise<void>` | `logout(notifyServer)` |
| `refreshToken` | `() => Promise<AuthTokens \| null>` | `refresh()`؛ در حالت فقدان refresh token (و نه cookie mode) خطای developer می‌دهد |
| `fetchCurrentUser` | `() => Promise<User \| null>` | `fetchUser()` |
| `hasRole` / `hasAnyRole` / `hasAllRoles` | `(role(s)) => boolean` | بررسی روی ردیف‌های کاربر موتور پیش‌فرض |
| `hasPermission` / `hasAnyPermission` | `(permission(s)) => boolean` | همان |
| `canActivateRoute` | `(guard: RouteGuard) => Promise<{ allowed: boolean; redirectTo?: string }>` | فقط بررسی سیاست UI؛ سرور هنوز باید مجوز را اعتبارسنجی کند |
| `auth` | `FunctionalAuthState & { login, logout, register, refreshToken, fetchUser, hasRole, ..., configure, init }` | نماهای نوشتنی `user`/`tokens`/`isLoading`/`error` و فقط‌خواندنی `isAuthenticated`/`roles`/`permissions` |

### منطق `canActivateRoute`

1. `requiresAuth` و احراز هویت نشده → `{ allowed: false, redirectTo: guard.redirectTo || loginPath }`.
2. `roles` غیرخالی → اگر هیچ‌کدام موجود نباشد → `{ allowed: false, redirectTo: guard.redirectTo || '/forbidden' }`.
3. `permissions` غیرخالی → اگر هیچ‌کدام موجود نباشد → همان `'/forbidden'`.
4. `canActivate()` صدا زده می‌شود؛ `false` → `{ allowed: false, redirectTo: guard.redirectTo }`.
5. در غیر این صورت `{ allowed: true }`.

نماهای فقط‌خواندنی (`isAuthenticated`، `roles`، `permissions`) در صورت `set`/`update` خطای `ZEN-907` می‌دهند. نماهای نوشتنی روی signal همان موتور پیش‌فرض اثر می‌گذارند.

## ذخیره‌سازی، بازیابی و امنیت

- **کلید رکورد:** `storageKey` یا `${tokenKey}_session`؛ رکورد نسخه‌دار/اعتبارسنجی‌شده با `@zenith/storage`. کلیدهای خام قدیمی (`tokenKey`، `refreshTokenKey`، `${tokenKey}_expiry`) فقط در مرز خواندن مهاجرت می‌شوند و سپس حذف می‌شوند.
- **`memory` (پیش‌فرض):** در ساخت هیچ data persistentی خوانده نمی‌شود. `init()` با `storageKey` غیرخالی (یا `initAuth`) می‌تواند رکورد remember-me را از `localStorage` بازیابی کند؛ اگر بازیابی نمی‌خواهید `storageKey` را خالی نگه دارید و `remember` ندهید.
- **`localStorage`/`sessionStorage`/`cookie`:** در سازنده به‌صورت خودکار `init()` اجرا می‌شود (idempotent). مقدار `remember` در این حالت‌ها محل ذخیره را تغییر نمی‌دهد.
- **کوکی:** با `Secure; SameSite=Strict; Path=/` نوشته می‌شود؛ کوکی سمت کلاینت برای JavaScript خواندنی است (HttpOnly نیست). برای امنیت بالاتر از کوکی HttpOnly سمت سرور و `refreshMode: 'cookie'` استفاده کنید.
- **بازیابی:** توکن بازیابی‌شده تا وقتی `/me` یا `refresh` موفق نشود، کاربر را احرازشده علامت نمی‌زند (`_setTokens(tokens, false)`). در `init`: اگر منقضی باشد و refreshToken/کوکی+refreshUrl موجود باشد refresh می‌شود؛ اگر `meUrl` باشد `fetchUser()`؛ وگرنه در صورت امکان refresh. پس از آن تایمر autoRefresh در صورت نیاز تنظیم می‌شود.
- **خروج:** `logout`/`secureLogout` ابتدا state/storage محلی را همگام پاک و `logout` را emit می‌کنند؛ درخواست به سرور best-effort است و در حالت آفلاین/نامعتبر نمی‌تواند ابطال سرور را تضمین کند.
- **`dispose`:** منابع را پاک می‌کند اما رکورد ذخیره‌شده را حذف نمی‌کند و به سرور اعلان نمی‌دهد؛ برای خروج کامل از `logout` استفاده کنید.
- **همگام‌سازی بین تب‌ها:** `BroadcastChannel` (و storage event برای رکورد مشترک)؛ نوع `logout` محلی را پاک می‌کند؛ نوع `refresh` فقط برای storage مشترک رکورد را بازخوانی و `/me` را دوباره اعتبارسنجی می‌کند. تب‌های memory-only اعتبارنامه‌ها را import نمی‌کنند و قفل refresh مشترک وجود ندارد. `sessionStorage` بین تب‌ها به اشتراک گذاشته نمی‌شود و برای کوکی‌ها بدون BroadcastChannel اعلان refresh تضمین نمی‌شود.
- **Endpointها:** باید HTTP(S)، بدون userinfo و same-origin باشند (در SSR با `location` موجود هم بررسی origin انجام می‌شود؛ در غیر این صورت `http://localhost/` مبناست). رهگیرهای `@zenith/http` روی درخواست‌های Auth اثر ندارند؛ از `headers` کانفیگ استفاده کنید.
- **پاسخ:** بدنهٔ خطا خوانده/ذخیره نمی‌شود؛ `error` فقط پیام ثابت کوتاه است. پاسخ موفق باید JSON باشد و `accessToken` (یا فیلد `tokenField`/`token`) غیرخالی داشته باشد. ساختار تودرتو `{ tokens: {...} }` نیز پشتیبانی می‌شود.

## خطاها و کدها

| کد/نوع | منبع | توضیح |
|---|---|---|
| `ZEN-1090` | `authPlugin` / `createAuthRegistry` | نام رجیستری متعلق به مالک دیگر است یا رجیستری dispose شده |
| `ZEN-907` | نماهای فقط‌خواندنی تابعی | تلاش برای نوشتن در `isAuthenticated`/`roles`/`permissions` |
| `ZEN-404` | `Auth` (dev) | هشدار لاگ (`logger.debug`) دربارهٔ افشای توکن در `tokenStorage` غیر memory |
| `ZEN-DEPR-020` | `auth.destroy()` | مهاجرت به `dispose()` |
| `ZEN-DEPR-056` | `clearAuth()` | مهاجرت به `resetForTesting()` از `@zenith/testing` |
| developer error (Security) | `assertAuthEndpoint` | endpoint غیر same-origin/غیر HTTP(S)/دارای userinfo |
| خطای اسکیما | `resolveAuthConfig` / `resolveFunctionalAuthConfig` | ورودی نامعتبر در مرز |
| `AggregateError` | `createAuthRegistry().dispose()` / `clearAuthInternal` | جمع‌آوری خطاهای آزادسازی |

## مهاجرت از نگارش‌های قبلی

| قدیمی | جایگزین |
|---|---|
| `new Auth(config)` | معتبر است؛ همان `createAuth(config)` |
| `configureAuth({ endpoints: { login, logout, register, refresh, me } })` | `getDefaultAuth().configure({ loginUrl, logoutUrl, registerUrl, refreshUrl, meUrl })` |
| `configureAuth({ storageKey, autoRefresh, loginRedirect, logoutRedirect, loginPath })` | همان فیلدها روی `AuthConfig` |
| `getAuthConfig()` | `getDefaultAuth().getConfig()` یا نمای سازگار موجود |
| `initAuth()` | `getDefaultAuth().init()` |
| `login` / `auth.login` | `getDefaultAuth().login(credentials, { remember })` |
| `register` / `auth.register` | `getDefaultAuth().register(data)` |
| `logout(notifyServer)` | `getDefaultAuth().logout(notifyServer)` |
| `refreshToken()` | `getDefaultAuth().refresh()` |
| `fetchCurrentUser()` / `auth.fetchUser` | `getDefaultAuth().fetchUser()` |
| `auth.user/tokens/isLoading/error` | نماهای نوشتنی signal موتور canonical؛ برای devtools خود `session.signal` را observe کنید |
| `auth.isAuthenticated/roles/permissions` | نماهای فقط‌خواندنی state canonical |
| `hasRole` / `hasAnyRole` / `hasAllRoles` / `hasPermission` / `hasAnyPermission` | بررسی روی کاربر موتور پیش‌فرض |
| `canActivateRoute(guard)` | بررسی سیاست UI روی همان کاربر؛ مجوز سرور همچنان لازم است |
| `registerAuth('default', instance)` | انتخاب موتور canonical موجود برای helperهای تابعی |
| `destroy()` / `clearAuth()` | `dispose()` / `resetForTesting()` (منسوخ) |

## مستندات مرتبط

- [راهنمای امنیت احراز هویت](../../docs/security/auth.md)
- [`@zenith/storage`](../storage/README.md) — رکورد نسخه‌دار و درایورهای storage/cookie
- [`@zenith/schema`](../schema/README.md) — `defineOptions` و اعتبارسنجی
- [`@zenith/state`](../state/README.md) — Signals
- [`@zenith/runtime-core`](../runtime-core/README.md) — `createApp`، `app.use` و رجیستری‌ها
- [`@zenith/security`](../security/README.md) — ابزارهای امنیتی مرتبط
- [docs/OPTIONS-REFERENCE.md](../../docs/OPTIONS-REFERENCE.md) — مرجع تولیدشدهٔ گزینه‌ها
- [README ریشه](../../README.md)

## مجوز

MIT
