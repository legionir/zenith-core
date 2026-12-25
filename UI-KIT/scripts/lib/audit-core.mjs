// Static, read-only audit engine for the Zenith UI Kit.
// Exported so fixture tests can validate pass/fail scenarios without touching the live repo.
import fs from 'node:fs';
import path from 'node:path';

function walkTs(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTs(full, acc);
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts')) acc.push(full);
  }
  return acc;
}

function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
}

function rel(root, file) {
  return path.relative(root, file).replace(/\\/g, '/');
}

export function parseRoutes(routesSrc) {
  return [...routesSrc.matchAll(/path:\s*'([^']+)'(?:\s*,\s*loadComponent:\s*\(\)\s*=>\s*import\('([^']+)'\)\.then\(m\s*=>\s*m\.([A-Za-z0-9_]+)\))?/g)]
    .filter((m) => m[1] !== '')
    .map((m) => ({
      path: m[1],
      importPath: m[2] || null,
      component: m[3] || null,
    }));
}

export function parseSidebarLinks(sidebarSrc) {
  return [...sidebarSrc.matchAll(/routerLink="\/?([^"]+)"/g)].map((m) => m[1]);
}

export function parseRegisteredTags(compIndexSrc) {
  return [...compIndexSrc.matchAll(/customElements\.define\('([^']+)',\s*([A-Za-z0-9_]+)\)/g)].map((m) => ({
    tag: m[1],
    className: m[2],
  }));
}

export function auditRepo(root) {
  const ZENITH_DIR = path.join(root, 'zenith');
  const COMP_DIR = path.join(ZENITH_DIR, 'components');
  const DOCS_DIR = path.join(root, 'src', 'app', 'components');
  const ROUTES_FILE = path.join(root, 'src', 'app', 'app.routes.ts');
  const SIDEBAR_FILE = path.join(root, 'src', 'app', 'app.html');
  const COMP_INDEX = path.join(COMP_DIR, 'index.ts');

  // 1. Parse registered tags
  const registeredTags = parseRegisteredTags(read(COMP_INDEX));

  // 2. Parse routes
  const routes = parseRoutes(read(ROUTES_FILE));

  // 3. Parse sidebar links
  const sidebarLinks = parseSidebarLinks(read(SIDEBAR_FILE));
  const sidebarSet = new Set(sidebarLinks);
  const routeSet = new Set(routes.map((r) => r.path));

  const routesMissingInSidebar = routes.filter((r) => !sidebarSet.has(r.path)).map((r) => r.path);
  const sidebarMissingInRoutes = [...sidebarSet].filter((s) => !routeSet.has(s));

  // 4. Audit Zenith component files
  const componentFiles = walkTs(COMP_DIR).filter((f) => path.basename(f) !== 'index.ts' && path.basename(f) !== 'base-element.ts');
  const componentAudit = componentFiles.map((file) => {
    const src = read(file);
    const name = path.basename(file, '.ts');
    const usesLocalBaseElement = /const\s+BaseElement\s*=/.test(src);
    const usesZenBaseElement = /ZenBaseElement/.test(src);
    const hasObservedAttrs = /static\s+get\s+observedAttributes/.test(src);
    const hasAttrCallback = /attributeChangedCallback\s*\(/.test(src);
    const hasGlobalListener = /(?:document|window)\.addEventListener\s*\(/.test(src);
    const hasDisconnected = /disconnectedCallback\s*\(/.test(src);
    const hasRemoveListener = /(?:document|window)\.removeEventListener\s*\(|AbortController/.test(src);
    const hasObserverOrInterval = /(?:ResizeObserver|IntersectionObserver|MutationObserver|setInterval)\s*\(/.test(src);
    const hasObserverCleanup = /\.disconnect\s*\(|clearInterval\s*\(/.test(src);
    const innerHtmlMatches = src.match(/\.(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(/g) || [];
    const usesEscape = /escapeHtml|sanitizeUrl/.test(src);
    const anyMatches = src.match(/:\s*any\b|\bas\s+any\b|<any>/g) || [];
    const forbiddenDialogs = src.match(/(?<![.\w])(?:window\.)?(?:alert|prompt|confirm)\s*\(|\bwindow\.open\s*\(/g)?.filter((m) => {
      const idx = src.indexOf(m);
      const before = src.slice(Math.max(0, idx - 12), idx);
      return !/\bstatic\s+$/.test(before);
    }) || [];
    const dynamicInnerHtml = src.match(/\.(?:innerHTML|outerHTML)\s*=\s*`[^`]*\$\{/g) || [];

    const issues = [];
    if (usesLocalBaseElement) issues.push({ severity: 'High', code: 'LOCAL_BASE_ELEMENT', msg: 'Uses local BaseElement stub instead of ZenBaseElement' });
    if (hasObservedAttrs && !hasAttrCallback) issues.push({ severity: 'Medium', code: 'MISSING_ATTR_CALLBACK', msg: 'Defines observedAttributes without attributeChangedCallback' });
    if (hasGlobalListener && !hasDisconnected) issues.push({ severity: 'High', code: 'LISTENER_NO_DISCONNECT', msg: 'Attaches document/window listener without disconnectedCallback' });
    else if (hasGlobalListener && !hasRemoveListener) issues.push({ severity: 'Medium', code: 'LISTENER_NO_REMOVE', msg: 'Attaches document/window listener without removeEventListener/AbortController' });
    if (hasObserverOrInterval && !hasObserverCleanup) issues.push({ severity: 'High', code: 'OBSERVER_OR_TIMER_LEAK', msg: 'Uses Observer/setInterval without disconnect/clearInterval' });
    if (dynamicInnerHtml.length > 0 && !usesEscape) issues.push({ severity: 'Critical', code: 'UNESCAPED_INNER_HTML', msg: `${dynamicInnerHtml.length} template-interpolated innerHTML sink(s) without escapeHtml/sanitizeUrl` });
    if (forbiddenDialogs.length > 0) issues.push({ severity: 'High', code: 'FORBIDDEN_DIALOG', msg: `Uses forbidden browser dialog/open: ${forbiddenDialogs.join(', ')}` });
    if (anyMatches.length > 0) issues.push({ severity: 'Low', code: 'EXPLICIT_ANY', msg: `${anyMatches.length} explicit any usage(s)` });

    return {
      file: rel(root, file),
      name,
      usesZenBaseElement,
      usesLocalBaseElement,
      hasObservedAttrs,
      hasAttrCallback,
      hasGlobalListener,
      hasDisconnected,
      hasRemoveListener,
      hasObserverOrInterval,
      hasObserverCleanup,
      innerHtmlCount: innerHtmlMatches.length,
      dynamicInnerHtmlCount: dynamicInnerHtml.length,
      usesEscape,
      anyCount: anyMatches.length,
      forbiddenDialogs: forbiddenDialogs.length,
      issues,
    };
  });

  // 5. Audit all Zenith non-component files for SSR/any/dialogs
  const allZenithFiles = walkTs(ZENITH_DIR);
  const zenithAnyTotal = allZenithFiles.reduce((sum, f) => sum + ((read(f).match(/:\s*any\b|\bas\s+any\b|<any>/g) || []).length), 0);

  // 6. Audit all docs files against 5-part rubric (excluding shared presentation widgets)
  const docFiles = walkTs(DOCS_DIR).filter((f) => !rel(root, f).includes('/shared/'));
  const docAudit = docFiles.map((file) => {
    const src = read(file);
    const hasPurpose = /<h1|<h2|text-(?:2xl|3xl|4xl)/.test(src) && /<p\b/.test(src);
    const hasPlayground = /<zen-|playground|eventLog|events\(|Signal|signal\(/.test(src);
    const hasApiTable = /<table\b|zen-doc-api-table|API|ویژگی|متد|رویداد|Attributes|Properties|Events/.test(src);
    const hasCodeExamples = /zen-code-block/.test(src);
    const hasEdgeA11yNotes = /zen-doc-notes|دسترسی|A11y|SSR|پشتیبانی|مرورگر|نکته|هشدار|محدودیت|Edge|isSupported|role=|aria-/.test(src);

    const score = [hasPurpose, hasPlayground, hasApiTable, hasCodeExamples, hasEdgeA11yNotes].filter(Boolean).length;
    return {
      file: rel(root, file),
      hasPurpose,
      hasPlayground,
      hasApiTable,
      hasCodeExamples,
      hasEdgeA11yNotes,
      score,
      missing: [
        !hasPurpose ? 'purpose' : null,
        !hasPlayground ? 'playground' : null,
        !hasApiTable ? 'apiTable' : null,
        !hasCodeExamples ? 'codeExamples' : null,
        !hasEdgeA11yNotes ? 'edgeA11ySsrNotes' : null,
      ].filter(Boolean),
    };
  });

  const srcFiles = walkTs(path.join(root, 'src'));
  const srcAnyTotal = srcFiles.reduce((sum, f) => sum + ((read(f).match(/:\s*any\b|\bas\s+any\b|<any>/g) || []).length), 0);

  // 7. Traceability: check which route paths match registered tags
  const tagRouteMap = registeredTags
    .filter((t) => ['zen-app', 'zen-page', 'zen-grid', 'zen-stack', 'zen-masonry', 'zen-divider', 'zen-spacer', 'zen-scroll-area', 'zen-card', 'zen-stat-card', 'zen-avatar', 'zen-badge', 'zen-chip', 'zen-timeline', 'zen-accordion', 'zen-json-viewer', 'zen-diff-viewer', 'zen-qr-code', 'zen-barcode', 'zen-input', 'zen-form', 'zen-navbar', 'zen-bottom-nav', 'zen-tabs', 'zen-sidebar', 'zen-breadcrumbs', 'zen-stepper-nav', 'zen-command-palette', 'zen-fab', 'zen-otp-input', 'zen-pin-input', 'zen-currency-input', 'zen-phone-input', 'zen-iban-input', 'zen-smart-select', 'zen-combobox', 'zen-tag-input', 'zen-date-picker', 'zen-signature-pad', 'zen-image-crop', 'zen-voice-input', 'zen-code-editor', 'zen-rich-text-editor', 'zen-captcha', 'zen-list', 'zen-swipeout', 'zen-virtual-list', 'zen-infinite-scroll', 'zen-data-table', 'zen-treeview', 'zen-kanban', 'zen-dialog', 'zen-sheet', 'zen-popup', 'zen-toast', 'zen-tooltip', 'zen-popover', 'zen-notification', 'zen-lazy-img', 'zen-swiper', 'zen-image-gallery', 'zen-video-player', 'zen-audio-player', 'zen-pdf-viewer', 'zen-map-view', 'zen-barcode-scanner', 'zen-chart', 'zen-sparkline', 'zen-gauge', 'zen-heatmap', 'zen-error-boundary', 'zen-page-state', 'zen-mention', 'zen-number-input', 'zen-markdown-editor', 'zen-formula-input', 'zen-gantt', 'zen-calendar', 'zen-pivot-table', 'zen-mini-map', 'zen-dock', 'zen-spotlight', 'zen-speed-dial', 'zen-mega-menu', 'zen-avatar-group', 'zen-panorama'].includes(t.tag))
    .map((t) => ({
      tag: t.tag,
      hasRoute: routes.some((r) => r.path.endsWith(`/${t.tag}`)),
    }));

  const tagsWithoutRoute = tagRouteMap.filter((t) => !t.hasRoute).map((t) => t.tag);

  // 8. Check barrel export integrity
  const rootBarrel = read(path.join(ZENITH_DIR, 'index.ts'));
  const barrelExports = [...rootBarrel.matchAll(/export\s+\*\s+from\s+'([^']+)'/g)].map((m) => m[1]);
  const brokenBarrelExports = barrelExports.filter((exp) => {
    const base = path.join(ZENITH_DIR, exp);
    return !fs.existsSync(base) && !fs.existsSync(`${base}.ts`) && !fs.existsSync(path.join(base, 'index.ts'));
  });

  return {
    generatedAt: new Date().toISOString(),
    counts: {
      zenithTsFiles: allZenithFiles.length,
      zenithComponentFiles: componentFiles.length,
      registeredCustomTags: registeredTags.length,
      routes: routes.length,
      sidebarLinks: sidebarLinks.length,
      docComponentFiles: docFiles.length,
      zenithAnyCount: zenithAnyTotal,
      srcAnyCount: srcAnyTotal,
      totalAnyCount: zenithAnyTotal + srcAnyTotal,
      brokenBarrelExports: brokenBarrelExports.length,
      routesMissingInSidebar: routesMissingInSidebar.length,
      sidebarMissingInRoutes: sidebarMissingInRoutes.length,
      tagsWithoutRoute: tagsWithoutRoute.length,
      localBaseElementCount: componentAudit.filter((c) => c.usesLocalBaseElement).length,
      listenerNoDisconnectCount: componentAudit.filter((c) => c.hasGlobalListener && !c.hasDisconnected).length,
      listenerNoRemoveCount: componentAudit.filter((c) => c.hasGlobalListener && c.hasDisconnected && !c.hasRemoveListener).length,
      observerOrTimerLeakCount: componentAudit.filter((c) => c.hasObserverOrInterval && !c.hasObserverCleanup).length,
      unescapedDynamicInnerHtmlCount: componentAudit.filter((c) => c.dynamicInnerHtmlCount > 0 && !c.usesEscape).length,
      docsScore5Count: docAudit.filter((d) => d.score === 5).length,
      docsBelow5Count: docAudit.filter((d) => d.score < 5).length,
      docsNoCodeCount: docAudit.filter((d) => !d.hasCodeExamples).length,
    },
    brokenBarrelExports,
    routesMissingInSidebar,
    sidebarMissingInRoutes,
    tagsWithoutRoute,
    routes,
    components: componentAudit,
    docs: docAudit,
  };
}

export function renderAuditMarkdown(summary) {
  return [
    '# Zenith UI Kit Static Audit Report',
    '',
    `Generated: ${summary.generatedAt}`,
    '',
    '## Summary Metrics',
    '',
    '| Metric | Value |',
    '| :--- | ---: |',
    ...Object.entries(summary.counts).map(([k, v]) => `| \`${k}\` | ${v} |`),
    '',
    '## Broken Barrel Exports',
    summary.brokenBarrelExports.length ? summary.brokenBarrelExports.map((x) => `- \`${x}\``).join('\n') : '_None_',
    '',
    '## Traceability Gaps',
    `- Routes missing in sidebar (${summary.routesMissingInSidebar.length}): ${summary.routesMissingInSidebar.join(', ') || 'None'}`,
    `- Sidebar links missing in routes (${summary.sidebarMissingInRoutes.length}): ${summary.sidebarMissingInRoutes.join(', ') || 'None'}`,
    `- Primary tags without route (${summary.tagsWithoutRoute.length}): ${summary.tagsWithoutRoute.join(', ') || 'None'}`,
    '',
    '## Component Issues',
    '',
    '| Component | Severity | Code | Message |',
    '| :--- | :--- | :--- | :--- |',
    ...(summary.components.flatMap((c) => c.issues.map((i) => `| \`${c.name}\` | ${i.severity} | \`${i.code}\` | ${i.msg} |`)).length
      ? summary.components.flatMap((c) => c.issues.map((i) => `| \`${c.name}\` | ${i.severity} | \`${i.code}\` | ${i.msg} |`))
      : ['| _None_ | — | — | — |']),
    '',
    '## Doc Pages Scoring Below 5/5',
    '',
    '| File | Score | Missing |',
    '| :--- | :---: | :--- |',
    ...(summary.docs.filter((d) => d.score < 5).length
      ? summary.docs.filter((d) => d.score < 5).map((d) => `| \`${d.file}\` | ${d.score}/5 | ${d.missing.join(', ')} |`)
      : ['| _None_ | — | — |']),
    '',
  ].join('\n');
}
