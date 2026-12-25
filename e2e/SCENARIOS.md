# #33 — template/demo e2e scenario map

Every template kind and designated demo maps to exactly one executable
scenario. A row is covered only when its spec boots the REAL artifact
(installed/built project, production server, real browser) — jsdom and
string checks do not count (see `packages/cli/test/templates-e2e.test.ts`,
which stays a fast unit-level scaffold check, not acceptance).

Fixtures for the template rows are built by
`node scripts/build-template-fixtures.mjs --out e2e/template-apps`
(gitignored): real `create-zenith` CLI → snapshot vs the built
`@zenith/templates` manifest → `@zenith/*` rewritten to `file:` tarballs
packed from the same checkout → `npm install` → `npm run build`.
`e2e/template-apps/fixtures.json` records the result.

| Template / demo | Scenario (spec) | What it proves |
|---|---|---|
| spa | `e2e/templates-matrix.spec.ts` — spa | `vite preview` of the `file:`-installed build boots; counter 0→1→0; zero page/console errors |
| ssr | `e2e/templates-matrix.spec.ts` — ssr | `tsx server/index.ts --production` serves rendered HTML carrying the project name; counter hydrates and runs |
| pwa | `e2e/templates-matrix.spec.ts` — pwa (×2) | SW registers with a same-origin scope; `/manifest.json` is `standalone`; offline reload boots the counter from cache; a shipped `CACHE_VERSION` bump installs (`-v2` cache appears) |
| dashboard | `e2e/templates-matrix.spec.ts` — dashboard | Scaffold boots with the summary nav; counter runs |
| minimal | `e2e/templates-matrix.spec.ts` — minimal | Scaffold boots and renders `Hello Zenith` |
| ecommerce-demo | `e2e/ecommerce.spec.ts` (×4) | Products render from the deterministic `/api/products` mock; add/remove through the UI; id 3 (stock 0) cannot be added; checkout empties the cart with `success`, empty checkout stays `idle`; cart survives reload |
| dashboard demo | `e2e/dashboard-rbac.spec.ts` (×4, #113) | admin/editor/viewer login; viewer sees no delete buttons and the mock API answers 403; wrong password + logged-out API 401; logout returns to login |
| helpdesk demo | `e2e/helpdesk.spec.ts` (×7, DEC-055) | mock-API login (manager/agent); ticket list filters/paging/search + realtime; create → reply → close; virtualized replies (ticket 1007); reports/charts + theme/locale; agent gating with real 403/409; wrong password 401 + logout |
| clinic demo | `e2e/clinic.spec.ts` (×5, DEC-057) | Jalali calendar + `zen-date-picker`; booking validation and doctor/patient conflict; alternative slots; cancel; feature flags (reminder gating via action middleware, summary, extended hours); analytics consent, locale and theme |
| warehouse demo | `e2e/warehouse.spec.ts` (×5, DEC-057) | reactive data table with global search + column filters; multi-column sort; pagination and page size; bulk selection/export CSV & JSON; state save/restore/reset; column visibility, feature flags, analytics consent and locale |
| همهٔ دموها (۲۵ ورودی manifest + فهرست) | `e2e/axe.spec.ts` (۲۷ صفحه، DEC-061) | گیت خودکار axe-core با تگ‌های WCAG 2.0/2.1/2.2 A+AA روی هر ۲۵ دموی `demos/manifest.json`، `/demos/index.html` و `/e2e/fixture.html`؛ هر نقض `serious`/`critical` شکست می‌دهد (allowlist عمداً خالی) و تست خودآزمون، نقض عمدی را تأیید می‌کند |

## Deliberate non-coverage (not claimed)

- `demos/*` (23 integration showcases under `demos/`, including the helpdesk,
  clinic and warehouse demos covered by their own rows above) and the two root
  demos (`ecommerce-demo`, `dashboard`): automated axe gate over every manifest
  demo (`e2e/axe.spec.ts`, DEC-061), HTTP-level build + source importmap
  closure + smoke (`scripts/build-demos.mjs`, `demos` CI job, #114, DEC-056).
  Full interaction flows for the remaining single-feature demos are out of
  scope for #33.
- The ecommerce demo is guest checkout by design (client-side inventory, no
  auth concept — see its README scope limitations); login/RBAC is covered by
  the dashboard rows, not by inventing a login the demo does not have.
- `testing-e2e` harness consumption (`mountApp`, `failOnConsoleError`,
  trace) belongs to #165/#166; the specs above use the `attachDiags`
  console/pageerror gates directly (same bar, no double work).

## Running

**اول build کن:** دموها و fixtureهای e2e از خروجی `packages/*/dist` بارگذاری
می‌شوند. بعد از clone یا هر تغییر پکیج، قبل از سرو مستقیم یا هر تست Playwright
`npm run build` را اجرا کنید؛ وگرنه `/packages/*/dist/...` خطای ۴۰۴ می‌دهد
(`scripts/build-demos.mjs` هم با «missing … built artifact(s) — run `npm run build`
first» شکست می‌خورد). برای دیدن فهرست دموها: `npm run build && node
scripts/e2e-server.mjs` و بازکردن `http://127.0.0.1:8089/demos/index.html`.

```bash
npm run build
node scripts/build-template-fixtures.mjs --out e2e/template-apps
ZENITH_TEMPLATE_APPS=e2e/template-apps ZENITH_E2E_NO_SERVER=1 npx playwright test \
  e2e/templates-matrix.spec.ts e2e/ecommerce.spec.ts e2e/dashboard-rbac.spec.ts \
  --project=chromium
# گیت axe همهٔ دموها (پس از npm run build):
npx playwright test e2e/axe.spec.ts --project=chromium
```

Without fixtures the matrix spec fails closed (it throws the builder command);
the main e2e job skips `templates-matrix.spec.ts` unless
`ZENITH_TEMPLATE_APPS` is set — the dedicated `templates-e2e` CI job always
builds fixtures first, so the matrix runs exactly once per commit, on
Chromium.
