import { ZenBaseElement } from './base-element';
export class ZenBadge extends ZenBaseElement {
  static get observedAttributes() {
    return ['variant', 'size', 'shape', 'pulse', 'dot'];
  }

  private _pulseEl: HTMLElement | null = null;
  private _initialized = false;

  connectedCallback() {
    this._initialized = true;
    this.dir = 'rtl';
    this.render();
  }

  attributeChangedCallback() {
    if (this._initialized) {
      this.render();
    }
  }

  private render() {
    const variant = this.getAttribute('variant') || 'default';
    const size = this.getAttribute('size') || 'md';
    const shape = this.getAttribute('shape') || 'pill';
    const pulse = this.hasAttribute('pulse');
    const isDot = this.hasAttribute('dot');

    const colorMap: Record<string, string> = {
      default: 'bg-[#27272A]/80 text-slate-350 border-slate-700/60',
      primary: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      destructive: 'bg-rose-500/10 text-rose-450 border-rose-500/20',
      info: 'bg-sky-500/10 text-sky-450 border-sky-500/20'
    };

    const ringColorMap: Record<string, string> = {
      default: 'bg-slate-400',
      primary: 'bg-indigo-400',
      success: 'bg-emerald-400',
      warning: 'bg-amber-400',
      destructive: 'bg-rose-400',
      info: 'bg-sky-400'
    };

    const colorClass = colorMap[variant] || colorMap['default'];
    const ringClass = ringColorMap[variant] || ringColorMap['default'];

    let sizeClass = '';
    if (isDot) {
      sizeClass = size === 'sm' ? 'w-1.5 h-1.5' : size === 'lg' ? 'w-3 h-3' : 'w-2 h-2';
    } else {
      if (size === 'sm') {
        sizeClass = 'px-1.5 py-0.5 text-[10px]';
      } else if (size === 'lg') {
        sizeClass = 'px-3 py-1 text-xs font-semibold';
      } else {
        sizeClass = 'px-2 py-0.5 text-[11px] font-medium';
      }
    }

    const shapeClass = isDot ? 'rounded-full' : (shape === 'rounded' ? 'rounded' : 'rounded-full');

    const baseClasses = ['inline-flex', 'items-center', 'justify-center', 'font-sans', 'border', 'tracking-wide', 'shadow-sm', 'relative', 'align-middle'];
    
    this.className = [...baseClasses, ...colorClass.split(' '), ...sizeClass.split(' '), ...shapeClass.split(' ')].join(' ');

    if (isDot) {
      this.style.color = 'transparent';
    } else {
      this.style.color = '';
    }

    if (pulse) {
      if (!this._pulseEl) {
        this._pulseEl = document.createElement('span');
        this.appendChild(this._pulseEl);
      }
      if (isDot) {
        this._pulseEl.className = `animate-ping absolute inset-0 rounded-full ${ringClass} opacity-75`;
        this._pulseEl.innerHTML = '';
      } else {
        this._pulseEl.className = 'absolute -top-0.5 -right-0.5 flex h-2 w-2';
        const ping = document.createElement('span');
        ping.className = `animate-ping absolute inline-flex h-full w-full rounded-full ${ringClass} opacity-75`;
        const dot = document.createElement('span');
        dot.className = `relative inline-flex rounded-full h-2 w-2 ${ringClass}`;
        this._pulseEl.replaceChildren(ping, dot);
      }
    } else {
      if (this._pulseEl) {
        this._pulseEl.remove();
        this._pulseEl = null;
      }
    }
  }
}


