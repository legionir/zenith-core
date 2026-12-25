import { ZenBaseElement, escapeHtml } from './base-element';
export interface ChartDataset {
  label: string;
  data: number[];
  color?: string;
  dashed?: boolean;
  colorPalette?: string[];
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartOptions {
  yAxis?: {
    format?: (v: number) => string;
  };
  tooltip?: {
    format?: (v: number) => string;
  };
}

export class ZenChart extends ZenBaseElement {
  static get observedAttributes() {
    return ['type', 'height', 'rtl', 'theme', 'animate', 'stacked', 'donut', 'legend'];
  }

  private _initialized = false;
  private _data: ChartData = {
    labels: ['۱', '۲', '۳', '۴', '۵', '۶', '۷'],
    datasets: [
      {
        label: 'شاخص نمونه',
        data: [12, 19, 3, 5, 2, 3, 10],
        color: '#6366f1'
      }
    ]
  };
  private _options: ChartOptions = {
    yAxis: {},
    tooltip: {}
  };

  private _resizeObserver: ResizeObserver | null = null;
  private _containerEl!: HTMLDivElement;
  private _tooltipEl!: HTMLDivElement;

  get data(): ChartData {
    return this._data;
  }

  set data(val: ChartData) {
    this._data = val;
    this.render();
  }

  get options(): ChartOptions {
    return this._options;
  }

  set options(val: ChartOptions) {
    this._options = { ...this._options, ...val };
    this.render();
  }

  connectedCallback() {
    this._initialized = true;
    this.style.display = 'block';
    this.style.width = '100%';
    
    // Create skeleton containers
    this.innerHTML = `
      <div class="zen-chart-container relative w-full h-full font-sans select-none" dir="rtl">
        <div class="zen-chart-canvas-wrapper w-full h-full"></div>
        <div class="zen-chart-legend flex flex-wrap gap-4 mt-3 justify-center text-xs"></div>
        <div class="zen-chart-tooltip absolute hidden pointer-events-none z-30 bg-slate-900/95 dark:bg-slate-950/95 border border-slate-700/50 dark:border-slate-800/80 rounded-xl px-3.5 py-2.5 text-right font-sans text-xs text-slate-200 shadow-xl backdrop-blur transition-all duration-150 whitespace-nowrap min-w-[120px]"></div>
      </div>
    `;

    this._containerEl = this.querySelector('.zen-chart-container') as HTMLDivElement;
    this._tooltipEl = this.querySelector('.zen-chart-tooltip') as HTMLDivElement;

    // Responsive listening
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

  private getThemeColor(): 'dark' | 'light' {
    const attrTheme = this.getAttribute('theme');
    if (attrTheme === 'dark' || attrTheme === 'light') {
      return attrTheme;
    }
    // Auto theme check
    if (typeof document === 'undefined') return 'dark';
    const isDark =
      document.documentElement.classList.contains('dark') ||
      document.body.classList.contains('dark') ||
      (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    return isDark ? 'dark' : 'light';
  }

  private render() {
    if (!this._initialized) return;

    const wrapper = this.querySelector('.zen-chart-canvas-wrapper') as HTMLDivElement;
    const legendEl = this.querySelector('.zen-chart-legend') as HTMLDivElement;

    if (!wrapper) return;

    const type = this.getAttribute('type') || 'line';
    const heightAttr = this.getAttribute('height') || '300';
    const isRtl = this.hasAttribute('rtl');
    const isDonut = this.hasAttribute('donut');
    const showLegend = this.hasAttribute('legend');
    const isAnimate = this.hasAttribute('animate');
    const isStacked = this.hasAttribute('stacked');

    const heightVal = parseInt(heightAttr, 10);
    wrapper.style.height = `${heightVal}px`;

    const width = wrapper.clientWidth || 400;
    const height = heightVal || 300;

    const theme = this.getThemeColor();
    const colors = {
      text: theme === 'dark' ? '#94a3b8' : '#64748b',
      grid: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
      axis: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
    };

    // Calculate margins
    const padding = {
      top: 25,
      right: isRtl ? 55 : 25,
      bottom: 35,
      left: isRtl ? 25 : 55
    };

    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;

    // Validate data
    if (!this._data || !this._data.datasets || this._data.datasets.length === 0) {
      wrapper.innerHTML = `<div class="flex items-center justify-center h-full text-slate-500 text-sm">هیچ داده‌ای فرستاده نشده است</div>`;
      legendEl.innerHTML = '';
      return;
    }

    const labels = this._data.labels || [];
    const datasets = this._data.datasets;

    // Render Legend
    if (showLegend) {
      legendEl.className = "zen-chart-legend flex flex-wrap gap-4 mt-3 justify-center text-xs";
      legendEl.innerHTML = datasets.map((ds: ChartDataset, idx: number) => `
        <div class="flex items-center gap-1.5 text-slate-400 dark:text-slate-300 font-sans cursor-pointer select-none" data-index="${idx}">
          <span class="w-3 h-3 rounded-full border border-black/5" style="background-color: ${escapeHtml(ds.color || '#6366f1')}"></span>
          <span>${escapeHtml(ds.label || '')}</span>
        </div>
      `).join('');
    } else {
      legendEl.innerHTML = '';
    }

    // Pie chart / Donut layout is totally different (radial)
    if (type === 'pie') {
      this.renderPieChart(wrapper, width, height, datasets[0], isDonut);
      return;
    }

    // Line / Bar Chart Y Bounds
    let minY = 0;
    let maxY = 10;

    if (isStacked && type === 'bar') {
      // For stacked bar chart, calculate max cumulative sum per label index
      const maxSums = labels.map((_: string, idx: number) => {
        let sum = 0;
        datasets.forEach((ds: ChartDataset) => {
          sum += (ds.data[idx] || 0);
        });
        return sum;
      });
      maxY = Math.max(...maxSums, 10);
    } else {
      // Find min & max across all datasets
      const allVals: number[] = [];
      datasets.forEach((ds: ChartDataset) => {
        if (ds.data) allVals.push(...ds.data);
      });
      if (allVals.length > 0) {
        maxY = Math.max(...allVals);
        minY = Math.min(...allVals, 0); // Include 0
      }
    }

    // Round maxY up for cleaner ticks
    if (maxY === minY) {
      maxY += 10;
    }
    const yDiff = maxY - minY;
    const yOrder = Math.pow(10, Math.floor(Math.log10(yDiff || 1))) / 2 || 1;
    maxY = Math.ceil(maxY / yOrder) * yOrder;

    // Grid ticks (4 vertical steps)
    const tickCount = 4;
    const ticks: number[] = [];
    for (let i = 0; i <= tickCount; i++) {
      ticks.push(minY + (maxY - minY) * (i / tickCount));
    }

    // Helper functions for layouts
    const getXValue = (idx: number) => {
      const len = labels.length;
      if (len <= 1) return padding.left + graphWidth / 2;
      const pct = idx / (len - 1);
      return isRtl ? padding.left + graphWidth * (1 - pct) : padding.left + graphWidth * pct;
    };

    const getYValue = (val: number) => {
      const pct = (val - minY) / (maxY - minY);
      return padding.top + graphHeight * (1 - pct);
    };

    // Begin SVG Composition
    let svgContent = `<svg width="${width}" height="${height}" class="overflow-visible font-sans">
      <defs>
        <!-- Gradients for Area paths -->
        ${datasets.map((ds: ChartDataset, idx: number) => `
          <linearGradient id="grad-${idx}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${escapeHtml(ds.color || '#6366f1')}" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="${escapeHtml(ds.color || '#6366f1')}" stop-opacity="0.0"/>
          </linearGradient>
        `).join('')}
      </defs>

      <!-- Draw Grid lines -->
      ${ticks.map(tick => {
        const y = getYValue(tick);
        // Format Y label
        let labelText = tick.toString();
        if (this._options.yAxis && typeof this._options.yAxis.format === 'function') {
          labelText = this._options.yAxis.format(tick);
        } else {
          labelText = tick.toLocaleString('fa-IR');
        }
        return `
          <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="${colors.grid}" stroke-width="1" />
          <text x="${isRtl ? width - padding.right + 10 : padding.left - 10}" y="${y + 4}" fill="${colors.text}" font-size="10" font-family="monospace" text-anchor="${isRtl ? 'start' : 'end'}">${escapeHtml(labelText)}</text>
        `;
      }).join('')}

      <!-- Draw X Axis labels -->
      ${labels.map((label: string, idx: number) => {
        // Line or Bar alignment
        let x = 0;
        if (type === 'bar') {
          const stepWidth = graphWidth / labels.length;
          const leftBase = padding.left + idx * stepWidth;
          x = isRtl ? padding.left + graphWidth - (idx * stepWidth) - (stepWidth / 2) : leftBase + (stepWidth / 2);
        } else {
          x = getXValue(idx);
        }
        return `
          <line x1="${x}" y1="${height - padding.bottom}" x2="${x}" y2="${height - padding.bottom + 4}" stroke="${colors.axis}" stroke-width="1" />
          <text x="${x}" y="${height - padding.bottom + 18}" fill="${colors.text}" font-size="10" font-family="sans-serif" text-anchor="middle" class="truncate max-w-[50px]">${escapeHtml(label)}</text>
        `;
      }).join('')}

      <line x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${height - padding.bottom}" stroke="${colors.axis}" stroke-width="1.5" />
    `;

    // Type checking
    if (type === 'bar') {
      const stepWidth = graphWidth / labels.length;
      const barSpacingPct = 0.25; // gap between groups
      const barSpacing = stepWidth * barSpacingPct;
      const numDs = datasets.length;
      const innerWidth = stepWidth - barSpacing;

      for (let labelIdx = 0; labelIdx < labels.length; labelIdx++) {
        const xCenterOfs = padding.left + labelIdx * stepWidth;
        const groupX = isRtl ? padding.left + graphWidth - (labelIdx * stepWidth) - stepWidth + barSpacing / 2 : xCenterOfs + barSpacing / 2;

        if (isStacked) {
          // Stacked Bars
          let runningSum = 0;
          datasets.forEach((ds: ChartDataset) => {
            const val = ds.data[labelIdx] || 0;
            const barYStart = getYValue(runningSum);
            runningSum += val;
            const barYEnd = getYValue(runningSum);
            const barH = barYStart - barYEnd;

            if (barH > 0) {
              const rectColor = escapeHtml(ds.color || '#6366f1');
              // Draw individual rect segment
              const animAttr = isAnimate ? `
                <animate attributeName="height" from="0" to="${barH}" dur="0.8s" ease="ease-out" fill="freeze" />
                <animate attributeName="y" from="${barYStart}" to="${barYEnd}" dur="0.8s" ease="ease-out" fill="freeze" />
              ` : '';
              svgContent += `
                <rect x="${groupX}" y="${isAnimate ? barYStart : barYEnd}" width="${innerWidth}" height="${isAnimate ? 0 : barH}" rx="3" fill="${rectColor}" class="transition-colors hover:opacity-90 duration-150 cursor-pointer">
                  ${animAttr}
                </rect>
              `;
            }
          });
        } else {
          // Clustered (side-by-side) Column Bars
          const barWidth = innerWidth / numDs;
          datasets.forEach((ds: ChartDataset, dsIdx: number) => {
            const val = ds.data[labelIdx] || 0;
            const barY = getYValue(val);
            const yZero = getYValue(0);
            const barH = yZero - barY;
            const rectX = isRtl ? groupX + (numDs - 1 - dsIdx) * barWidth : groupX + dsIdx * barWidth;

            if (barH > 0) {
              const rectColor = escapeHtml(ds.color || '#3b82f6');
              const animAttr = isAnimate ? `
                <animate attributeName="height" from="0" to="${barH}" dur="0.8s" ease="ease-out" fill="freeze" />
                <animate attributeName="y" from="${yZero}" to="${barY}" dur="0.8s" ease="ease-out" fill="freeze" />
              ` : '';
              svgContent += `
                <rect x="${rectX}" y="${isAnimate ? yZero : barY}" width="${barWidth - 2}" height="${isAnimate ? 0 : barH}" rx="3" fill="${rectColor}" class="transition-colors hover:opacity-90 duration-150 cursor-pointer">
                  ${animAttr}
                </rect>
              `;
            }
          });
        }
      }
    } else {
      // Default: LINE Chart drawing
      datasets.forEach((ds: ChartDataset, dsIdx: number) => {
        const strokeColor = escapeHtml(ds.color || '#6366f1');
        const isDashed = ds.dashed ? 'stroke-dasharray="4 4"' : '';
        
        const pathPoints: {x: number, y: number}[] = [];
        for (let i = 0; i < labels.length; i++) {
          const val = ds.data[i] !== undefined ? ds.data[i] : 0;
          pathPoints.push({ x: getXValue(i), y: getYValue(val) });
        }

        // Draw Line string
        if (pathPoints.length >= 2) {
          let lineD = `M ${pathPoints[0].x} ${pathPoints[0].y}`;
          // Smooth curve cubic Bezier logic
          for (let i = 1; i < pathPoints.length; i++) {
            const p0 = pathPoints[i - 1];
            const p1 = pathPoints[i];
            const cpX1 = p0.x + (p1.x - p0.x) / 3 * (isRtl ? -1 : 1) * (isRtl ? -1 : 1);
            const cpY1 = p0.y;
            const cpX2 = p1.x - (p1.x - p0.x) / 3 * (isRtl ? -1 : 1) * (isRtl ? -1 : 1);
            const cpY2 = p1.y;
            lineD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
          }

          // Draw Area fill below line
          const areaD = `${lineD} L ${pathPoints[pathPoints.length - 1].x} ${getYValue(0)} L ${pathPoints[0].x} ${getYValue(0)} Z`;

          svgContent += `
            <path d="${areaD}" fill="url(#grad-${dsIdx})" opacity="0.85" />
            <path d="${lineD}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" ${isDashed} class="zen-chart-line-path">
              ${isAnimate ? `
                <animate attributeName="stroke-dashoffset" from="1000" to="0" dur="1s" />
              ` : ''}
            </path>
          `;

          // Circle dots on vertice points
          pathPoints.forEach((pt) => {
            svgContent += `
              <circle cx="${pt.x}" cy="${pt.y}" r="3.5" fill="${theme === 'dark' ? '#09090b' : '#ffffff'}" stroke="${strokeColor}" stroke-width="2.5" class="transition-transform duration-150 cursor-pointer hover:scale-150" />
            `;
          });
        }
      });
    }

    // Capture vertical intersection line for tooltips
    if (type === 'line') {
      svgContent += `
        <line id="hover-tracker-line" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" stroke="${colors.grid}" stroke-width="1.5" class="hidden pointer-events-none" />
      `;
    }

    svgContent += `</svg>`;
    wrapper.innerHTML = svgContent;

    // Attach interactive hover triggers
    const svgElement = wrapper.querySelector('svg') as SVGSVGElement | null;
    if (svgElement) {
      if (type === 'line') {
        const hoverLine = svgElement.querySelector('#hover-tracker-line') as SVGLineElement;
        
        svgElement.addEventListener('mousemove', (e: MouseEvent) => {
          const rect = svgElement.getBoundingClientRect();
          const mouseX = e.clientX - rect.left - padding.left;
          
          if (mouseX >= 0 && mouseX <= graphWidth) {
            const step = graphWidth / (labels.length - 1);
            let idx = 0;
            if (isRtl) {
              idx = Math.round((graphWidth - mouseX) / step);
            } else {
              idx = Math.round(mouseX / step);
            }
            
            idx = Math.max(0, Math.min(labels.length - 1, idx));
            const activeX = getXValue(idx);

            if (hoverLine) {
              hoverLine.setAttribute('x1', activeX.toString());
              hoverLine.setAttribute('x2', activeX.toString());
              hoverLine.classList.remove('hidden');
            }

            // Build tooltip text HTML
            const labelStr = escapeHtml(labels[idx] || '');
            let listHTML = '';
            datasets.forEach((ds: ChartDataset) => {
              const rawVal = ds.data[idx];
              let valFormatted = rawVal !== undefined ? rawVal.toLocaleString('fa-IR') : '۰';
              
              if (this._options.tooltip && typeof this._options.tooltip.format === 'function') {
                valFormatted = this._options.tooltip.format(rawVal);
              }
              
              listHTML += `
                <div class="flex items-center justify-between gap-6 py-0.5" dir="rtl">
                  <div class="flex items-center gap-1.5">
                    <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${escapeHtml(ds.color || '#6366f1')}"></span>
                    <span class="text-slate-400 font-sans">${escapeHtml(ds.label || '')}</span>
                  </div>
                  <span class="font-mono font-semibold text-slate-100">${escapeHtml(valFormatted)}</span>
                </div>
              `;
            });

            this._tooltipEl.innerHTML = `
              <div class="font-semibold font-sans border-b border-slate-800 pb-1 mb-1.5 text-slate-350" dir="rtl">${labelStr}</div>
              <div class="space-y-0.5">${listHTML}</div>
            `;

            // Tooltip positioning
            this._tooltipEl.classList.remove('hidden');
            const tooltipRect = this._tooltipEl.getBoundingClientRect();

            let tooltipLeft = activeX - tooltipRect.width / 2;
            if (tooltipLeft < 0) tooltipLeft = 8;
            if (tooltipLeft + tooltipRect.width > width) tooltipLeft = width - tooltipRect.width - 8;

            this._tooltipEl.style.left = `${tooltipLeft}px`;
            this._tooltipEl.style.top = `${padding.top + 10}px`;
          } else {
            if (hoverLine) hoverLine.classList.add('hidden');
            this._tooltipEl.classList.add('hidden');
          }
        });

        svgElement.addEventListener('mouseleave', () => {
          if (hoverLine) hoverLine.classList.add('hidden');
          this._tooltipEl.classList.add('hidden');
        });
      } else if (type === 'bar') {
        const rectElements = svgElement.querySelectorAll('rect');
        const stepWidth = graphWidth / labels.length;

        rectElements.forEach((rect) => {
          rect.addEventListener('mouseenter', (e: MouseEvent) => {
            const rectClient = svgElement.getBoundingClientRect();
            const mouseX = e.clientX - rectClient.left - padding.left;
            
            let idx = 0;
            if (isRtl) {
              idx = Math.floor((graphWidth - mouseX) / stepWidth);
            } else {
              idx = Math.floor(mouseX / stepWidth);
            }
            
            idx = Math.max(0, Math.min(labels.length - 1, idx));
            const labelStr = escapeHtml(labels[idx] || '');
            
            let listHTML = '';
            datasets.forEach((ds: ChartDataset) => {
              const rawVal = ds.data[idx];
              let valFormatted = rawVal !== undefined ? rawVal.toLocaleString('fa-IR') : '۰';
              
              if (this._options.tooltip && typeof this._options.tooltip.format === 'function') {
                valFormatted = this._options.tooltip.format(rawVal);
              }
              
              listHTML += `
                <div class="flex items-center justify-between gap-6 py-0.5" dir="rtl">
                  <div class="flex items-center gap-1.5">
                    <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${escapeHtml(ds.color || '#6366f1')}"></span>
                    <span class="text-slate-400 font-sans">${escapeHtml(ds.label || '')}</span>
                  </div>
                  <span class="font-mono font-semibold text-slate-100">${escapeHtml(valFormatted)}</span>
                </div>
              `;
            });

            this._tooltipEl.innerHTML = `
              <div class="font-semibold font-sans border-b border-slate-800 pb-1 mb-1.5 text-slate-350" dir="rtl">${labelStr}</div>
              <div class="space-y-0.5">${listHTML}</div>
            `;

            this._tooltipEl.classList.remove('hidden');
            const tooltipRect = this._tooltipEl.getBoundingClientRect();
            
            const rectX = parseFloat(rect.getAttribute('x') || '0');
            let tooltipLeft = rectX + parseFloat(rect.getAttribute('width') || '0') / 2 - tooltipRect.width / 2;
            if (tooltipLeft < 0) tooltipLeft = 8;
            if (tooltipLeft + tooltipRect.width > width) tooltipLeft = width - tooltipRect.width - 8;

            this._tooltipEl.style.left = `${tooltipLeft}px`;
            this._tooltipEl.style.top = `${padding.top + 10}px`;
          });

          rect.addEventListener('mouseleave', () => {
            this._tooltipEl.classList.add('hidden');
          });
        });
      }
    }
  }

  private renderPieChart(wrapper: HTMLDivElement, width: number, height: number, mainDataset: ChartDataset, donut: boolean) {
    if (!mainDataset || !mainDataset.data) return;

    const dataVals: number[] = mainDataset.data;
    const labels: string[] = this._data.labels || [];
    const sum = dataVals.reduce((a, b) => a + b, 0);

    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = Math.min(width, height) / 2.5;
    const innerRadius = donut ? outerRadius * 0.6 : 0;

    let cumulativeAngle = 0;

    // Helper conversion
    const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
      const radians = (angleDeg - 90) * Math.PI / 180.0;
      return {
        x: cx + (r * Math.cos(radians)),
        y: cy + (r * Math.sin(radians))
      };
    };

    // Calculate sectors
    const slices = dataVals.map((val, idx) => {
      const pct = sum > 0 ? val / sum : 0;
      const angle = pct * 360;
      const startAngle = cumulativeAngle;
      const endAngle = cumulativeAngle + angle;
      cumulativeAngle += angle;
      
      const customColor = mainDataset.colorPalette ? mainDataset.colorPalette[idx] : 
                        ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#14b8a6', '#a855f7'][idx % 7];
      return {
        val,
        pct,
        startAngle,
        endAngle,
        color: customColor,
        label: labels[idx] || ''
      };
    });

    let svgContent = `<svg width="${width}" height="${height}" class="overflow-visible font-sans">`;

    slices.forEach((slice, idx) => {
      if (slice.pct <= 0) return;
      if (slice.pct >= 0.999) {
        // Special case for 100% full circles
        if (donut) {
          svgContent += `
            <circle cx="${centerX}" cy="${centerY}" r="${(outerRadius + innerRadius)/2}" fill="none" stroke="${escapeHtml(slice.color)}" stroke-width="${outerRadius - innerRadius}" class="cursor-pointer transition-opacity duration-300 hover:opacity-90" />
          `;
        } else {
          svgContent += `
            <circle cx="${centerX}" cy="${centerY}" r="${outerRadius}" fill="${escapeHtml(slice.color)}" class="cursor-pointer transition-opacity duration-300 hover:opacity-90" />
          `;
        }
        return;
      }

      // Standard custom sector rendering
      const startOuter = polarToCartesian(centerX, centerY, outerRadius, slice.startAngle);
      const endOuter = polarToCartesian(centerX, centerY, outerRadius, slice.endAngle);
      const startInner = polarToCartesian(centerX, centerY, innerRadius, slice.startAngle);
      const endInner = polarToCartesian(centerX, centerY, innerRadius, slice.endAngle);

      const largeArc = slice.endAngle - slice.startAngle > 180 ? 1 : 0;

      let d = '';
      if (donut) {
        d = `
          M ${startOuter.x} ${startOuter.y}
          A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}
          L ${endInner.x} ${endInner.y}
          A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${startInner.x} ${startInner.y}
          Z
        `;
      } else {
        d = `
          M ${centerX} ${centerY}
          L ${startOuter.x} ${startOuter.y}
          A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}
          Z
        `;
      }

      svgContent += `
        <path d="${d}" fill="${escapeHtml(slice.color)}" class="cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-100" data-index="${idx}" />
      `;
    });

    svgContent += `</svg>`;
    wrapper.innerHTML = svgContent;

    const pathElements = wrapper.querySelectorAll('path, circle');
    pathElements.forEach((sec) => {
      sec.addEventListener('mouseenter', ((e: MouseEvent) => {
        const idxAttr = sec.getAttribute('data-index');
        if (!idxAttr) return;
        const idx = parseInt(idxAttr, 10);
        const slice = slices[idx];
        
        let valueStr = slice.val.toLocaleString('fa-IR');
        if (this._options.tooltip && typeof this._options.tooltip.format === 'function') {
          valueStr = this._options.tooltip.format(slice.val);
        }

        this._tooltipEl.innerHTML = `
          <div class="flex items-center gap-1.5 font-sans" dir="rtl">
            <span class="w-2 h-2 rounded-full" style="background-color: ${escapeHtml(slice.color)}"></span>
            <span class="text-slate-350">${escapeHtml(slice.label)}</span>
          </div>
          <div class="font-mono font-semibold text-slate-100 text-right mt-1" dir="rtl">
            <span>${escapeHtml(valueStr)}</span>
            <span class="text-slate-400 text-[10px] mr-1.5">(${(slice.pct * 100).toFixed(1)}%)</span>
          </div>
        `;

        this._tooltipEl.classList.remove('hidden');
        const tooltipRect = this._tooltipEl.getBoundingClientRect();
        this._tooltipEl.style.left = `${e.clientX - wrapper.getBoundingClientRect().left - tooltipRect.width / 2}px`;
        this._tooltipEl.style.top = `${e.clientY - wrapper.getBoundingClientRect().top - tooltipRect.height - 10}px`;
      }) as EventListener);

      sec.addEventListener('mousemove', ((e: MouseEvent) => {
        const tooltipRect = this._tooltipEl.getBoundingClientRect();
        this._tooltipEl.style.left = `${e.clientX - wrapper.getBoundingClientRect().left - tooltipRect.width / 2}px`;
        this._tooltipEl.style.top = `${e.clientY - wrapper.getBoundingClientRect().top - tooltipRect.height - 10}px`;
      }) as EventListener);

      sec.addEventListener('mouseleave', () => {
        this._tooltipEl.classList.add('hidden');
      });
    });
  }
}
