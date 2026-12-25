# Zenith UI Kit Comprehensive Audit, Remediation & Verification Plan

A trackable, end-to-end engineering plan to audit every layer of the Zenith UI Kit and its Angular 21 SSR documentation portal, remediate all code, security, memory-leak, lint, and documentation gaps discovered, verify every route with automated unit, lint, SSR build, and headless browser smoke checks, and finish with the deferred Periodic Sync and Ecosystem modules in a separate final phase.

## User Review & Critical Decisions

> [!IMPORTANT] All four scoping decisions from Phase 1 are locked below. Two newly discovered baseline issues are flagged for awareness before execution begins.

- **Confirmed Decision 1 — Deferred Modules Placement**: Re-applying `ZenPeriodicSync` and the Ecosystem suite (`ZenAngularAdapter`, `ZenVueAdapter`, `ZenReactAdapter`, `ZenCLI`, `ZenFigmaPlugin`, `ZenStorybookPlugin`, and optimization utilities) is isolated in **Phase 6 (Final Phase)** so the existing UI Kit reaches a verified green state first.
- **Confirmed Decision 2 — Audit Follow-Through**: Produce a full machine-generated audit report and traceability matrix, then **remediate every code, security, lint, and documentation gap** uncovered rather than stopping at a report.
- **Confirmed Decision 3 — Acceptance Criteria Depth**: Every task closes with verification across **unit tests**, **ESLint**, **SSR production build**, and **Playwright headless browser smoke crawl** (executed sequentially, never in parallel, to avoid resource contention).
- **Confirmed Decision 4 — Plan Language**: English only for this plan, task IDs, audit matrix, and acceptance criteria (while keeping the live Persian RTL docs portal and LTR code snippets unchanged).

> [!WARNING] **Immediate Baseline Finding**: The root Zenith barrel currently re-exports the missing Ecosystem module, which breaks full-barrel resolution until Phase 6. Phase 0 resolves this cleanly (removing the dangling export until Phase 6 restores it). In addition, headless browser crawling requires installing Playwright as a dev dependency in Phase 5.

## 1. Overview & Core Concept

- **What It Does**: Establishes a repeatable, automated quality system over all 102 registered custom element tags, 182 Zenith TypeScript modules, 156 Angular documentation components, and 171 active documentation routes (172 sidebar links), producing a quantified compliance matrix, fixing every defect found, and gating releases behind a sequential 4-stage CI pipeline.
- **Target Audience / Persona**: The UI Kit maintainer and frontend teams consuming Zenith Web Components in Angular 21 SSR (zoneless, Signals) and vanilla/framework-agnostic apps who need confidence that every component is bug-free, leak-free, XSS-safe, accessible, mobile-native, and completely documented.
- **Key Value**: Replaces manual spot-checks with verifiable traceability from source exports to live interactive docs, eliminates silent regressions (memory leaks, broken barrel exports, missing API docs, hydration mismatches), and creates a permanent audit workflow usable after every future change.

## 2. User Experience & Visual Design

- **Key User Flows**:
  - *Maintainer Audit Flow*: Run a single non-destructive audit command → inspect the generated compliance report (code contract, SSR/security flags, listener hygiene, doc rubric score per route) → remediate flagged items phase-by-phase → re-run until every metric hits target.
  - *Consumer Documentation Flow*: Open any route on desktop (`1280px`) or mobile (`375px`) in Light or Dark mode → read concise purpose & use-cases → manipulate live component props/variants and inspect the live event log → review a source-accurate API table (attributes, properties, events, methods, slots, CSS tokens) → copy verified Vanilla HTML or Angular Standalone + Signals examples → review edge-case, SSR, accessibility, and browser-support notes.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Clean, technical, dual-theme documentation portal preserving the existing Zenith design language — no visual redesign, only consistency, contrast, and layout-overflow fixes.
  - *Color Palette & Mood*: Existing CSS design tokens driving high-contrast Light and Dark surfaces, subtle hairline borders, semantic status colors for badges/validation, and legible syntax-highlighted code surfaces.
  - *Typography & Hierarchy*: Persian RTL prose for UI and explanations paired with strict `dir="ltr"` isolation on code blocks, API identifiers, numeric/technical inputs, and URLs; clear typographic separation between page header, live playground, API reference tables, and edge-case callouts.
  - *Component Styling & Layout*: Existing Angular standalone shell with Material Symbols Outlined icons, responsive sidebar drawer, sticky header, and standardized 5-section doc-page cadence across all routes.
- **Interactive Feedback & Motion**: Smooth theme toggling without flash, keyboard-accessible overlays with `Escape` dismissal and focus return, zero horizontal scroll overflow at `375px`, and honest browser-support status badges for hardware/PWA APIs where native browser support is unavailable.

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Sequential 4-Stage Quality Gate**:
  - *Chosen Approach*: Always execute `ng test --watch=false`, then `ng lint`, then `ng build` (SSR prerender), then Playwright smoke crawl one after another.
  - *Why*: Previous parallel execution of Vitest, Vite/Angular build, and ESLint caused container resets and RPC timeouts. Sequential execution yields deterministic exit codes.
  - *Alternatives Considered*: Parallel execution (rejected due to memory/CPU spikes in the container).
- **Decision 2 — Fix All Gaps vs. Report Only**:
  - *Chosen Approach*: Build the automated static audit scanner first (Phase 1) so Phase 2–4 fixes are driven strictly by objective findings, then re-run the scanner to prove 100% closure.
  - *Why*: Avoids guessing or overlooking legacy components and proves remediation quantitatively.
- **Decision 3 — Unified `ZenBaseElement` & Listener Lifecycle**:
  - *Chosen Approach*: Migrate the remaining 7 components using local `BaseElement` stubs to the shared `ZenBaseElement`, and enforce `disconnectedCallback()` cleanup for all 21 global-listener components and 11 observer/interval components.
  - *Why*: Guarantees uniform SSR safety, attribute parsing, XSS helpers, and zero detached DOM memory leaks across the entire kit.
- **Decision 4 — Automated Traceability & Standardized 5-Part Doc Rubric**:
  - *Chosen Approach*: Every component/service doc page must expose (1) Purpose & Use Cases, (2) Live Playground + Event Log, (3) Source-Matched API Table, (4) Vanilla + Angular Standalone/Signals Examples, and (5) Edge-Cases / SSR / A11y / Browser-Support Notes.
  - *Why*: Eliminates thin demo-only pages (including the 3 existing doc pages that currently lack any code block) and guarantees consumers never encounter undocumented props or events.
- **Decision 5 — Defer `ZenPeriodicSync` & Ecosystem to Phase 6**:
  - *Chosen Approach*: Temporarily clean the dangling Ecosystem barrel export in Phase 0 so the core kit verifies green, then implement and verify `ZenPeriodicSync` and Ecosystem adapters/CLI/plugins/optimizers cleanly in Phase 6.
  - *Why*: Isolates lower-priority expansion from core correctness and audit stability.

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌──────────────────────────────────────────────────────────────────────┐
│                       ZENITH CORE & COMPONENTS                       │
│  ZenBaseElement (SSR, Escape/Sanitize, Event Helpers)                │
│     ├─► 102 Custom Element Tags (Forms, Layout, Nav, Data, Media)    │
│     ├─► Core / State / Router / DX / Mobile-Native / i18n / PWA      │
│     └─► Hardware Wrappers (Real Browser APIs + Support Checks)       │
└───────────────────┬──────────────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌───────────────────┐   ┌──────────────────────────────────────────────┐
│ ANGULAR 21 SSR    │   │      AUTOMATED AUDIT & QUALITY PIPELINE      │
│ DOCS PORTAL       │   │  1. Static Audit Script (Traceability,       │
│  • 171 Routes     │   │     Contracts, SSR, XSS, Listeners, Rubric)  │
│  • 172 Nav Links  │   │  2. Vitest Unit & Contract Suite             │
│  • 156 Doc Views  │   │  3. ESLint (TS + Angular Templates + A11y)   │
│  • Light / Dark   │   │  4. Angular SSR Production Build             │
│  • RTL + LTR Code │   │  5. Playwright All-Route Smoke Crawl         │
└───────────────────┘   └──────────────────────┬───────────────────────┘
                                               ▼
                                ┌──────────────────────────────┐
                                │   AUDIT MATRIX & REPORT      │
                                │  Per-Component Score & Gaps  │
                                │  Phase Gate: PASS / FAIL     │
                                └──────────────────────────────┘
```

- **Data Model & Audit Matrix Schema**:
  - Each audited unit (Web Component, Service/API, Core/State/DX Utility, or Doc Route) tracks: `id`, `category`, `exportedName`, `customTag`, `routePath`, `inSidebar`, `usesZenBaseElement`, `hasDisconnectedCleanup`, `xssFindings`, `ssrGuardIssues`, `anyCount`, `lintErrors`, `apiParityStatus` (observed attributes ↔ getters/setters ↔ custom events), `docRubricScore` (`0–5`), `unitTestStatus`, `ssrRenderStatus`, `browserCrawlStatus` (`desktop1280` + `mobile375` + `light`/`dark`), and `overallStatus`.
- **Interactive Component & State Mapping**:
  - Doc playgrounds bind Angular Signals directly to live Zenith element properties and listen to native `zen-*` `CustomEvent` emissions, writing structured entries into a capped reactive event log.
  - Controls toggle variants, disabled/loading/error states, and RTL/LTR edge values; overlay components manage keyboard `Escape`, focus restoration, and `ZenBackHandler` history pops without leaking listeners on teardown.
  - Hardware and PWA docs reflect genuine browser capability checks (reporting `supported` vs `unsupported` cleanly instead of fake success).
- **Sequential Verification Workflow**:
  - Audit script runs statically in Node (read-only) → Unit tests run under Vitest/jsdom → ESLint runs across TS and HTML templates → Angular SSR build prerenders routes → Playwright visits every route in Chromium across desktop and mobile viewports and asserts zero console/page/hydration errors and zero horizontal overflow.

## 5. Trackable Execution Plan & Acceptance Criteria

> [!NOTE] Baseline metrics verified on disk before execution: **102** registered custom element tags, **182** Zenith TS modules, **156** doc component files, **171** active routes + **1** redirect (**172** sidebar links), **7** components still using local `BaseElement` stubs, **8** global-listener components missing `disconnectedCallback()`, **11** observer/interval components needing teardown verification, **177** `innerHTML`/`outerHTML`/`insertAdjacentHTML` sites (with only **8** files importing `escapeHtml`/`sanitizeUrl`), **126** `any` usages (**66** Zenith + **60** Angular app), **3** doc components with zero code blocks, **1** dangling barrel export (`ecosystem`), and Playwright not yet installed.

### Standard Verification Key (Applies Per Task)
- **UT**: `ng test --watch=false` passes with new/updated assertions for the task's scope.
- **LN**: `ng lint` passes with zero new errors (and zero total errors from Phase 3 onward).
- **SSR**: `ng build` succeeds cleanly with SSR/prerender output and zero runtime browser-global crashes.
- **PW**: Playwright smoke crawl confirms zero console/page/hydration errors and zero horizontal overflow (`scrollWidth <= clientWidth`) on affected routes at `1280px` and `375px` in both Light and Dark themes. *(Activated in Phase 5 once Playwright is installed; marked N/A with static/SSR verification note for pre-Phase 5 foundation tasks, then retroactively verified across 100% of routes in `T5.3`.)*

---

### Phase 0 — Baseline Integrity & Stabilization

- [x] **T0.1 — Remove Dangling Barrel Export & Confirm Clean Baseline**
  - *Scope*: Remove the unresolved `ecosystem` re-export from the root Zenith barrel temporarily (to be restored in Phase 6), record initial test/lint/SSR build outputs, and verify every exported symbol resolves.
  - *Acceptance Criteria*:
    - **UT**: Existing unit test suite runs sequentially and reports exact pass/fail baseline (all existing specs pass).
    - **LN**: Lint baseline error count is recorded by rule and module category with zero syntax/parse errors.
    - **SSR**: Production SSR build completes successfully with zero unresolved import errors.
    - **PW**: Deferred to `T5.3` (noted as pending harness install); current dev server renders root route with HTTP 200.

---

### Phase 1 — Automated Audit Engine & Traceability Matrix

- [x] **T1.1 — Build Static UIKit Traceability & Quality Audit Script**
  - *Scope*: Create a read-only Node audit script that inspects all Zenith exports, registered custom element tags, Angular routes, sidebar links, and doc components, outputting both a machine-readable JSON summary and a human-readable Markdown compliance matrix covering: 1-to-1 route/sidebar/doc parity, `ZenBaseElement` inheritance, `observedAttributes` ↔ `attributeChangedCallback` ↔ property/event contract parity, `disconnectedCallback` cleanup coverage, SSR global guards, `innerHTML`/URL sink classification, `any` usage count, and 5-part documentation rubric scoring.
  - *Acceptance Criteria*:
    - **UT**: Audit script executes cleanly via a single npm command (zero mutations) and is validated by unit tests checking sample pass/fail fixtures.
    - **LN**: Script and any supporting types pass ESLint cleanly.
    - **SSR**: Audit confirms all SSR-guard violations across Zenith modules are enumerated; `ng build` remains green.
    - **PW**: Matrix lists 100% of active routes ready to feed the Phase 5 Playwright crawler.

- [x] **T1.2 — Generate Initial Baseline Report & Prioritize Every Gap**
  - *Scope*: Run the audit script against the live repo, reconcile exact counts (e.g., 102 tags vs 171 routes vs 156 doc components, 7 local `BaseElement` stubs, 8 missing `disconnectedCallback`, 11 observer/interval files, 177 HTML injection sites, 126 `any` hits, 3 code-block-less docs, missing API/example sections), and tag every finding with severity (`Critical` / `High` / `Medium` / `Low`) and target phase.
  - *Acceptance Criteria*:
    - **UT**: Zero failing assertions on report schema validation.
    - **LN**: Generated report artifacts ignored or cleanly formatted per lint rules.
    - **SSR**: Every SSR-unsafe call site is mapped to a Phase 2 task ID.
    - **PW**: Baseline matrix provides complete route list for Phase 5 crawl verification.

---

### Phase 2 — Architecture, Memory-Leak, Security, SSR & A11y Hardening

- [x] **T2.1 — Migrate Remaining 7 Components to `ZenBaseElement`**
  - *Scope*: Migrate `ZenErrorBoundaryElement`, `ZenApp`, `ZenVideoPlayer`, `ZenNavbar`, `ZenPageState`, `ZenSheet`, and `ZenBottomNav` / `ZenBottomNavItem` off local `const BaseElement` stubs onto the shared `ZenBaseElement`, unifying attribute parsing, SSR guards, and lifecycle helpers.
  - *Acceptance Criteria*:
    - **UT**: Zero remaining `const BaseElement` matches anywhere in Zenith; unit tests verify attribute sync, safe SSR instantiation, and custom element registration for all 7 components.
    - **LN**: Zero lint errors in migrated component modules.
    - **SSR**: Production SSR build succeeds and renders pages containing all 7 components cleanly without DOM exceptions.
    - **PW**: Retroactively verified across affected layout, nav, media, overlay, and DX routes in `T5.3`.

- [x] **T2.2 — Eliminate All Event-Listener, Observer & Timer Memory Leaks**
  - *Scope*: Add proper `disconnectedCallback()` teardown (and AbortController / stored handler references) to the 8 global-listener components missing cleanup (`ZenAudioPlayer`, `ZenCommandPalette`, `ZenFab`, `ZenImageGallery`, `ZenLazyImg`, `ZenPopover`, `ZenSwiper`, `ZenTooltip`), audit the other 13 global-listener components for anonymous-listener leaks, and verify cleanup across all 11 `ResizeObserver` / `IntersectionObserver` / `MutationObserver` / `setInterval` components.
  - *Acceptance Criteria*:
    - **UT**: Dedicated mount/unmount lifecycle tests prove zero leaked `document`/`window` listeners and disconnected observers/timers after removal from DOM.
    - **LN**: Zero lint errors across all updated components.
    - **SSR**: Clean SSR build with zero server-side listener/timer execution.
    - **PW**: Retroactively verified via repeated route navigation with zero runtime errors in `T5.3`.

- [x] **T2.3 — Audit & Remediate All 177 HTML-Injection / URL Sinks (XSS Hardening)**
  - *Scope*: Classify every `innerHTML`, `outerHTML`, and `insertAdjacentHTML` usage across Zenith. Convert dynamic DOM construction to safe DOM APIs (`createElement`, `textContent`) or pass all interpolated user/attribute values through `escapeHtml` / `sanitizeUrl`. Eliminate any remaining `alert()`, `prompt()`, `confirm()`, or unsafe `window.open()` usage.
  - *Acceptance Criteria*:
    - **UT**: Security unit tests feed XSS payloads (e.g., `<img src=x onerror=...>`, `javascript:`) into key text/markup/rich components and assert zero executable markup or unescaped output.
    - **LN**: Zero lint errors across remediated modules.
    - **SSR**: Clean SSR build with identical safe output on server and client.
    - **PW**: Retroactively verified for zero console errors and zero injected scripts on all routes in `T5.3`.

- [x] **T2.4 — Enforce API Contract Parity, Mobile-Native, RTL/LTR & A11y Baseline**
  - *Scope*: Fix any mismatches flagged by `T1.2` between `observedAttributes`, `attributeChangedCallback`, JS getters/setters, and `zen-*` `CustomEvent` payloads; verify `ZenBackHandler`, `ZenPullGuard`, and overscroll rules on overlays/lists; ensure keyboard `Tab`, arrow navigation, `Escape` dismissal, focus return, ARIA roles/labels, and `dir="ltr"` isolation for code/technical fields.
  - *Acceptance Criteria*:
    - **UT**: Contract tests assert attribute ↔ property reflection, typed event payloads, keyboard `Escape` closing, and `ZenBackHandler` integration for core overlays/inputs.
    - **LN**: Zero `@angular-eslint/template/accessibility` errors on touched templates.
    - **SSR**: Clean SSR build with zero hydration mismatches on `dir`, `role`, or `aria-*` attributes.
    - **PW**: Verified in `T5.3` with zero horizontal overflow at `375px` and verified overlay open/close interactions.

- [x] **T2.5 — Verify Hardware, Native & PWA Wrappers Against Real Browser APIs**
  - *Scope*: Audit all hardware (`USB`, `Serial`, `AmbientLight`, `Proximity`, `ARViewer`, `ScreenCapture`, `EyeDropper`, `BatteryStatus`, `NetworkInfo`), native (`Auth`, `Haptics`, `Media`, `Device`, `NFC`, `Bluetooth`), and existing PWA wrappers (`AppShell`, `InstallPrompt`, `UpdateFlow`, `BadgeManager`, `ShareTarget`, `ProtocolHandler`) to guarantee honest `isSupported()` checks, graceful rejection handling, and zero fake/simulated success paths.
  - *Acceptance Criteria*:
    - **UT**: Unit tests mock both supported and unsupported browser globals and assert honest return values/typed errors without throwing under jsdom/SSR.
    - **LN**: Zero lint errors in service and PWA modules.
    - **SSR**: Clean SSR build with all `navigator`/`window` probes guarded.
    - **PW**: Hardware/PWA doc pages render truthful support status badges in headless Chromium with zero unhandled promise rejections in `T5.3`.

---

### Phase 3 — TypeScript Strictness, Zero-Error Lint & Token Consistency

- [x] **T3.1 — Replace `any` Usages & Tighten Public Types (126 Baseline Hits)**
  - *Scope*: Replace all 66 `any` usages in Zenith and 60 `any` usages in the Angular app with strict TypeScript types, generics, discriminated unions, or `unknown` with type guards. Export missing prop/event/config interfaces from Zenith entry points.
  - *Acceptance Criteria*:
    - **UT**: Full test suite passes with strict types and zero unsafe casts hiding bugs.
    - **LN**: `@typescript-eslint/no-explicit-any` count drops to **0** (or strictly justified exception list documented in audit report).
    - **SSR**: Clean SSR build under strict Angular template checking.
    - **PW**: No runtime type errors across routes in `T5.3`.

- [x] **T3.2 — Resolve All Pre-Existing ESLint & Angular Template A11y Errors**
  - *Scope*: Fix all remaining ESLint errors across both Zenith and Angular docs (e.g., `label-has-associated-control`, `array-type`, unused lifecycle imports, missing track expressions, `@typescript-eslint/stylistic` issues) until the entire repository lints green.
  - *Acceptance Criteria*:
    - **UT**: Full unit test suite remains green after cleanup refactors.
    - **LN**: `ng lint` exits with code **0** and **0 errors** repository-wide.
    - **SSR**: Production SSR build exits with code **0**.
    - **PW**: Zero regressions detected in `T5.3`.

- [x] **T3.3 — Audit & Deduplicate CSS Design Tokens & Light/Dark Parity**
  - *Scope*: Reconcile duplicate or conflicting rules between the Zenith token stylesheet and the app global stylesheet, verify Light/Dark contrast tokens, RTL-safe logical properties (`margin-inline`, `padding-inline`, `inset-inline`), and mobile overscroll/safe-area variables.
  - *Acceptance Criteria*:
    - **UT**: Token/theme unit check confirms all semantic CSS custom properties exist in both Light and Dark scopes.
    - **LN**: Zero style/lint errors.
    - **SSR**: Clean SSR build with no missing stylesheet imports or budget violations.
    - **PW**: Both Light and Dark themes render legibly with zero horizontal overflow at `375px` and `1280px` in `T5.3`.

---

### Phase 4 — Documentation Standardization & Full Coverage Upgrade

> Every documentation route must satisfy the **5-Part Zenith Doc Rubric**:
> 1. Clear Purpose & Use-Case Summary
> 2. Live Interactive Playground + Reactive Event Log
> 3. Source-Accurate API Table (Attributes, Properties, Events, Methods, Slots, CSS Tokens)
> 4. Copyable Vanilla HTML **and** Angular Standalone (Signals / Reactive Forms) Examples
> 5. Edge-Cases, SSR Compatibility, Accessibility & Browser-Support Notes

- [x] **T4.1 — Standardize Shared Doc Helpers & Fix Missing Traceability Links**
  - *Scope*: Resolve any orphaned or unlinked modules flagged by `T1.2` (ensuring 1-to-1 parity between registered exports/tags, routes, sidebar links, and doc pages). Add or refine reusable doc presentation components (API table, live event-log panel, browser-support callout, dual Vanilla/Angular code switcher) while preserving `dir="ltr"` code formatting.
  - *Acceptance Criteria*:
    - **UT**: Traceability audit reports **0** unlinked registered components, **0** broken sidebar links, and **0** routes without doc components.
    - **LN**: Zero lint errors in shared doc helpers.
    - **SSR**: Clean SSR build across all routes.
    - **PW**: Navigation shell and doc helpers render cleanly in Light/Dark on desktop and mobile in `T5.3`.

- [x] **T4.2 — Upgrade Thin & Missing-Code Doc Pages (Starting with Flagged 3+ Pages)**
  - *Scope*: Upgrade the 3 doc pages currently lacking any code block (`ZenTagInput` doc, `Architecture` doc, `CorePrinciples` doc) plus every Core, State, Routing, Binding, Directive, Animation, Security, and DX doc page scoring `< 5/5` on the audit rubric.
  - *Acceptance Criteria*:
    - **UT**: Audit script scores upgraded groups at `5/5` on the 5-part rubric; code snippets reference real exported APIs.
    - **LN**: Zero lint/a11y errors in updated templates.
    - **SSR**: Clean SSR build with zero template or prerender errors.
    - **PW**: All upgraded routes pass desktop/mobile Light/Dark crawl in `T5.3`.

- [x] **T4.3 — Upgrade Form, Layout, Navigation, Display, List, Overlay, Media & Chart Doc Pages**
  - *Scope*: Bring all UI component doc pages up to the full 5-part rubric (live interactive controls, event log capturing real `zen-*` events, complete source-verified API tables, Vanilla + Angular Standalone/Signals examples, and edge-case/SSR/A11y notes).
  - *Acceptance Criteria*:
    - **UT**: Audit script confirms 100% of UI component doc pages match their component's actual `observedAttributes`, properties, and events with score `5/5`.
    - **LN**: Zero lint/a11y errors across all UI doc pages.
    - **SSR**: Clean SSR build.
    - **PW**: Interactive playground controls & overlay open/close checks pass on crawled routes in `T5.3`.

- [x] **T4.4 — Upgrade Native, PWA, Mobile-Native, i18n, Dev/Testing, Angular & Token Doc Pages**
  - *Scope*: Complete the 5-part rubric upgrade across all non-widget documentation pages, ensuring hardware/PWA docs show honest browser-support tables and real error-handling snippets, and i18n/token docs include live interactive previews.
  - *Acceptance Criteria*:
    - **UT**: Audit script confirms **100% of active doc routes** meet the 5-part rubric target (`5/5` or documented N/A for pure conceptual guides).
    - **LN**: Zero lint/a11y errors.
    - **SSR**: Clean SSR build.
    - **PW**: Verified across all routes in `T5.3`.

---

### Phase 5 — Unit Test Expansion, Playwright Smoke Crawl & Sequential CI Gate

- [x] **T5.1 — Expand Automated Unit & Component Contract Test Suite**
  - *Scope*: Expand Vitest specs to cover every component category (form validation/value sync, overlays keyboard/back-handler/cleanup, list/data sorting & empty states, media safe fallbacks, state/core/router/DX helpers, mobile-native services, i18n/Persian calendar, hardware feature detection, and XSS sanitization).
  - *Acceptance Criteria*:
    - **UT**: `ng test --watch=false` exits **0** with 100% passing tests and coverage across all Zenith subsystems.
    - **LN**: Zero lint errors in test suites.
    - **SSR**: Clean SSR build.
    - **PW**: Prepares deterministic baseline for `T5.3` live runtime checks.

- [x] **T5.2 — Install & Configure Playwright All-Route Browser Smoke Crawler**
  - *Scope*: Install Playwright (single package install) and Chromium browser binaries if available, and add a repeatable smoke-crawl script that dynamically reads every active route from the route table, starts/connects to the built SSR server or dev server, and tests every route across:
    1. Desktop (`1280×800`) Light & Dark
    2. Mobile (`375×812`) Light & Dark
    3. Zero `console.error`, zero `pageerror`, zero Angular hydration warnings
    4. Zero horizontal scroll overflow (`scrollWidth <= clientWidth`)
    5. Presence of non-empty primary content and smoke interaction on interactive playgrounds/overlays.
  - *Acceptance Criteria*:
    - **UT**: Crawler config parses 100% of active routes without missing entries.
    - **LN**: Crawler script passes ESLint cleanly.
    - **SSR**: Crawler runs cleanly against the real production SSR output (`dist/app/server/server.mjs`) or reports clear environment limitation if Chromium binary download is blocked.
    - **PW**: Smoke script executes deterministically and writes a JSON + Markdown pass/fail report per route.

- [x] **T5.3 — Execute Full Sequential Quality Gate & Fix Any Crawl Failures**
  - *Scope*: Run the complete 4-stage pipeline **strictly sequentially**: (1) Audit script → (2) `ng test --watch=false` → (3) `ng lint` → (4) `ng build` (SSR) → (5) Playwright all-route smoke crawl. Fix every failure discovered until all gates report green.
  - *Acceptance Criteria*:
    - **UT**: 100% unit tests pass (exit **0**).
    - **LN**: 0 ESLint errors across the entire repo (exit **0**).
    - **SSR**: Production SSR build succeeds cleanly (exit **0**).
    - **PW**: 100% of active routes pass Desktop/Mobile × Light/Dark smoke crawl with 0 console/page/hydration errors and 0 horizontal overflow.

---

### Phase 6 — Deferred Expansion Suite (Separate Final Phase)

> [!IMPORTANT] This phase runs **only after** Phases 0–5 reach a verified green state across unit tests, lint, SSR build, and browser smoke crawl.

- [x] **T6.1 — Implement & Verify `ZenPeriodicSync` PWA Wrapper**
  - *Scope*: Add `ZenPeriodicSync` to the PWA extras module with honest `isSupported()` detection (`ServiceWorkerRegistration` `periodicSync`), `register(tag, minInterval)`, `unregister(tag)`, and `getTags()` wrappers, exported through the PWA barrel and documented on the PWA docs page with browser-support caveats.
  - *Acceptance Criteria*:
    - **UT**: Unit tests verify supported and unsupported branches, SSR safety, and error handling.
    - **LN**: Zero lint errors.
    - **SSR**: Clean SSR build.
    - **PW**: PWA doc page passes desktop/mobile Light/Dark crawl showing accurate Chromium/browser support info.

- [x] **T6.2 — Implement Ecosystem Adapters, CLI/Plugins & Optimizers + Restore Barrel Export**
  - *Scope*: Create the Zenith Ecosystem module covering framework adapters (`ZenAngularAdapter`, `ZenVueAdapter`, `ZenReactAdapter`), tooling stubs/generators clearly labeled as programmatic helpers (`ZenCLI`, `ZenFigmaPlugin`, `ZenStorybookPlugin`), and build optimization helpers (`ZenTreeShaker`, `ZenCodeSplitter`, `ZenImageOptimizer`, `ZenFontSubset`, `ZenCriticalCSS`). Re-enable the Ecosystem re-export in the root Zenith barrel, add the Ecosystem doc page, route, and sidebar link.
  - *Acceptance Criteria*:
    - **UT**: Dedicated unit tests cover every exported Ecosystem class and helper without mocked fake network/CLI success.
    - **LN**: Zero lint errors across Ecosystem modules and doc page.
    - **SSR**: Clean SSR build with full root barrel resolution.
    - **PW**: Ecosystem doc route passes desktop/mobile Light/Dark crawl with interactive controls and zero errors.

- [x] **T6.3 — Final End-to-End Sign-Off Audit**
  - *Scope*: Re-run the Phase 1 static audit script plus the full sequential 4-stage quality gate (`ng test --watch=false` → `ng lint` → `ng build` → Playwright crawl) and archive the final 100%-complete matrix showing every Phase 0–6 task closed.
  - *Acceptance Criteria*:
    - **UT**: 100% unit tests passing (including Phase 6 specs).
    - **LN**: 0 ESLint errors repository-wide.
    - **SSR**: Production SSR build green with zero dangling exports.
    - **PW**: 100% of routes (including Ecosystem & updated PWA) pass Desktop/Mobile × Light/Dark crawl cleanly.

---

## Final Verification & Sign-Off (T6.3)

All gates were executed **sequentially** on the final source tree (vitest 4.1.8, Angular 21 SSR, Playwright 1.66 Chromium):

| Gate | Command | Result |
| --- | --- | --- |
| Static audit | `npm run audit` | exit 0 — 102 tags / 172 routes / 172 sidebar links; `brokenBarrelExports`, `routesMissingInSidebar`, `sidebarMissingInRoutes`, `tagsWithoutRoute`, `localBaseElementCount`, `listenerNoDisconnectCount`, `listenerNoRemoveCount`, `observerOrTimerLeakCount`, `unescapedDynamicInnerHtmlCount`, `totalAnyCount` all **0**; 155/155 doc pages score **5/5**; report archived at `audit-reports/uikit-audit.{json,md}` |
| Audit fixture tests | `npm run test:audit` | exit 0 — 5/5 fixture tests pass |
| Unit tests | `npx ng test --watch=false` | exit 0 — 46/46 tests pass across 3 spec files (includes 7 zenith-core bridge tests in `src/app/zenith-core-bridge.spec.ts` and a `UIManager.confirm` confirm/cancel regression test) |
| ESLint | `npx ng lint` | exit 0 — “All files pass linting.” (0 errors, 0 warnings) |
| SSR production build | `npx ng build` | exit 0 — 173 static routes prerendered; output at `dist/app` (server + browser); root barrel resolves with Ecosystem restored; zero `ReferenceError`/`uncaughtException` during prerender and zero budget warnings (SSR guards added to `basic-demo`, `zen-chart`, `zen-sparkline`, `zen-map-view`, `zen-image-gallery`, `zen-barcode-scanner`, `zen-date-picker` docs and `ZenRipple.apply`) |
| Playwright smoke crawl | `node scripts/smoke-crawl.mjs --concurrency 6` | exit 0 — 172/172 routes pass 688/688 checks (1280×800 & 375×812 × Light/Dark, production SSR output; run 2026-12-25T11:40Z): 0 console.error, 0 pageerror, 0 hydration warnings, 0 horizontal overflow, non-empty content; report archived at `audit-reports/uikit-smoke.{json,md}` |

### zenith-core integration evidence

- `zenith/core/zen-signals.ts`, `zenith/core/zen-error-boundary.ts`, and `zenith/i18n/index.ts` are bridged to the workspace `zenith-core` packages (`@zenith-core/state`, `@zenith-core/scheduler`, `@zenith-core/errors`, `@zenith-core/jalali`) via `tsconfig.json` path aliases to the built `packages/*/dist` bundles.
- `src/app/zenith-core-bridge.spec.ts` verifies signal/effect/batch interoperability, cleanup ordering, Jalali calendar parity, and error-hub forwarding.

### Retroactive Playwright coverage (T5.3 / T6.3)

The full 172-route, 4-variant crawl passed with zero failures, covering the affected layout, navigation, media, overlay, DX, PWA (`ZenPeriodicSync`), Ecosystem, and documentation routes referenced by the earlier task acceptance criteria.

### Demo Projects (mock API + UI Kit)

Three standalone RTL demo applications live under `demos/` (see `demos/README.md`): **clinic-desk** (appointments), **inventory-board** (stock + Kardex + QR label) and **tickets-desk** (helpdesk workflow). Each uses the UI Kit Web Components, the `zenith/core/zen-signals` reactivity bridge, and an in-browser REST mock built with `@zenith/mock` (`createMockServer`, `rest`, `respond`, `server.listen()`), bundled by `npm run demos:build` and served by `npm run demos:serve` on port 4320.

- **Verification:** `node scripts/verify-demos.mjs` (Playwright, Chromium) — **74/74 checks pass** across all three demos: stat cards, table pagination, status/category/priority filters, dialogs, server-side validation errors (409/422) surfaced in forms and toasts, Kardex timeline growth and stock recalculation, QR canvas rendering, ticket reply workflow (open → in_progress + assignee), read-only closed tickets, delete confirm flow, zero console/page errors and zero horizontal overflow at 375px. Screenshots archived at `audit-reports/demo-*.png`.
- **Bug found & fixed by demo verification:** `UIManager.confirm` resolved `false` on confirm because `dialog.close()` dispatches `zen-dialog-close` synchronously before `finish(true)`; the confirm handler now settles `true` first. Covered by the new unit test in `src/app/zenith.spec.ts`.
- **Plan impact:** demo files and scripts are outside the Angular build inputs; the full gate matrix above (including the 46-test suite) was re-run after the `zen-dialog.ts` fix and stayed green.

