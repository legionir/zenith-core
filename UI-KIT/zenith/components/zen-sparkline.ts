import { ZenBaseElement } from './base-element';
export class ZenSparkline extends ZenBaseElement {
  static get observedAttributes() {
    return ['data', 'type', 'color', 'height', 'animate'];
  }

  private _initialized = false;
  private _data: number[] = [10, 15, 8, 12, 14, 20, 16, 25];
  private _resizeObserver: ResizeObserver | null = null;
  private _wrapperEl!: HTMLDivElement;

  get data(): number[] {
    return this._data;
  }

  set data(val: number[]) {
    if (Array.isArray(val)) {
      this._data = val;
      this.render();
    }
  }

  connectedCallback() {
    this._initialized = true;
    this.style.display = 'block';
    this.style.width = '100%';

    // Read attributes
    const attrData = this.getAttribute('data');
    if (attrData) {
      try {
        const parsed = JSON.parse(attrData);
        if (Array.isArray(parsed)) {
          this._data = parsed;
        }
      } catch (e) {
        console.warn('ZenSparkline: invalid data attribute JSON format', e);
      }
    }

    this.innerHTML = `
      <div class="zen-sparkline-wrapper w-full h-full relative overflow-visible"></div>
    `;
    this._wrapperEl = this.querySelector('.zen-sparkline-wrapper') as HTMLDivElement;

    // Monitor resize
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

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'data' && newValue) {
      try {
        const parsed = JSON.parse(newValue);
        if (Array.isArray(parsed)) {
          this._data = parsed;
        }
      } catch {
        // Safe to ignore
      }
    }
    if (this._initialized) {
      this.render();
    }
  }

  private render() {
    if (!this._initialized || !this._wrapperEl) return;

    const type = this.getAttribute('type') || 'area'; // 'line' | 'area' | 'bar'
    const color = this.getAttribute('color') || '#22c55e';
    const heightAttr = this.getAttribute('height') || '40';
    const isAnimate = this.hasAttribute('animate');

    const heightVal = parseInt(heightAttr, 10);
    this._wrapperEl.style.height = `${heightVal}px`;

    const width = this._wrapperEl.clientWidth || 100;
    const height = heightVal || 40;

    if (!this._data || this._data.length === 0) {
      this._wrapperEl.innerHTML = '';
      return;
    }

    const min = Math.min(...this._data);
    const max = Math.max(...this._data);
    const range = max - min || 1;

    // Slight padding inside SVG so caps don't clip
    const pad = 3;
    const chartWidth = width;
    const chartHeight = height - pad * 2;

    const getX = (idx: number) => {
      if (this._data.length <= 1) return chartWidth / 2;
      return (idx / (this._data.length - 1)) * chartWidth;
    };

    const getY = (val: number) => {
      const pct = (val - min) / range;
      // Subtract from chartHeight because SVG starts on top
      return chartHeight - pct * chartHeight + pad;
    };

    let svgContent = `<svg width="${width}" height="${height}" class="overflow-visible pointer-events-none">`;

    if (type === 'bar') {
      const barSpacingPct = 0.2;
      const stepWidth = chartWidth / this._data.length;
      const barWidth = stepWidth * (1 - barSpacingPct);
      
      this._data.forEach((val, idx) => {
        const x = idx * stepWidth + (stepWidth * barSpacingPct) / 2;
        const bY = getY(val);
        const bH = (height - pad) - bY;

        const animAttr = isAnimate ? `
          <animate attributeName="height" from="0" to="${bH}" dur="0.6s" fill="freeze" />
          <animate attributeName="y" from="${height - pad}" to="${bY}" dur="0.6s" fill="freeze" />
        ` : '';

        svgContent += `
          <rect x="${x}" y="${isAnimate ? height - pad : bY}" width="${barWidth}" height="${isAnimate ? 0 : bH}" fill="${color}" rx="1">
            ${animAttr}
          </rect>
        `;
      });
    } else {
      // Line or Area Sparkline
      const points: { x: number; y: number }[] = [];
      this._data.forEach((val, idx) => {
        points.push({ x: getX(idx), y: getY(val) });
      });

      if (points.length >= 2) {
        // Draw smooth line
        let pathD = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const cpX1 = p0.x + (p1.x - p0.x) / 3;
          const cpY1 = p0.y;
          const cpX2 = p1.x - (p1.x - p0.x) / 3;
          const cpY2 = p1.y;
          pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
        }

        if (type === 'area') {
          const fillD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;
          // Gradient ID derived from memory pointer to make it unique per instance
          const gradId = `spark-grad-${Math.random().toString(36).substr(2, 6)}`;
          svgContent += `
            <defs>
              <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${color}" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="${color}" stop-opacity="0.0"/>
              </linearGradient>
            </defs>
            <path d="${fillD}" fill="url(#${gradId})" />
          `;
        }

        svgContent += `
          <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="zen-sparkline-path">
            ${isAnimate ? `
              <animate attributeName="stroke-dashoffset" from="500" to="0" dur="0.8s" />
            ` : ''}
          </path>
        `;
      }
    }

    svgContent += `</svg>`;
    this._wrapperEl.innerHTML = svgContent;
  }
}
