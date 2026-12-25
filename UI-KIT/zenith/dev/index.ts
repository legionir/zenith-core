import { ZenDevRegistry } from './registry';
import { ZenA11yChecker } from './a11y-checker';
import { ZenNotificationManager } from '../core/zen-notification-manager';
import type { A11yIssue } from './a11y-checker';

export { ZenDevRegistry, ZenA11yChecker };
export type { A11yIssue };

export interface DevPanelConfig {
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  tabs?: string[];
  interceptFetch?: boolean;
}

interface ZenithFetchWindow extends Window {
  __ZEN_NETWORK_INTERCEPTED__?: boolean;
  __ZEN_ORIGINAL_FETCH__?: typeof window.fetch;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export class ZenDevPanel {
  private static config: DevPanelConfig = {
    position: 'bottom-right',
    tabs: ['state', 'events', 'network', 'performance', 'a11y'],
    interceptFetch: false,
  };

  private static panelEl: HTMLElement | null = null;
  private static toggleEl: HTMLElement | null = null;
  private static currentTab = 'state';

  static init(config?: DevPanelConfig): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    if (config) {
      this.config = { ...this.config, ...config };
    }

    if (document.getElementById('zen-dev-panel-container')) return;

    if (this.config.interceptFetch) {
      this.interceptNetwork();
    }

    const container = document.createElement('div');
    container.id = 'zen-dev-panel-container';
    container.style.position = 'fixed';
    container.style.zIndex = '999999';

    const pos = this.config.position || 'bottom-right';
    container.style[pos.includes('bottom') ? 'bottom' : 'top'] = '20px';
    container.style[pos.includes('right') ? 'right' : 'left'] = '20px';
    document.body.appendChild(container);

    const toggle = document.createElement('button');
    toggle.id = 'zen-dev-panel-toggle';
    toggle.type = 'button';
    toggle.className = 'zen-devtools-active-trigger';
    toggle.setAttribute('aria-label', 'باز کردن میز توسعه زنیث');
    toggle.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
      <span style="font-size: 11px; font-weight: bold; margin-right: 4px;">Z-Dev</span>
    `;
    this.applyToggleStyles(toggle);
    container.appendChild(toggle);
    this.toggleEl = toggle;

    const panel = document.createElement('div');
    panel.id = 'zen-dev-panel-window';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'میز توسعه Zenith');
    this.applyPanelStyles(panel);
    container.appendChild(panel);
    this.panelEl = panel;

    toggle.addEventListener('click', () => {
      if (panel.style.display === 'none') {
        panel.style.display = 'flex';
        toggle.style.opacity = '0.5';
        this.renderTabContent();
      } else {
        panel.style.display = 'none';
        toggle.style.opacity = '1';
      }
    });

    this.injectPanelSkeleton();
  }

  static destroy(): void {
    this.restoreNetwork();
    const container = typeof document !== 'undefined' ? document.getElementById('zen-dev-panel-container') : null;
    container?.remove();
    this.panelEl = null;
    this.toggleEl = null;
  }

  static interceptNetwork(): void {
    if (typeof window === 'undefined' || typeof window.fetch !== 'function') return;
    const rawWindow = window as ZenithFetchWindow;
    if (rawWindow.__ZEN_NETWORK_INTERCEPTED__) return;

    const originalFetch = window.fetch.bind(window);
    rawWindow.__ZEN_ORIGINAL_FETCH__ = window.fetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const method = init?.method || (input instanceof Request ? input.method : 'GET');
      try {
        const response = await originalFetch(input, init);
        ZenDevRegistry.logNetwork(url, method, response.status, 'fetch');
        return response;
      } catch (err) {
        ZenDevRegistry.logNetwork(url, method, 0, 'fetch (failed)');
        throw err;
      }
    };
    rawWindow.__ZEN_NETWORK_INTERCEPTED__ = true;
  }

  static restoreNetwork(): void {
    if (typeof window === 'undefined') return;
    const rawWindow = window as ZenithFetchWindow;
    if (rawWindow.__ZEN_NETWORK_INTERCEPTED__ && rawWindow.__ZEN_ORIGINAL_FETCH__) {
      window.fetch = rawWindow.__ZEN_ORIGINAL_FETCH__;
      delete rawWindow.__ZEN_ORIGINAL_FETCH__;
      rawWindow.__ZEN_NETWORK_INTERCEPTED__ = false;
    }
  }

  private static injectPanelSkeleton(): void {
    if (!this.panelEl) return;

    const tabLabels: Record<string, string> = {
      state: 'منبع داده (State)',
      events: 'رویدادها (Events)',
      network: 'شبکه (Network)',
      performance: 'کارایی (Perf)',
      a11y: 'دسترسی (A11y)',
    };

    const tabsHtml = (this.config.tabs || [])
      .map((tab) => {
        const safeTab = escapeHtml(tab);
        const safeLabel = escapeHtml(tabLabels[tab] || tab);
        return `
          <button type="button" class="zen-dev-tab-btn" data-tab="${safeTab}" style="background: none; border: none; padding: 10px 12px; color: #a1a1aa; font-family: inherit; font-size: 11px; cursor: pointer; transition: all 0.2s; border-bottom: 2px solid transparent; font-weight: 500; white-space: nowrap;">
            ${safeLabel}
          </button>
        `;
      })
      .join('');

    this.panelEl.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid #27272a; background: #09090b; border-top-left-radius: 12px; border-top-right-radius: 12px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="width: 8px; height: 8px; background: #10b981; border-radius: 50%; box-shadow: 0 0 8px #10b981;"></div>
          <span style="font-weight: bold; color: #f4f4f5; font-size: 13px;">میز توسعه Zenith</span>
        </div>
        <button type="button" id="zen-dev-panel-close-btn" aria-label="بستن میز توسعه" style="background: none; border: none; color: #a1a1aa; cursor: pointer; padding: 4px; border-radius: 4px; display: flex; align-items: center; justify-content: center;">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div style="display: flex; background: #18181b; border-bottom: 1px solid #27272a; padding: 0 8px; overflow-x: auto; gap: 4px;">
        ${tabsHtml}
      </div>
      <div id="zen-dev-tab-content" style="flex: 1; overflow-y: auto; padding: 16px; background: #09090b; font-size: 12px;"></div>
    `;

    this.panelEl.querySelectorAll('.zen-dev-tab-btn').forEach((tabBtn) => {
      tabBtn.addEventListener('click', (e) => {
        const targetTab = (e.currentTarget as HTMLElement).getAttribute('data-tab');
        if (targetTab) {
          this.currentTab = targetTab;
          this.updateTabSelection();
          this.renderTabContent();
        }
      });
    });

    this.panelEl.querySelector('#zen-dev-panel-close-btn')?.addEventListener('click', () => {
      if (this.panelEl) this.panelEl.style.display = 'none';
      if (this.toggleEl) this.toggleEl.style.opacity = '1';
    });

    this.updateTabSelection();
  }

  private static updateTabSelection(): void {
    if (!this.panelEl) return;
    this.panelEl.querySelectorAll('.zen-dev-tab-btn').forEach((btn) => {
      const active = btn.getAttribute('data-tab') === this.currentTab;
      const el = btn as HTMLElement;
      if (active) {
        el.style.color = '#60a5fa';
        el.style.borderBottomColor = '#3b82f6';
        el.style.background = 'rgba(30, 27, 75, 0.35)';
      } else {
        el.style.color = '#a1a1aa';
        el.style.borderBottomColor = 'transparent';
        el.style.background = 'none';
      }
    });
  }

  private static renderTabContent(): void {
    const el = document.getElementById('zen-dev-tab-content');
    if (!el) return;

    if (this.currentTab === 'state') {
      const atoms = ZenDevRegistry.getAtoms();
      const stores = ZenDevRegistry.getStores();

      el.innerHTML = '';

      const atomHeading = document.createElement('h4');
      atomHeading.style.cssText = 'font-weight: bold; color: #e4e4e7; margin-bottom: 8px; border-bottom: 1px solid #18181b; padding-bottom: 4px;';
      atomHeading.textContent = `سیگنال‌های اتمی (Atoms) - ${atoms.length} عدد`;
      el.appendChild(atomHeading);

      if (atoms.length === 0) {
        const empty = document.createElement('p');
        empty.style.cssText = 'color: #71717a; font-style: italic; margin-bottom: 16px;';
        empty.textContent = 'هیچ اتم فعالی یافت نشد.';
        el.appendChild(empty);
      } else {
        const atomList = document.createElement('div');
        atomList.style.cssText = 'display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;';

        atoms.forEach((atom) => {
          const currentVal = atom.get();
          const strVal = typeof currentVal === 'object' ? JSON.stringify(currentVal) : String(currentVal);

          const card = document.createElement('div');
          card.style.cssText = 'background: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 10px;';

          const top = document.createElement('div');
          top.style.cssText = 'display: flex; justify-content: space-between; margin-bottom: 6px;';
          const idSpan = document.createElement('span');
          idSpan.style.cssText = 'font-family: monospace; color: #a78bfa; font-weight: bold;';
          idSpan.textContent = atom.id;
          const subSpan = document.createElement('span');
          subSpan.style.cssText = 'color: #71717a; font-size: 10px;';
          subSpan.textContent = `مشترکین: ${atom.subscribersCount}`;
          top.append(idSpan, subSpan);

          const row = document.createElement('div');
          row.style.cssText = 'display: flex; gap: 6px;';
          const input = document.createElement('input');
          input.type = 'text';
          input.value = strVal;
          input.dir = 'ltr';
          input.style.cssText = 'flex: 1; background: #09090b; border: 1px solid #27272a; padding: 4px 8px; border-radius: 4px; color: #fff; font-family: monospace; font-size: 11px;';

          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.textContent = 'ذخیره';
          saveBtn.style.cssText = 'background: #3b82f6; border: none; color: white; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 10px;';
          saveBtn.addEventListener('click', () => {
            try {
              const rawVal = input.value;
              let parsedVal: unknown;
              try {
                parsedVal = JSON.parse(rawVal);
              } catch {
                parsedVal = rawVal;
              }
              atom.set(parsedVal);
              ZenNotificationManager.show(`اتم ${atom.id} بروزرسانی شد`, 'success');
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              ZenNotificationManager.show(`خطا در قالب داده: ${message}`, 'error');
            }
          });

          row.append(input, saveBtn);
          card.append(top, row);
          atomList.appendChild(card);
        });

        el.appendChild(atomList);
      }

      const storeHeading = document.createElement('h4');
      storeHeading.style.cssText = 'font-weight: bold; color: #e4e4e7; margin-top: 16px; margin-bottom: 8px; border-bottom: 1px solid #18181b; padding-bottom: 4px;';
      storeHeading.textContent = `فروشگاه‌های داده (Stores) - ${stores.length} عدد`;
      el.appendChild(storeHeading);

      if (stores.length === 0) {
        const empty = document.createElement('p');
        empty.style.cssText = 'color: #71717a; font-style: italic;';
        empty.textContent = 'هیچ فروشگاه فعالی یافت نشد.';
        el.appendChild(empty);
      } else {
        const storeList = document.createElement('div');
        storeList.style.cssText = 'display: flex; flex-direction: column; gap: 8px;';

        stores.forEach((store) => {
          const card = document.createElement('div');
          card.style.cssText = 'background: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 10px;';

          const top = document.createElement('div');
          top.style.cssText = 'display: flex; justify-content: space-between; margin-bottom: 6px;';
          const idSpan = document.createElement('span');
          idSpan.style.cssText = 'font-family: monospace; color: #34d399; font-weight: bold;';
          idSpan.textContent = store.id;
          const subSpan = document.createElement('span');
          subSpan.style.cssText = 'color: #71717a; font-size: 10px;';
          subSpan.textContent = `مشترکین: ${store.subscribersCount}`;
          top.append(idSpan, subSpan);

          const textarea = document.createElement('textarea');
          textarea.dir = 'ltr';
          textarea.value = JSON.stringify(store.get(), null, 2);
          textarea.style.cssText = 'width: 100%; height: 80px; background: #09090b; border: 1px solid #27272a; padding: 6px; border-radius: 4px; color: #fff; font-family: monospace; font-size: 10px; resize: vertical; box-sizing: border-box;';

          const actions = document.createElement('div');
          actions.style.cssText = 'text-align: left; margin-top: 6px;';
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.textContent = 'بروزرسانی داده';
          saveBtn.style.cssText = 'background: #10b981; border: none; color: white; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 10px;';
          saveBtn.addEventListener('click', () => {
            try {
              const parsedVal = JSON.parse(textarea.value) as Record<string, unknown>;
              store.set(() => parsedVal);
              ZenNotificationManager.show(`فروشگاه ${store.id} آپدیت شد`, 'success');
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              ZenNotificationManager.show(`خطای سینتکس JSON: ${message}`, 'error');
            }
          });

          actions.appendChild(saveBtn);
          card.append(top, textarea, actions);
          storeList.appendChild(card);
        });

        el.appendChild(storeList);
      }
      return;
    }

    if (this.currentTab === 'events') {
      const logs = ZenDevRegistry.getEvents();
      if (logs.length === 0) {
        el.innerHTML = `<p style="color: #71717a; text-align: center; margin-top: 24px;">لاگی در صف نیست.</p>`;
        return;
      }

      const items = logs
        .map((log) => {
          const payloadStr = log.payload !== undefined ? JSON.stringify(log.payload) : 'بدون پارامتر';
          return `
            <div style="background: #18181b; border-bottom: 1px solid #27272a; padding: 8px; border-radius: 6px; margin-bottom: 6px; font-family: monospace;">
              <div style="display: flex; justify-content: space-between; color: #71717a; font-size: 10px; margin-bottom: 4px;">
                <span style="color: #60a5fa; font-weight: bold;">${escapeHtml(log.name)}</span>
                <span>${escapeHtml(log.timestamp)}</span>
              </div>
              <div dir="ltr" style="color: #d4d4d8; font-size: 11px; overflow-x: auto; white-space: pre-wrap; word-break: break-all; text-align: left;">${escapeHtml(payloadStr)}</div>
            </div>
          `;
        })
        .join('');

      el.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <span style="color: #a1a1aa; font-weight: bold;">رویدادهای گذرگاه سراسری</span>
          <button type="button" id="zen-dev-clear-events" style="background: #27272a; border: none; color: #f4f4f5; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 10px;">پاکسازی</button>
        </div>
        ${items}
      `;

      document.getElementById('zen-dev-clear-events')?.addEventListener('click', () => {
        (logs as unknown[]).length = 0;
        this.renderTabContent();
      });
      return;
    }

    if (this.currentTab === 'network') {
      const logs = ZenDevRegistry.getNetwork();
      if (logs.length === 0) {
        const hint = this.config.interceptFetch
          ? 'درخواستی از زمان لود ثبت نشده است.'
          : 'مانیتور شبکه غیرفعال است. برای فعال‌سازی interceptFetch: true را تنظیم کنید.';
        el.innerHTML = `
          <div style="text-align: center; margin-top: 24px; color: #71717a;">
            <p>${escapeHtml(hint)}</p>
            ${
              !this.config.interceptFetch
                ? '<button type="button" id="zen-dev-enable-net" style="margin-top: 12px; background: #3b82f6; border: none; color: white; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 11px;">فعال‌سازی مانیتور Fetch</button>'
                : ''
            }
          </div>
        `;
        document.getElementById('zen-dev-enable-net')?.addEventListener('click', () => {
          this.config.interceptFetch = true;
          this.interceptNetwork();
          this.renderTabContent();
        });
        return;
      }

      const rows = logs
        .map((log) => {
          const isError = log.status === 0 || log.status >= 400;
          const color = isError ? '#ef4444' : log.status >= 300 ? '#fbbf24' : '#10b981';
          return `
            <div style="background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 8px; margin-bottom: 6px; font-family: monospace; display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;">
              <div style="min-width: 0; flex: 1;">
                <div style="color: #d4d4d8; font-size: 11px; word-break: break-all; text-align: left;" dir="ltr">${escapeHtml(log.url)}</div>
                <div style="color: #71717a; font-size: 10px; margin-top: 3px;">${escapeHtml(log.timestamp)} - ${escapeHtml(log.type)}</div>
              </div>
              <div style="text-align: right; white-space: nowrap;">
                <span style="color: #60a5fa; font-weight: bold; font-size: 10px; background: rgba(96, 165, 250, 0.1); padding: 2px 6px; border-radius: 4px;">${escapeHtml(log.method)}</span>
                <span style="color: ${color}; font-weight: bold; margin-right: 4px; font-size: 10px; background: ${isError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)'}; padding: 2px 6px; border-radius: 4px;">${escapeHtml(String(log.status || 'ERR'))}</span>
              </div>
            </div>
          `;
        })
        .join('');

      el.innerHTML = `<h4 style="font-weight: bold; color: #e4e4e7; margin-bottom: 12px;">ترافیک شبکه (Fetch Monitor)</h4>${rows}`;
      return;
    }

    if (this.currentTab === 'performance') {
      const perf = ZenDevRegistry.getPerformance();
      const rows = perf
        .map(
          (item) => `
          <div style="background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 8px; margin-bottom: 6px; font-family: monospace; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <span style="color: #f4f4f5; font-weight: bold;">${escapeHtml(item.name)}</span>
              <div style="font-size: 9px; color: #71717a; margin-top: 2px;">${escapeHtml(item.timestamp)}</div>
            </div>
            <span style="color: #f43f5e; font-weight: bold;">${item.duration.toFixed(2)} ms</span>
          </div>
        `
        )
        .join('');

      el.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <span style="color: #a1a1aa; font-weight: bold;">پروفایل کارایی و رندرگیری</span>
          <button type="button" id="zen-dev-perf-test" style="background: #3b82f6; border: none; color: white; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 10px;">ثبت تست نمونه</button>
        </div>
        ${perf.length === 0 ? '<p style="color: #71717a; text-align: center; margin-top: 24px;">لاگی یافت نشد.</p>' : rows}
      `;

      document.getElementById('zen-dev-perf-test')?.addEventListener('click', () => {
        const start = performance.now();
        ZenDevRegistry.logPerformance('Panel Snapshot Render', Math.max(0.1, performance.now() - start));
        this.renderTabContent();
      });
      return;
    }

    if (this.currentTab === 'a11y') {
      el.innerHTML = `
        <div style="text-align: center; padding: 12px 0;">
          <p style="color: #a1a1aa; margin-bottom: 12px;">ممیزی زنده و بررسی مشکلات دسترسی‌پذیری صفحه برای استانداردهای WCAG</p>
          <button type="button" id="run-a11y-audit-btn" style="background: #10b981; border: none; color: white; padding: 8px 16px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: inherit;">
            شروع ممیزی دسترسی‌پذیری (A11y Audit)
          </button>
        </div>
        <div id="a11y-audit-results" style="margin-top: 16px;"></div>
      `;

      document.getElementById('run-a11y-audit-btn')?.addEventListener('click', async () => {
        const btn = document.getElementById('run-a11y-audit-btn') as HTMLButtonElement | null;
        if (btn) btn.disabled = true;

        const resultsEl = document.getElementById('a11y-audit-results');
        if (resultsEl) resultsEl.innerHTML = `<p style="color: #71717a; text-align: center;">در حال کاوش سند...</p>`;

        const issues = await ZenA11yChecker.check(document.body);

        if (btn) btn.disabled = false;
        if (!resultsEl) return;

        if (issues.length === 0) {
          resultsEl.innerHTML = `
            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; border-radius: 8px; padding: 12px; color: #34d399; text-align: center;">
              هیچ مغایرت دسترسی‌پذیری بحرانی کشف نشد.
            </div>
          `;
        } else {
          const cards = issues
            .map((iss) => {
              const isCritical = iss.severity === 'critical';
              const badgeColor = isCritical ? '#ef4444' : iss.severity === 'moderate' ? '#fbbf24' : '#60a5fa';
              return `
                <div style="background: #18181b; border: 1px solid #27272a; border-right: 3px solid ${badgeColor}; border-radius: 6px; padding: 8px; display: flex; flex-direction: column; gap: 4px;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="color: #f4f4f5; font-weight: bold; font-size: 11px;">قانون: ${escapeHtml(iss.rule)}</span>
                    <span style="color: ${badgeColor}; font-size: 9px; font-weight: bold; background: ${isCritical ? 'rgba(239, 68, 68, 0.1)' : 'rgba(251, 191, 36, 0.1)'}; padding: 1px 4px; border-radius: 3px;">
                      ${iss.severity === 'critical' ? 'بحرانی' : iss.severity === 'moderate' ? 'متوسط' : 'عادی'}
                    </span>
                  </div>
                  <p style="color: #a1a1aa; font-size: 11px; margin: 2px 0;">${escapeHtml(iss.message)}</p>
                  ${iss.target ? `<div style="font-family: monospace; font-size: 9px; color: #71717a; text-align: left; background: #09090b; padding: 2px 4px; border-radius: 3px; word-break: break-all;" dir="ltr">${escapeHtml(iss.target)}</div>` : ''}
                </div>
              `;
            })
            .join('');

          resultsEl.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px; padding: 12px; color: #f87171; text-align: center; margin-bottom: 12px; font-weight: bold;">
              نتیجه: ${issues.length} مشکل در اصول دسترسی‌پذیری کشف شد
            </div>
            <div style="max-height: 250px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">${cards}</div>
          `;
        }
      });
    }
  }

  private static applyToggleStyles(el: HTMLElement): void {
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.gap = '6px';
    el.style.background = '#1e1b4b';
    el.style.border = '1px solid #4338ca';
    el.style.color = '#e0e7ff';
    el.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -4px rgba(0, 0, 0, 0.3)';
    el.style.padding = '8px 14px';
    el.style.borderRadius = '24px';
    el.style.cursor = 'pointer';
    el.style.fontFamily = 'inherit';
    el.style.transition = 'all 0.2s';
    el.style.fontWeight = 'bold';
    el.style.direction = 'rtl';
  }

  private static applyPanelStyles(el: HTMLElement): void {
    el.style.width = 'min(350px, calc(100vw - 32px))';
    el.style.height = 'min(480px, calc(100vh - 100px))';
    el.style.backgroundColor = '#09090b';
    el.style.border = '1px solid #27272a';
    el.style.borderRadius = '12px';
    el.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)';
    el.style.display = 'none';
    el.style.flexDirection = 'column';
    el.style.position = 'absolute';
    el.style.fontFamily = 'inherit';
    el.style.direction = 'rtl';
    el.style.boxSizing = 'border-box';

    const pos = this.config.position || 'bottom-right';
    el.style[pos.includes('bottom') ? 'bottom' : 'top'] = '46px';
    el.style[pos.includes('right') ? 'right' : 'left'] = '0';
  }
}
