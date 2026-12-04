import { effect, signal, type Signal } from '@zenith/state';

export interface PermissionState {
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
}

export interface PermissionManagerOptions {
  superAdminRole?: string;
}

const registry = new Map<string, PermissionManager>();

export class PermissionManager {
  readonly signal: Signal<PermissionState>;
  private readonly superAdminRole: string;

  constructor(options: PermissionManagerOptions = {}) {
    this.superAdminRole = options.superAdminRole ?? 'super-admin';
    this.signal = signal<PermissionState>({
      roles: [],
      permissions: [],
      isSuperAdmin: false,
    });
  }

  setUserAccess(roles: string[] = [], permissions: string[] = []): void {
    const cleanRoles = Array.isArray(roles) ? [...roles] : [];
    const cleanPerms = Array.isArray(permissions) ? [...permissions] : [];
    const isSuperAdmin = cleanRoles.includes(this.superAdminRole);
    this.signal.set({
      roles: cleanRoles,
      permissions: cleanPerms,
      isSuperAdmin,
    });
  }

  clear(): void {
    this.signal.set({
      roles: [],
      permissions: [],
      isSuperAdmin: false,
    });
  }

  can(expr: string): boolean {
    const st = this.signal.get();
    if (st.isSuperAdmin) return true;
    return evaluateAccessExpr(expr, st.permissions);
  }

  hasRole(expr: string): boolean {
    const st = this.signal.get();
    if (st.isSuperAdmin) return true;
    return evaluateAccessExpr(expr, st.roles);
  }
}

function evaluateAccessExpr(expr: string, held: string[]): boolean {
  const trimmed = String(expr ?? '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('any:')) {
    const list = trimmed
      .slice(4)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return list.some((item) => held.includes(item));
  }
  if (trimmed.startsWith('all:')) {
    const list = trimmed
      .slice(4)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return list.length > 0 && list.every((item) => held.includes(item));
  }
  return held.includes(trimmed);
}

export function createPermissionManager(
  name = 'default',
  options?: PermissionManagerOptions,
): PermissionManager {
  let pm = registry.get(name);
  if (!pm || options?.superAdminRole) {
    pm = new PermissionManager(options);
    registry.set(name, pm);
  }
  return pm;
}

export function getPermissionManager(name = 'default'): PermissionManager {
  let pm = registry.get(name);
  if (!pm) {
    pm = new PermissionManager();
    registry.set(name, pm);
  }
  return pm;
}

export function createGuard(
  expr: string,
  type: 'permission' | 'role' = 'permission',
  managerName = 'default',
): () => boolean {
  return () => {
    const pm = getPermissionManager(managerName);
    return type === 'role' ? pm.hasRole(expr) : pm.can(expr);
  };
}

function wireAccessDirective(
  el: Element,
  _expr: string,
  check: () => boolean,
): () => void {
  const htmlEl = el as HTMLElement;
  const fallbackTpl = el.querySelector('template[zen-fallback]') as HTMLTemplateElement | null;
  let originalNodes: Node[] | null = null;
  let fallbackContainer: HTMLElement | null = null;
  const origDisplay = htmlEl.style.display;

  if (fallbackTpl) {
    originalNodes = [];
    for (const child of Array.from(el.childNodes)) {
      if (child !== fallbackTpl) {
        originalNodes.push(child);
      }
    }
    fallbackTpl.remove();

    let showingAllowed: boolean | null = null;
    const stop = effect(() => {
      const allowed = check();
      if (allowed && showingAllowed !== true) {
        if (fallbackContainer && fallbackContainer.parentNode === el) {
          fallbackContainer.remove();
        }
        el.textContent = '';
        for (const n of originalNodes!) {
          el.appendChild(n);
        }
        htmlEl.style.display = origDisplay;
        showingAllowed = true;
      } else if (!allowed && showingAllowed !== false) {
        for (const n of originalNodes!) {
          if (n.parentNode === el) el.removeChild(n);
        }
        if (!fallbackContainer) {
          fallbackContainer = document.createElement('div');
          fallbackContainer.style.display = 'contents';
          fallbackContainer.appendChild(fallbackTpl.content.cloneNode(true));
        }
        el.appendChild(fallbackContainer);
        htmlEl.style.display = origDisplay;
        showingAllowed = false;
      }
    });
    return stop;
  }

  // No fallback template: mount/unmount element in DOM via comment anchor
  const anchor = document.createComment('zen-access');
  const parent = el.parentNode;
  if (parent) {
    parent.insertBefore(anchor, el);
  }
  let mounted = true;

  const stop = effect(() => {
    const allowed = check();
    if (allowed && !mounted) {
      if (anchor.parentNode) {
        anchor.parentNode.insertBefore(htmlEl, anchor);
      }
      mounted = true;
    } else if (!allowed && mounted) {
      if (htmlEl.parentNode) {
        htmlEl.parentNode.removeChild(htmlEl);
      }
      mounted = false;
    }
  });

  return () => {
    stop();
    if (!mounted && anchor.parentNode) {
      anchor.parentNode.insertBefore(htmlEl, anchor);
    }
    if (anchor.parentNode) anchor.parentNode.removeChild(anchor);
  };
}

export function processPermission(
  el: Element,
  expr: string,
  managerName = 'default',
): () => void {
  const pm = getPermissionManager(managerName);
  return wireAccessDirective(el, expr, () => pm.can(expr));
}

export function processRole(
  el: Element,
  expr: string,
  managerName = 'default',
): () => void {
  const pm = getPermissionManager(managerName);
  return wireAccessDirective(el, expr, () => pm.hasRole(expr));
}

export default {
  PermissionManager,
  createPermissionManager,
  getPermissionManager,
  createGuard,
  processPermission,
  processRole,
};
