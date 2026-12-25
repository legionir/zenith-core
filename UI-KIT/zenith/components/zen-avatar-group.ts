import { ZenBaseElement, sanitizeUrl } from './base-element';

export interface ZenAvatarGroupMember {
  readonly name: string;
  readonly src?: string;
}

const PALETTE = ['#4f46e5', '#0d9488', '#d97706', '#dc2626', '#7c3aed', '#0284c7'];

/**
 * <zen-avatar-group> - Stacked avatar group with max visible count,
 * overflow counter (+N), and accessible name tooltips.
 */
export class ZenAvatarGroup extends ZenBaseElement {
  static observedAttributes = ['max', 'size'];

  private _members: ZenAvatarGroupMember[] = [];

  get members(): ZenAvatarGroupMember[] {
    return this._members;
  }

  set members(list: ZenAvatarGroupMember[]) {
    this._members = Array.isArray(list) ? list : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    this.render();
  }

  attributeChangedCallback(): void {
    this.render();
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'inline-flex';
    this.setAttribute('role', 'group');
    this.setAttribute('aria-label', 'گروه کاربران');

    const max = Math.max(1, Number(this.getAttribute('max')) || 4);
    const size = Math.max(24, Number(this.getAttribute('size')) || 36);
    const visible = this._members.slice(0, max);
    const overflow = Math.max(0, this._members.length - visible.length);

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:inline-flex;align-items:center;';

    visible.forEach((member, idx) => {
      const circle = document.createElement('div');
      circle.title = member.name;
      circle.setAttribute('aria-label', member.name);
      circle.style.cssText = [
        `width:${size}px`,
        `height:${size}px`,
        'border-radius:999px',
        'overflow:hidden',
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'font-size:12px',
        'font-weight:600',
        'color:#fff',
        `background:${PALETTE[idx % PALETTE.length]}`,
        'border:2px solid var(--zen-surface, #ffffff)',
        idx === 0 ? 'margin-inline-start:0' : `margin-inline-start:-${Math.round(size * 0.28)}px`,
        'flex-shrink:0',
      ].join(';');

      const safeSrc = member.src ? sanitizeUrl(member.src, '') : '';
      if (safeSrc) {
        const img = document.createElement('img');
        img.src = safeSrc;
        img.alt = member.name;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
        circle.appendChild(img);
      } else {
        const initials = member.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0] || '')
          .join('');
        circle.textContent = initials || '?';
      }
      wrap.appendChild(circle);
    });

    if (overflow > 0) {
      const more = document.createElement('div');
      more.textContent = `+${overflow}`;
      more.dir = 'ltr';
      more.title = `${overflow} نفر دیگر`;
      more.style.cssText = [
        `width:${size}px`,
        `height:${size}px`,
        'border-radius:999px',
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'font-size:11px',
        'font-weight:700',
        'font-variant-numeric:tabular-nums',
        'background:var(--zen-border, #e2e8f0)',
        'color:var(--zen-text, #0f172a)',
        'border:2px solid var(--zen-surface, #ffffff)',
        `margin-inline-start:-${Math.round(size * 0.28)}px`,
        'flex-shrink:0',
      ].join(';');
      wrap.appendChild(more);
    }

    this.replaceChildren(wrap);
  }
}
