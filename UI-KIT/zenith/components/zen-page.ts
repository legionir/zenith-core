import { ZenPullGuard } from '../mobile/zen-pull-guard';
import { ZenSafeArea } from '../mobile/zen-safe-area';
import { ZenOrientationManager, ZenOrientationMode } from '../mobile/zen-orientation-manager';
import { ZenLayoutEngine } from '../dx/zen-layout-engine';
import { ZenBaseElement } from './base-element';

export interface ZenPageNavbarAction {
  icon: string;
  label?: string;
  event?: string;
  onClick?: () => void;
}

/**
 * <zen-page> - Mobile-native page shell supporting safe areas, pull-guard,
 * orientation lock/fullscreen, and declarative layout/navbar-actions (ZenPageBuilder).
 */
export class ZenPage extends ZenBaseElement {
  private unguardPull: (() => void) | null = null;
  private orientationLocked = false;
  private _navbarActions: ZenPageNavbarAction[] = [];
  private chromeHeader: HTMLElement | null = null;
  private chromeFooter: HTMLElement | null = null;

  static get observedAttributes(): string[] {
    return [
      'padding',
      'safe-area',
      'pull-guard',
      'block-pull-notifications',
      'zen-orientation',
      'zen-fullscreen-on-landscape',
      'layout',
      'title',
    ];
  }

  get navbarActions(): ZenPageNavbarAction[] {
    return this._navbarActions;
  }

  set navbarActions(actions: ZenPageNavbarAction[]) {
    this._navbarActions = Array.isArray(actions) ? actions : [];
    this.syncLayoutChrome();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    this.setupPage();
    if (this.hasAttribute('safe-area')) {
      ZenSafeArea.init();
    }
    this.syncPullGuard();
    this.syncOrientation();
    this.syncLayoutChrome();
  }

  disconnectedCallback(): void {
    this.unguardPull?.();
    this.unguardPull = null;
    if (this.orientationLocked) {
      ZenOrientationManager.unlock();
      this.orientationLocked = false;
    }
  }

  attributeChangedCallback(): void {
    if (typeof document === 'undefined') return;
    this.setupPage();
    this.syncPullGuard();
    this.syncOrientation();
    this.syncLayoutChrome();
  }

  private setupPage(): void {
    this.style.display = 'block';
    this.style.width = '100%';
    this.style.maxWidth = '100%';
    this.style.minHeight = '100%';
    this.style.position = 'relative';
    this.style.overflowX = 'hidden';

    const padding = this.getAttribute('padding');
    if (padding) {
      this.style.padding = padding;
    }

    if (this.hasAttribute('safe-area')) {
      this.style.paddingTop = 'var(--zen-safe-top, env(safe-area-inset-top, 0px))';
      this.style.paddingBottom =
        'calc(var(--zen-safe-bottom, env(safe-area-inset-bottom, 0px)) + var(--zen-keyboard-height, 0px))';
    }
  }

  private syncPullGuard(): void {
    this.unguardPull?.();
    this.unguardPull = null;

    const shouldGuard =
      this.hasAttribute('pull-guard') ||
      this.getAttribute('block-pull-notifications') === 'true' ||
      this.hasAttribute('block-pull-notifications');

    if (shouldGuard) {
      this.unguardPull = ZenPullGuard.guard(this, { blockTop: true, blockBottom: false });
    }
  }

  private syncOrientation(): void {
    const req = this.getAttribute('zen-orientation') as ZenOrientationMode | null;
    if (req === 'portrait' || req === 'landscape') {
      void ZenOrientationManager.lock(req).then((locked) => {
        this.orientationLocked = locked;
      });
      if (req === 'landscape' && this.hasAttribute('zen-fullscreen-on-landscape')) {
        if (typeof this.requestFullscreen === 'function' && !document.fullscreenElement) {
          void this.requestFullscreen().catch(() => {
            // Fullscreen requires user gesture in most browsers
          });
        }
      }
    } else if (this.orientationLocked) {
      ZenOrientationManager.unlock();
      this.orientationLocked = false;
    }
  }

  private syncLayoutChrome(): void {
    const layoutName = this.getAttribute('layout');
    if (!layoutName) return;

    const layoutDef = ZenLayoutEngine.getLayout(layoutName);
    const title = this.getAttribute('title') || '';

    this.chromeHeader?.remove();
    this.chromeHeader = null;
    this.chromeFooter?.remove();
    this.chromeFooter = null;

    if ((layoutDef && layoutDef.header !== null) || title || this._navbarActions.length > 0) {
      const header = document.createElement('header');
      header.setAttribute('data-zen-page-header', '');
      header.className =
        'sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-[#27272A] bg-white/90 dark:bg-[#09090B]/90 backdrop-blur-md';

      const titleEl = document.createElement('h2');
      titleEl.className = 'text-base font-semibold text-slate-900 dark:text-slate-100 truncate m-0';
      titleEl.textContent = title || String(layoutDef?.header?.props?.['title'] ?? '');
      header.appendChild(titleEl);

      if (this._navbarActions.length > 0) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'flex items-center gap-1 shrink-0';
        for (const action of this._navbarActions) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('aria-label', action.label || action.icon);
          btn.className =
            'min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#18181b] transition-colors cursor-pointer';
          const icon = document.createElement('span');
          icon.className = 'material-symbols-outlined text-[20px]';
          icon.textContent = action.icon;
          btn.appendChild(icon);
          btn.addEventListener('click', () => {
            action.onClick?.();
            if (action.event) {
              this.dispatchEvent(
                new CustomEvent(action.event, { bubbles: true, composed: true, detail: action })
              );
            }
          });
          actionsWrap.appendChild(btn);
        }
        header.appendChild(actionsWrap);
      }

      this.chromeHeader = header;
      this.prepend(header);
    }

    if (layoutDef?.footer?.items?.length) {
      const nav = document.createElement('nav');
      nav.setAttribute('data-zen-page-footer', '');
      nav.className =
        'sticky bottom-0 z-20 flex items-center justify-around border-t border-slate-200 dark:border-[#27272A] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md py-2 pb-[calc(0.5rem+var(--zen-safe-bottom,0px))]';
      for (const item of layoutDef.footer.items) {
        const link = document.createElement('a');
        link.href = item.href;
        link.className =
          'flex flex-col items-center gap-0.5 text-[11px] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 no-underline min-w-[48px]';
        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined text-[20px]';
        icon.textContent = item.icon;
        const label = document.createElement('span');
        label.textContent = item.label;
        link.append(icon, label);
        nav.appendChild(link);
      }
      this.chromeFooter = nav;
      this.append(nav);
    }
  }
}
