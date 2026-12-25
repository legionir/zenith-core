import { ZenBaseElement } from './base-element';
export interface GaugeThreshold {
  value: number;
  color: string;
}

export class ZenGauge extends ZenBaseElement {
  static get observedAttributes() {
    return ['value', 'min', 'max', 'label', 'suffix', 'prefix', 'thresholds', 'animate'];
  }

  private _initialized = false;
  private _value = 0;
  private _min = 0;
  private _max = 100;
  private _label = '';
  private _suffix = '';
  private _prefix = '';
  private _thresholds: GaugeThreshold[] = [];
  private _resizeObserver: ResizeObserver | null = null;
  private _wrapperEl!: HTMLDivElement;

  get value(): number {
    return this._value;
  }

  set value(val: number) {
    this._value = val;
    this.setAttribute('value', String(val));
    this.render();
  }

  get min(): number {
    return this._min;
  }

  set min(val: number) {
    this._min = val;
    this.setAttribute('min', String(val));
    this.render();
  }

  get max(): number {
    return this._max;
  }

  set max(val: number) {
    this._max = val;
    this.setAttribute('max', String(val));
    this.render();
  }

  get label(): string {
    return this._label;
  }

  set label(val: string) {
    this._label = val;
    this.setAttribute('label', val);
    this.render();
  }

  get suffix(): string {
    return this._suffix;
  }

  set suffix(val: string) {
    this._suffix = val;
    this.setAttribute('suffix', val);
    this.render();
  }

  get gaugePrefix(): string {
    return this._prefix;
  }

  set gaugePrefix(val: string) {
    this._prefix = val;
    this.setAttribute('prefix', val);
    this.render();
  }

  get thresholds(): GaugeThreshold[] {
    return this._thresholds;
  }

  set thresholds(val: GaugeThreshold[]) {
    this._thresholds = val;
    this.setAttribute('thresholds', JSON.stringify(val));
    this.render();
  }

  connectedCallback() {
    this._initialized = true;
    this.style.display = 'block';
    this.style.width = '100%';

    this.readAttributes();

    this.innerHTML = `
      <div class="zen-gauge-wrapper w-full relative flex flex-col items-center justify-center overflow-visible"></div>
    `;
    this._wrapperEl = this.querySelector('.zen-gauge-wrapper') as HTMLDivElement;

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

  attributeChangedCallback(name: string, _oldValue: string, newValue: string) {
    if (name === 'value') {
      this._value = parseFloat(newValue) || 0;
    } else if (name === 'min') {
      this._min = parseFloat(newValue) || 0;
    } else if (name === 'max') {
      this._max = parseFloat(newValue) || 100;
    } else if (name === 'label') {
      this._label = newValue || '';
    } else if (name === 'suffix') {
      this._suffix = newValue || '';
    } else if (name === 'prefix') {
      this._prefix = newValue || '';
    } else if (name === 'thresholds') {
      try {
        this._thresholds = JSON.parse(newValue);
      } catch {
        this._thresholds = [];
      }
    }

    if (this._initialized) {
      this.render();
    }
  }

  private readAttributes() {
    this._value = parseFloat(this.getAttribute('value') || '0') || 0;
    this._min = parseFloat(this.getAttribute('min') || '0') || 0;
    this._max = parseFloat(this.getAttribute('max') || '100') || 100;
    this._label = this.getAttribute('label') || '';
    this._suffix = this.getAttribute('suffix') || '';
    this._prefix = this.getAttribute('prefix') || '';
    
    const thresholdsAttr = this.getAttribute('thresholds');
    if (thresholdsAttr) {
      try {
        this._thresholds = JSON.parse(thresholdsAttr);
      } catch {
        this._thresholds = [];
      }
    }
  }

  private render() {
    if (!this._initialized || !this._wrapperEl) return;

    const width = this._wrapperEl.clientWidth || 200;
    const height = Math.max(width * 0.75, 120);
    this._wrapperEl.style.height = `${height}px`;

    const cx = width / 2;
    const cy = height * 0.52; 
    const r = Math.min(width, height) * 0.38;

    const val = Math.max(this._min, Math.min(this._max, this._value));
    const totalRange = this._max - this._min || 1;
    const progressPct = (val - this._min) / totalRange;

    // Determine current active color
    let activeColor = '#6366f1'; // Default indigo
    if (this._thresholds && this._thresholds.length > 0) {
      const sorted = [...this._thresholds].sort((a, b) => a.value - b.value);
      const match = sorted.find(t => val <= t.value);
      if (match) {
        activeColor = match.color;
      } else {
        activeColor = sorted[sorted.length - 1].color;
      }
    }

    const isAnimate = this.hasAttribute('animate');

    const startAngle = -120;
    const endAngle = 120;
    const totalAngle = endAngle - startAngle;

    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
      const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
      return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
      };
    };

    const describeArcString = (centerX: number, centerY: number, radius: number, start: number, end: number) => {
      const startPt = polarToCartesian(centerX, centerY, radius, end);
      const endPt = polarToCartesian(centerX, centerY, radius, start);
      const largeArcFlag = end - start <= 180 ? '0' : '1';
      return [
        'M', startPt.x, startPt.y,
        'A', radius, radius, 0, largeArcFlag, 0, endPt.x, endPt.y
      ].join(' ');
    };

    const trackPath = describeArcString(cx, cy, r, startAngle, endAngle);

    const activeEndAngle = startAngle + (progressPct * totalAngle);
    let activePath = '';
    if (progressPct > 0) {
      activePath = describeArcString(cx, cy, r, startAngle, activeEndAngle);
    }

    // SVG rendering
    const uId = `gauge-glow-${Math.random().toString(36).substring(2, 8)}`;
    let svgContent = `
      <svg width="${width}" height="${height}" class="overflow-visible select-none">
        <defs>
          <filter id="${uId}" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <!-- Track path -->
        <path d="${trackPath}" 
              fill="none" 
              stroke="#f1f5f9" 
              class="stroke-slate-100 dark:stroke-slate-800/80"
              stroke-width="12" 
              stroke-linecap="round" />

        <!-- Progress path -->
        ${activePath ? `
          <path d="${activePath}" 
                fill="none" 
                stroke="${activeColor}" 
                stroke-width="12" 
                stroke-linecap="round"
                class="transition-all duration-500 ease-out"
                ${isAnimate ? `
                  style="stroke-dasharray: 600; stroke-dashoffset: 600; animation: zen-gauge-draw 0.8s ease-out forwards;"
                ` : ''} />
        ` : ''}
    `;

    // Glow dot on end
    if (progressPct > 0) {
      const tip = polarToCartesian(cx, cy, r, activeEndAngle);
      svgContent += `
        <circle cx="${tip.x}" cy="${tip.y}" r="8" 
                fill="#ffffff" 
                stroke="${activeColor}" 
                stroke-width="4" 
                filter="url(#${uId})"
                class="transition-all duration-500 ease-out" />
      `;
    }

    // Ticks
    const totalTicks = 11;
    for (let i = 0; i < totalTicks; i++) {
      const angle = startAngle + (i / (totalTicks - 1)) * totalAngle;
      const innerPt = polarToCartesian(cx, cy, r - 16, angle);
      const outerPt = polarToCartesian(cx, cy, r - 12, angle);
      svgContent += `
        <line x1="${innerPt.x}" y1="${innerPt.y}" x2="${outerPt.x}" y2="${outerPt.y}" 
              stroke="#cbd5e1" 
              class="stroke-slate-300 dark:stroke-slate-700/60"
              stroke-width="1.5" />
      `;
    }

    svgContent += `</svg>`;

    // Format center values
    const numDisplay = this._prefix + val.toLocaleString('fa-IR') + this._suffix;

    // Overlay absolute div in center
    const textHtml = `
      <div class="absolute inset-0 flex flex-col items-center justify-center pt-4 pointer-events-none" style="top: ${cy - r * 0.4}px; height: ${r * 1.0}px;">
        <span class="text-3xl font-extrabold font-sans tracking-tight" style="color: ${activeColor}">
          ${numDisplay}
        </span>
        ${this._label ? `
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 font-sans">
            ${this._label}
          </span>
        ` : ''}
        <div class="flex gap-4 mt-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
          <span dir="rtl">${this._min.toLocaleString('fa-IR')}</span>
          <span class="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 self-center"></span>
          <span dir="rtl">${this._max.toLocaleString('fa-IR')}</span>
        </div>
      </div>
    `;

    const styleHtml = `
      <style>
        @keyframes zen-gauge-draw {
          to {
            stroke-dashoffset: 0;
          }
        }
      </style>
    `;

    this._wrapperEl.innerHTML = svgContent + textHtml + styleHtml;
  }
}
