import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export class ZenAvatar extends ZenBaseElement {
  static get observedAttributes() {
    return ['src', 'name', 'size', 'shape', 'status', 'fallback-color'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  private getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    const first = parts[0][0] || '';
    const last = parts[parts.length - 1][0] || '';
    return (first + last).toUpperCase();
  }

  private getStringHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  }

  private getColorClass(name: string, customColor?: string) {
    if (customColor) {
      return customColor;
    }
    const hash = this.getStringHash(name || 'default');
    const colorCombos = [
      'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20',
      'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
      'bg-rose-500/10 text-rose-300 border border-rose-500/20',
      'bg-sky-500/10 text-sky-400 border border-sky-500/20',
      'bg-amber-500/10 text-amber-300 border border-amber-500/20',
      'bg-violet-500/10 text-violet-300 border border-violet-500/20',
      'bg-teal-500/10 text-teal-300 border border-teal-500/20'
    ];
    return colorCombos[hash % colorCombos.length];
  }

  private render() {
    const src = this.getAttribute('src');
    const name = this.getAttribute('name') || '';
    const size = this.getAttribute('size') || 'md'; // sm, md, lg, xl
    const shape = this.getAttribute('shape') || 'circle'; // circle, square
    const status = this.getAttribute('status'); // online, offline, away, busy
    const customColor = this.getAttribute('fallback-color') || undefined;

    // Dimension classes
    const sizeMap: Record<string, string> = {
      sm: 'w-8 h-8 text-xs',
      md: 'w-10 h-10 text-sm font-semibold',
      lg: 'w-14 h-14 text-lg font-bold',
      xl: 'w-20 h-20 text-2xl font-bold'
    };
    const sizeClass = sizeMap[size] || sizeMap['md'];

    // Shape classes
    const shapeClass = shape === 'square' ? 'rounded-xl' : 'rounded-full';

    // Status classes
    let statusHTML = '';
    if (status) {
      let statusColor = 'bg-slate-400';
      let pulseEffect = '';
      if (status === 'online') {
        statusColor = 'bg-emerald-500';
        pulseEffect = '<span class="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>';
      } else if (status === 'offline') {
        statusColor = 'bg-[#3F3F46] border border-[#27272A]';
      } else if (status === 'away') {
        statusColor = 'bg-amber-500';
      } else if (status === 'busy') {
        statusColor = 'bg-rose-500';
      }

      // Sizing of status dot based on avatar size
      let dotSize = 'w-2.5 h-2.5';
      if (size === 'sm') dotSize = 'w-2 h-2';
      if (size === 'lg') dotSize = 'w-3.5 h-3.5';
      if (size === 'xl') dotSize = 'w-4.5 h-4.5';

      statusHTML = `
        <span class="absolute bottom-0 right-0 block ${dotSize} rounded-full ring-2 ring-[#09090B] flex items-center justify-center">
          ${pulseEffect}
          <span class="relative block ${dotSize} rounded-full ${statusColor}"></span>
        </span>
      `;
    }

    // Inner content (image or fallback initials)
    let innerContent = '';
    const colorClass = this.getColorClass(name, customColor);

    const safeSrc = sanitizeUrl(src, '');
    const safeName = escapeHtml(name);
    const safeInitials = escapeHtml(this.getInitials(name));

    if (safeSrc) {
      innerContent = `
        <img 
          src="${escapeHtml(safeSrc)}" 
          alt="${safeName}" 
          class="zen-avatar-img w-full h-full object-cover ${shapeClass} transition-opacity duration-300 opacity-0" 
          referrerpolicy="no-referrer"
        />
        <div style="display: none;" class="zen-avatar-fallback w-full h-full items-center justify-center font-sans tracking-wider ${shapeClass} ${colorClass}">
          ${safeInitials}
        </div>
      `;
    } else {
      innerContent = `
        <div class="w-full h-full flex items-center justify-center font-sans tracking-wider ${shapeClass} ${colorClass}">
          ${safeInitials}
        </div>
      `;
    }

    this.style.display = 'inline-block';
    this.innerHTML = `
      <div class="relative ${sizeClass} select-none" dir="ltr">
        <div class="w-full h-full overflow-hidden ${shapeClass} border border-[#27272A]/40 flex items-center justify-center bg-[#18181B] group hover:border-[#3F3F46] transition-colors duration-200">
          ${innerContent}
        </div>
        ${statusHTML}
      </div>
    `;

    const imgEl = this.querySelector<HTMLImageElement>('.zen-avatar-img');
    const fallbackEl = this.querySelector<HTMLElement>('.zen-avatar-fallback');
    if (imgEl && fallbackEl) {
      imgEl.addEventListener('load', () => {
        imgEl.classList.remove('opacity-0');
      });
      imgEl.addEventListener('error', () => {
        imgEl.style.display = 'none';
        fallbackEl.style.display = 'flex';
      });
    }
  }
}
