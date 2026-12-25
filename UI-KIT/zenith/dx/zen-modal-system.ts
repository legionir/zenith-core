import { ZenBackHandler } from '../mobile/zen-back-handler';
import { ZenHaptics } from '../services/zen-haptics';

export interface ZenSheetDefinition {
  component: string;
  snapPoints?: string[];
  handle?: boolean;
  swipeToClose?: boolean;
  closeOnBackdrop?: boolean;
}

export interface ZenDialogDefinition {
  component: string;
  animation?: 'scale' | 'fade' | 'slide';
  closeOnBackdrop?: boolean;
}

export interface ZenModalSystemConfig {
  sheets?: Record<string, ZenSheetDefinition>;
  dialogs?: Record<string, ZenDialogDefinition>;
}

/**
 * ZenModalSystem - Promise-based sheet/dialog registry with automatic back-button handling
 * and declarative HTML trigger attributes ([zen-sheet], [zen-dialog]).
 */
export class ZenModalSystem {
  private static sheets = new Map<string, ZenSheetDefinition>();
  private static dialogs = new Map<string, ZenDialogDefinition>();
  private static triggersBound = false;

  static configure(config: ZenModalSystemConfig): void {
    Object.entries(config.sheets || {}).forEach(([k, v]) => this.sheets.set(k, v));
    Object.entries(config.dialogs || {}).forEach(([k, v]) => this.dialogs.set(k, v));
    this.bindDeclarativeTriggers();
  }

  static getSheet(name: string): ZenSheetDefinition | undefined {
    return this.sheets.get(name);
  }

  static getDialog(name: string): ZenDialogDefinition | undefined {
    return this.dialogs.get(name);
  }

  static bindDeclarativeTriggers(): void {
    if (typeof document === 'undefined' || this.triggersBound) return;
    this.triggersBound = true;

    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      const sheetTrigger = target?.closest('[zen-sheet]') as HTMLElement | null;
      if (sheetTrigger) {
        const name = sheetTrigger.getAttribute('zen-sheet');
        if (name && this.sheets.has(name)) {
          this.triggerHaptic(sheetTrigger.getAttribute('zen-haptic'));
          const props = this.parseProps(sheetTrigger.getAttribute('zen-sheet-props'));
          void this.openSheet(name, { props });
          return;
        }
      }

      const dialogTrigger = target?.closest('[zen-dialog]') as HTMLElement | null;
      if (dialogTrigger) {
        const name = dialogTrigger.getAttribute('zen-dialog');
        if (name && this.dialogs.has(name)) {
          this.triggerHaptic(dialogTrigger.getAttribute('zen-haptic'));
          const props = this.parseProps(dialogTrigger.getAttribute('zen-dialog-props'));
          void this.openDialog(name, { props });
        }
      }
    });
  }

  private static parseProps(raw: string | null): Record<string, unknown> {
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as unknown;
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  private static triggerHaptic(kind: string | null): void {
    if (!kind) return;
    if (kind === 'light' || kind === 'medium' || kind === 'heavy' || kind === 'success' || kind === 'error' || kind === 'warning') {
      try {
        ZenHaptics.vibrate(kind);
      } catch {
        // Haptics unavailable
      }
    }
  }

  static openSheet<T = unknown>(
    name: string,
    options: { props?: Record<string, unknown> } = {}
  ): Promise<T | undefined> {
    if (typeof document === 'undefined') return Promise.resolve(undefined);
    const def = this.sheets.get(name);
    if (!def) {
      return Promise.reject(new Error(`Sheet "${name}" is not configured in ZenModalSystem.`));
    }

    return new Promise<T | undefined>((resolve) => {
      const sheet = document.createElement('zen-sheet') as HTMLElement & {
        show?: () => void;
        close?: () => void;
      };
      if (def.handle !== false) sheet.setAttribute('handle', '');
      if (def.snapPoints) sheet.setAttribute('snap-points', JSON.stringify(def.snapPoints));

      const content = document.createElement(def.component);
      Object.entries(options.props || {}).forEach(([k, v]) => {
        content.setAttribute(k, typeof v === 'string' ? v : JSON.stringify(v));
      });
      sheet.appendChild(content);
      document.body.appendChild(sheet);

      let settled = false;
      const finish = (result?: T) => {
        if (settled) return;
        settled = true;
        removeBack();
        sheet.remove();
        resolve(result);
      };

      const removeBack = ZenBackHandler.push(() => {
        sheet.close?.();
        finish(undefined);
      });

      sheet.addEventListener('zen-sheet-close', () => finish(undefined), { once: true });
      content.addEventListener(
        'zen-modal-result',
        (ev: Event) => {
          const detail = (ev as CustomEvent<T>).detail;
          sheet.close?.();
          finish(detail);
        },
        { once: true }
      );

      sheet.show?.();
    });
  }

  static openDialog<T = boolean>(
    name: string,
    options: { props?: Record<string, unknown> } = {}
  ): Promise<T | undefined> {
    if (typeof document === 'undefined') return Promise.resolve(undefined);
    const def = this.dialogs.get(name);
    if (!def) {
      return Promise.reject(new Error(`Dialog "${name}" is not configured in ZenModalSystem.`));
    }

    return new Promise<T | undefined>((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.style.cssText =
        'position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,0.55);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;';

      const dialog = document.createElement(def.component);
      Object.entries(options.props || {}).forEach(([k, v]) => {
        dialog.setAttribute(k, typeof v === 'string' ? v : JSON.stringify(v));
      });
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);

      let settled = false;
      const finish = (result?: T) => {
        if (settled) return;
        settled = true;
        removeBack();
        backdrop.remove();
        resolve(result);
      };

      const removeBack = ZenBackHandler.push(() => finish(undefined));

      if (def.closeOnBackdrop !== false) {
        backdrop.addEventListener('click', (e) => {
          if (e.target === backdrop) finish(undefined);
        });
      }

      dialog.addEventListener(
        'zen-modal-result',
        (ev: Event) => finish((ev as CustomEvent<T>).detail),
        { once: true }
      );
      dialog.addEventListener('zen-dialog-close', () => finish(undefined), { once: true });
    });
  }
}
