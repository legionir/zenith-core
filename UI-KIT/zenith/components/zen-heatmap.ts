import { ZenBaseElement, escapeHtml } from './base-element';
export interface HeatmapItem {
  date: string | Date;
  value: number;
}

export class ZenHeatmap extends ZenBaseElement {
  static get observedAttributes() {
    return ['weeks', 'locale', 'color', 'tooltip'];
  }

  private _initialized = false;
  private _data: HeatmapItem[] = [];
  private _resizeObserver: ResizeObserver | null = null;
  private _wrapperEl!: HTMLDivElement;

  get data(): HeatmapItem[] {
    return this._data;
  }

  set data(val: HeatmapItem[]) {
    if (Array.isArray(val)) {
      this._data = val;
      this.render();
    }
  }

  connectedCallback() {
    this._initialized = true;
    this.style.display = 'block';
    this.style.width = '100%';

    this.innerHTML = `
      <div class="zen-heatmap-wrapper w-full relative overflow-visible">
        <div class="zen-heatmap-scroll-container w-full overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          <div class="zen-heatmap-svg-container min-w-[760px] select-none py-1 overflow-visible"></div>
        </div>
        <div class="zen-heatmap-tooltip hidden absolute z-50 bg-slate-900/95 dark:bg-zinc-950/95 border border-slate-700/50 text-slate-100 rounded px-2.5 py-1.5 shadow-xl text-xs pointer-events-none transition-all duration-150 backdrop-blur-md"></div>
      </div>
    `;

    this._wrapperEl = this.querySelector('.zen-heatmap-svg-container') as HTMLDivElement;
    
    // Delegation of hover tooltips for ultimate grid efficiency
    const tooltipEl = this.querySelector('.zen-heatmap-tooltip') as HTMLDivElement;
    const scrollContainer = this.querySelector('.zen-heatmap-scroll-container') as HTMLDivElement;

    scrollContainer.addEventListener('mouseover', (e: MouseEvent) => {
      const target = e.target as SVGElement;
      if (this.hasAttribute('tooltip') && target && target.tagName === 'rect' && target.hasAttribute('data-date-formatted')) {
        const val = target.getAttribute('data-value') || '۰';
        const formattedDate = target.getAttribute('data-date-formatted') || '';
        
        tooltipEl.innerHTML = `
          <div class="text-[10px] text-slate-400 font-sans font-medium" dir="rtl">${escapeHtml(formattedDate)}</div>
          <div class="text-xs font-semibold text-slate-100 font-sans mt-0.5" dir="rtl">${escapeHtml(val)} فعالیت</div>
        `;
        
        tooltipEl.classList.remove('hidden');

        const rect = target.getBoundingClientRect();
        const containerRect = scrollContainer.getBoundingClientRect();
        
        // Calculate scroll offset-safe coords
        const left = rect.left - containerRect.left + scrollContainer.scrollLeft + rect.width / 2;
        const top = rect.top - containerRect.top - 46;

        tooltipEl.style.left = `${left}px`;
        tooltipEl.style.top = `${top}px`;
        tooltipEl.style.transform = 'translateX(-50%)';
      }
    });

    scrollContainer.addEventListener('mouseout', (e: MouseEvent) => {
      const target = e.target as SVGElement;
      if (target && target.tagName === 'rect') {
        tooltipEl.classList.add('hidden');
      }
    });

    this._resizeObserver = new ResizeObserver(() => {
      this.render();
    });
    this._resizeObserver.observe(this);

    this.render();
  }

  disconnectedCallback() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
  }

  attributeChangedCallback() {
    if (this._initialized) {
      this.render();
    }
  }

  private getLocalYMD(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const rDay = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${rDay}`;
  }

  private render() {
    if (!this._initialized || !this._wrapperEl) return;

    const weeksAttr = this.getAttribute('weeks') || '52';
    const weeks = parseInt(weeksAttr, 10) || 52;
    const locale = this.getAttribute('locale') || 'fa';
    const isRtl = locale === 'fa';
    const baseColor = escapeHtml(this.getAttribute('color') || '#10b981'); // Default: emerald green

    // Build hashmap of input values for super fast O(1) lookup
    const dataMap = new Map<string, number>();
    let maxVal = 1;

    this._data.forEach(item => {
      if (!item.date) return;
      const dObj = item.date instanceof Date ? item.date : new Date(item.date);
      if (isNaN(dObj.getTime())) return;
      
      const key = this.getLocalYMD(dObj);
      const val = parseFloat(String(item.value)) || 0;
      dataMap.set(key, val);
      if (val > maxVal) {
        maxVal = val;
      }
    });

    // Grid details
    const cellSize = 11;
    const gap = 3;
    const topPadding = 22; // For months legend
    const bottomPadding = 25; // For legends on bottom
    const gridHeight = 7 * (cellSize + gap);
    const height = topPadding + gridHeight + bottomPadding;

    const labelAreaWidth = 45;
    const totalGridWidth = weeks * (cellSize + gap);
    const width = totalGridWidth + labelAreaWidth;

    const today = new Date();
    // Align grid: find final Sunday/Friday end boundary
    let daysToWeekEnd = 0;
    if (isRtl) {
      // Persian: Week starts on Saturday (0), ends on Friday (6)
      // JS: Sunday (0) to Saturday (6). Map ending Friday:
      daysToWeekEnd = (12 - today.getDay()) % 7;
    } else {
      // English: Week starts on Sunday (0), ends on Saturday (6)
      daysToWeekEnd = (6 - today.getDay()) % 7;
    }

    const endDate = new Date(today.getTime() + daysToWeekEnd * 24 * 60 * 60 * 1000);
    const startDate = new Date(endDate.getTime() - (weeks * 7 - 1) * 24 * 60 * 60 * 1000);

    // Let's draw SVG
    let svgContent = `<svg width="${width}" height="${height}" class="overflow-visible font-sans" dir="${isRtl ? 'rtl' : 'ltr'}">`;

    // Weekday Labels config
    const faDayLbls = ['شنبه', 'ی', 'دوشنبه', 'چ', 'چهارشنبه', 'پ', 'جمعه'];
    const enDayLbls = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayLbls = isRtl ? faDayLbls : enDayLbls;

    // 1. Draw Weekday labels
    const textAnchor = isRtl ? 'start' : 'end';
    const labelX = isRtl ? totalGridWidth + 8 : labelAreaWidth - 8;

    dayLbls.forEach((lbl, index) => {
      // Skip mid days for Github-style look
      if (index % 2 !== 0 && weeks > 15) return;
      const labelY = topPadding + index * (cellSize + gap) + cellSize / 2 + 3.5;
      svgContent += `
        <text x="${labelX}" y="${labelY}" 
              text-anchor="${textAnchor}" 
              class="text-[9px] fill-slate-400 dark:fill-slate-500 font-sans font-medium">
          ${escapeHtml(lbl)}
        </text>
      `;
    });

    // Gregorian calendar Month labels in Persian or English
    const monthsLocale = isRtl ? 'fa-IR' : 'en-US';
    const monthFormatter = new Intl.DateTimeFormat(monthsLocale, { month: 'short' });
    
    let cellRectsStr = '';
    const monthsRecorded = new Set<string>();

    for (let c = 0; c < weeks; c++) {
      const weekStartDate = new Date(startDate.getTime() + c * 7 * 24 * 60 * 60 * 1000);
      
      // Add month label if it changes
      const mLabel = monthFormatter.format(weekStartDate);
      const mKey = `${weekStartDate.getFullYear()}-${weekStartDate.getMonth()}`;
      
      if (!monthsRecorded.has(mKey) && c > 0 && c < weeks - 1) {
        monthsRecorded.add(mKey);
        const colStartX = isRtl ? (weeks - 1 - c) * (cellSize + gap) + (isRtl ? 0 : labelAreaWidth) : c * (cellSize + gap) + (isRtl ? 0 : labelAreaWidth);
        
        svgContent += `
          <text x="${colStartX}" y="12" 
                text-anchor="middle" 
                class="text-[9px] fill-slate-400 dark:fill-slate-500 font-sans font-medium">
            ${escapeHtml(mLabel)}
          </text>
        `;
      }

      for (let r = 0; r < 7; r++) {
        const offsetDays = c * 7 + r;
        const currentCellDate = new Date(startDate.getTime() + offsetDays * 24 * 60 * 60 * 1000);
        
        // Prevent drawing dates in the future
        if (currentCellDate.getTime() > today.getTime() + 24 * 60 * 60 * 1000) {
          continue;
        }

        const dateKey = this.getLocalYMD(currentCellDate);
        const val = dataMap.get(dateKey) || 0;

        // Classify Intensity (0 to 4)
        let level = 0;
        if (val > 0) {
          const ratio = val / maxVal;
          if (ratio <= 0.25) level = 1;
          else if (ratio <= 0.5) level = 2;
          else if (ratio <= 0.75) level = 3;
          else level = 4;
        }

        // Horizontal coordinate matches alignment flow
        const xCoord = isRtl ? (weeks - 1 - c) * (cellSize + gap) : c * (cellSize + gap) + labelAreaWidth;
        const yCoord = topPadding + r * (cellSize + gap);

        // Styling based on level
        let fill = 'rgba(148, 163, 184, 0.08)'; // empty tile light/dark mode unified
        let opacity = '1';

        if (level > 0) {
          fill = baseColor;
          opacity = String(0.2 + (level * 0.2));
        }

        const formattedDate = new Intl.DateTimeFormat(isRtl ? 'fa-IR' : 'en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }).format(currentCellDate);

        cellRectsStr += `
          <rect x="${xCoord}" y="${yCoord}" 
                width="${cellSize}" height="${cellSize}" 
                rx="2" 
                fill="${fill}" 
                opacity="${opacity}"
                data-date="${dateKey}"
                data-value="${escapeHtml(String(isRtl ? val.toLocaleString('fa-IR') : val))}"
                data-date-formatted="${escapeHtml(formattedDate)}"
                class="transition-all duration-100 hover:scale-110 cursor-pointer origin-center hover:stroke-slate-400/50 dark:hover:stroke-slate-500/50 hover:stroke-[1px]" />
        `;
      }
    }

    svgContent += cellRectsStr;

    // 3. Draw Legend in footer
    const legendLabel = isRtl ? 'فعالیت کمتر' : 'Less';
    const legendLabelMore = isRtl ? 'بیشتر' : 'More';
    const legendXStart = isRtl ? 10 : width - labelAreaWidth - 110;
    const legendY = height - 12;

    svgContent += `
      <g transform="translate(${legendXStart}, ${legendY})">
        <text class="text-[9px] fill-slate-400 dark:fill-slate-500 font-sans font-medium" 
              x="-6" y="8" text-anchor="${isRtl ? 'start' : 'end'}">
          ${legendLabel}
        </text>
    `;

    // Draw little colored blocks for dynamic legend
    const legendGaps = 4;
    const spacing = 15;
    for (let i = 0; i < 5; i++) {
      const fill = i === 0 ? 'rgba(148, 163, 184, 0.08)' : baseColor;
      const opacity = i === 0 ? '1' : String(0.2 + (i * 0.2));
      const rectX = isRtl ? legendGaps + (4 - i) * spacing : legendGaps + i * spacing;
      
      svgContent += `
        <rect x="${rectX}" y="0" width="${cellSize}" height="${cellSize}" rx="1.5" fill="${fill}" opacity="${opacity}" />
      `;
    }

    const moreTextX = isRtl ? legendGaps + 5 * spacing + 12 : legendGaps + 5 * spacing - 4;
    svgContent += `
        <text class="text-[9px] fill-slate-400 dark:fill-slate-500 font-sans font-medium" 
              x="${moreTextX}" y="8" text-anchor="start">
          ${legendLabelMore}
        </text>
      </g>
    `;

    svgContent += `</svg>`;
    this._wrapperEl.innerHTML = svgContent;
  }
}
