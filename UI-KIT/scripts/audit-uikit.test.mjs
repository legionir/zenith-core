// Fixture tests for the static UI Kit audit engine (T1.1 acceptance: validated by sample pass/fail fixtures).
// Run with: node --test scripts/audit-uikit.test.mjs  (or: npm run test:audit)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { auditRepo, parseRoutes, parseSidebarLinks, parseRegisteredTags, renderAuditMarkdown } from './lib/audit-core.mjs';

function makeFixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uikit-audit-'));
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}

test('parseRoutes extracts active routes with lazy component metadata', () => {
  const routes = parseRoutes(`
    export const routes = [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'forms/zen-input', loadComponent: () => import('./components/zen-input').then(m => m.ZenInputDoc) },
    ];
  `);
  assert.equal(routes.length, 1);
  assert.deepEqual(routes[0], {
    path: 'forms/zen-input',
    importPath: './components/zen-input',
    component: 'ZenInputDoc',
  });
});

test('parseSidebarLinks and parseRegisteredTags extract links and custom element tags', () => {
  const links = parseSidebarLinks('<a routerLink="/forms/zen-input">x</a><a routerLink="/a/b">y</a>');
  assert.deepEqual(links, ['forms/zen-input', 'a/b']);
  const tags = parseRegisteredTags(`customElements.define('zen-alpha', ZenAlpha); customElements.define("zen-beta", ZenBeta);`);
  assert.deepEqual(tags, [{ tag: 'zen-alpha', className: 'ZenAlpha' }]);
});

test('clean fixture passes every audit gate', () => {
  const root = makeFixture({
    'zenith/index.ts': `export * from './core';\nexport * from './components';\n`,
    'zenith/core/index.ts': `export const value: number = 1;\n`,
    'zenith/components/index.ts': `customElements.define('zen-alpha', ZenAlpha);\n`,
    'zenith/components/base-element.ts': `export class ZenBaseElement {}\n`,
    'zenith/components/zen-alpha.ts': `
      import { ZenBaseElement } from './base-element';
      class ZenAlphaElement extends ZenBaseElement {
        static get observedAttributes() { return ['label']; }
        attributeChangedCallback() {}
        disconnectedCallback() {}
        render() { this.innerHTML = \`<span>\${this.escaped}</span>\`; }
        get escaped() { return escapeHtml('x'); }
      }
      function escapeHtml(v: string) { return v; }
    `,
    'src/app/app.routes.ts': `export const routes = [{ path: 'alpha/zen-alpha', loadComponent: () => import('./a').then(m => m.ZenAlphaDoc) }];`,
    'src/app/app.html': `<a routerLink="/alpha/zen-alpha">Alpha</a>`,
    'src/app/components/alpha/zen-alpha.ts': `
      <h1>ZenAlpha</h1>
      <p>Purpose and use cases</p>
      <zen-alpha></zen-alpha>
      <zen-doc-api-table></zen-doc-api-table>
      <zen-code-block></zen-code-block>
      <zen-doc-notes></zen-doc-notes>
    `,
  });
  const summary = auditRepo(root);
  assert.equal(summary.counts.zenithTsFiles, 5);
  assert.equal(summary.counts.registeredCustomTags, 1);
  assert.equal(summary.counts.routes, 1);
  assert.equal(summary.counts.sidebarLinks, 1);
  assert.equal(summary.counts.brokenBarrelExports, 0);
  assert.equal(summary.counts.routesMissingInSidebar, 0);
  assert.equal(summary.counts.sidebarMissingInRoutes, 0);
  assert.equal(summary.counts.localBaseElementCount, 0);
  assert.equal(summary.counts.listenerNoDisconnectCount, 0);
  assert.equal(summary.counts.observerOrTimerLeakCount, 0);
  assert.equal(summary.counts.unescapedDynamicInnerHtmlCount, 0);
  assert.equal(summary.counts.totalAnyCount, 0);
  assert.equal(summary.counts.docsScore5Count, 1);
  assert.equal(summary.counts.docsBelow5Count, 0);
  assert.equal(summary.components[0].issues.length, 0);
});

test('dirty fixture flags every defect class', () => {
  const root = makeFixture({
    'zenith/index.ts': `export * from './missing-module';\n`,
    'zenith/components/index.ts': `customElements.define('zen-beta', ZenBeta);\n`,
    'zenith/components/zen-beta.ts': `
      const BaseElement = class {};
      const data: any = 1;
      class ZenBeta extends BaseElement {
        static get observedAttributes() { return ['x']; }
        connected() {
          document.addEventListener('click', () => {});
          const ob = new ResizeObserver(() => {});
          this.innerHTML = \`<b>\${data}</b>\`;
          alert('boom');
        }
      }
    `,
    'src/app/app.routes.ts': `export const routes = [{ path: 'beta/zen-beta', loadComponent: () => import('./b').then(m => m.ZenBetaDoc) }];`,
    'src/app/app.html': `<a routerLink="/orphan/link">Orphan</a>`,
    'src/app/components/beta/zen-beta.ts': `<h1>ZenBeta</h1><p>Only text</p>`,
  });
  const summary = auditRepo(root);
  assert.equal(summary.counts.brokenBarrelExports, 1);
  assert.equal(summary.counts.routesMissingInSidebar, 1);
  assert.equal(summary.counts.sidebarMissingInRoutes, 1);
  assert.equal(summary.counts.localBaseElementCount, 1);
  assert.equal(summary.counts.listenerNoDisconnectCount, 1);
  assert.equal(summary.counts.observerOrTimerLeakCount, 1);
  assert.equal(summary.counts.unescapedDynamicInnerHtmlCount, 1);
  assert.equal(summary.counts.totalAnyCount, 1);
  assert.equal(summary.counts.docsBelow5Count, 1);
  assert.equal(summary.counts.docsNoCodeCount, 1);
  const codes = summary.components[0].issues.map((i) => i.code);
  for (const expected of ['LOCAL_BASE_ELEMENT', 'MISSING_ATTR_CALLBACK', 'LISTENER_NO_DISCONNECT', 'OBSERVER_OR_TIMER_LEAK', 'UNESCAPED_INNER_HTML', 'FORBIDDEN_DIALOG', 'EXPLICIT_ANY']) {
    assert.ok(codes.includes(expected), `expected issue ${expected}, got ${codes.join(', ')}`);
  }
});

test('renderAuditMarkdown includes all metric keys and lists', () => {
  const root = makeFixture({
    'zenith/index.ts': `export * from './core';\n`,
    'zenith/core/index.ts': `export const value = 1;\n`,
    'src/app/app.routes.ts': `export const routes = [{ path: 'home', loadComponent: () => import('./h').then(m => m.Home) }];`,
    'src/app/app.html': `<a routerLink="/home">Home</a>`,
    'src/app/components/home.ts': `<h1>Home</h1><p>p</p><zen-x></zen-x><table></table><zen-code-block></zen-code-block><zen-doc-notes></zen-doc-notes>`,
  });
  const md = renderAuditMarkdown(auditRepo(root));
  assert.match(md, /# Zenith UI Kit Static Audit Report/);
  assert.match(md, /`brokenBarrelExports` \| 0/);
  assert.match(md, /Doc Pages Scoring Below 5\/5/);
});
