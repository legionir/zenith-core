import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenStatCard extends ZenBaseElement {
  static get observedAttributes() {
    return ['label', 'value', 'change', 'change-type', 'icon', 'icon-color', 'trend-label'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const label = this.getAttribute('label') || 'شاخص کلیدی';
    const value = this.getAttribute('value') || '۰';
    const change = this.getAttribute('change') || '';
    const changeType = this.getAttribute('change-type') || 'neutral'; // 'increase' | 'decrease' | 'neutral'
    const icon = this.getAttribute('icon') || '';
    const iconColor = this.getAttribute('icon-color') || 'default';
    const trendLabel = this.getAttribute('trend-label') || '';

    // Icon Accent Colors Map
    const colorMap: Record<string, string> = {
      indigo: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
      emerald: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
      rose: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
      sky: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
      amber: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      default: 'bg-[#27272A]/40 text-slate-300 border border-[#27272A]'
    };

    const colorClass = colorMap[iconColor] || colorMap['default'];

    // Change Type Badge Styles and Icons
    const safeChange = escapeHtml(change);
    let changeBadgeHTML = '';
    if (change) {
      if (changeType === 'increase') {
        changeBadgeHTML = `
          <span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono" dir="ltr">
            <span class="material-icons text-[12px]" aria-hidden="true">arrow_upward</span>
            <span>${safeChange}</span>
          </span>
        `;
      } else if (changeType === 'decrease') {
        changeBadgeHTML = `
          <span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono" dir="ltr">
            <span class="material-icons text-[12px]" aria-hidden="true">arrow_downward</span>
            <span>${safeChange}</span>
          </span>
        `;
      } else {
        changeBadgeHTML = `
          <span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20 font-mono" dir="ltr">
            <span>${safeChange}</span>
          </span>
        `;
      }
    }

    this.innerHTML = `
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-5 hover:border-slate-700/60 transition-all flex flex-col justify-between w-full relative group shadow-sm hover:shadow-indigo-500/5 select-none text-right font-sans" dir="rtl">
        <!-- Top Row with Label and Icon -->
        <div class="flex items-center justify-between gap-3 mb-4">
          <span class="text-xs font-medium text-slate-400 group-hover:text-slate-200 transition-colors">${escapeHtml(label)}</span>
          
          ${icon ? `
            <div class="w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105 duration-300 ${colorClass}">
              <span class="material-icons text-[18px]" aria-hidden="true">${escapeHtml(icon)}</span>
            </div>
          ` : ''}
        </div>

        <!-- Metric Value Section -->
        <div class="space-y-1.5">
          <div class="text-2xl font-bold font-mono tracking-tight text-white flex items-baseline gap-1.5">
            <span>${escapeHtml(value)}</span>
          </div>

          <!-- Trend Footer Info -->
          ${change || trendLabel ? `
            <div class="flex items-center gap-2 flex-wrap pt-1 text-[11px] text-slate-500 font-medium">
              ${changeBadgeHTML}
              ${trendLabel ? `<span class="text-slate-500">${escapeHtml(trendLabel)}</span>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }
}
