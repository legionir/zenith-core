import { ZenBaseElement } from './base-element';
export class ZenButton extends ZenBaseElement {
  connectedCallback() {
    const variant = this.getAttribute('variant') || 'default';
    const size = this.getAttribute('size') || 'md';
    const icon = this.getAttribute('icon');
    const loading = this.hasAttribute('loading');

    const baseClasses = "flex items-center justify-center font-medium rounded transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#09090B] disabled:opacity-50 disabled:cursor-not-allowed";
    
    let variantClasses = "";
    if (variant === 'primary') {
      variantClasses = "bg-indigo-600 hover:bg-indigo-500 text-white focus:ring-indigo-500 shadow-lg shadow-indigo-500/20 text-sm";
    } else if (variant === 'ghost') {
      variantClasses = "bg-transparent hover:bg-[#27272A] text-slate-300 focus:ring-slate-500 text-sm";
    } else if (variant === 'destructive') {
      variantClasses = "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 focus:ring-red-500 text-sm";
    } else {
      variantClasses = "bg-[#27272A] hover:bg-[#3F3F46] text-slate-100 border border-[#3F3F46] focus:ring-slate-500 text-sm";
    }

    let sizeClasses = "px-4 py-2 text-sm";
    if (size === 'lg') sizeClasses = "px-6 py-3 text-base";
    if (size === 'sm') sizeClasses = "px-3 py-1.5 text-xs";
    if (size === 'icon') sizeClasses = "p-2 rounded-full";

    // Adding ripple directive explicitly if missing 
    if (!this.hasAttribute('zen-ripple') && variant !== 'ghost') {
      this.setAttribute('zen-ripple', '');
    }

    const existingNodes = Array.from(this.childNodes);
    const btn = document.createElement('button');
    btn.type = (this.getAttribute('type') as 'button' | 'submit' | 'reset') || 'button';
    btn.className = `w-full h-full ${baseClasses} ${variantClasses} ${sizeClasses}`;
    if (this.hasAttribute('disabled') || loading) {
      btn.disabled = true;
    }

    if (loading) {
      const spinner = document.createElement('span');
      spinner.className = 'animate-spin h-5 w-5 mr-2 border-t-2 border-b-2 border-current rounded-full';
      spinner.setAttribute('aria-hidden', 'true');
      btn.appendChild(spinner);
    } else {
      if (icon) {
        const iconSpan = document.createElement('span');
        iconSpan.className = 'material-icons mr-2 text-[1.2em] leading-none';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.textContent = icon;
        btn.appendChild(iconSpan);
      }
      existingNodes.forEach((n) => btn.appendChild(n));
    }

    this.replaceChildren(btn);
  }
}
