import { ZenBaseElement, escapeHtml } from './base-element';
import JsBarcode from 'jsbarcode';

export class ZenBarcode extends ZenBaseElement {
  private _isInitialized = false;

  static get observedAttributes() {
    return ['value', 'format', 'display-value', 'width', 'height'];
  }

  connectedCallback() {
    this._isInitialized = true;
    this.render();
  }

  attributeChangedCallback() {
    if (this._isInitialized) {
      this.render();
    }
  }

  private render() {
    this.style.display = 'inline-block';

    const value = this.getAttribute('value') || '';
    const format = this.getAttribute('format') || 'CODE128';
    const displayValue = this.getAttribute('display-value') !== 'false';
    const width = Number.isFinite(parseFloat(this.getAttribute('width') || '2')) ? parseFloat(this.getAttribute('width') || '2') : 2;
    const height = Number.isFinite(parseFloat(this.getAttribute('height') || '75')) ? parseFloat(this.getAttribute('height') || '75') : 75;

    this.innerHTML = `
      <div class="flex flex-col items-center justify-center p-4 bg-white border border-[#27272A]/40 rounded-xl shadow-md select-none transition-transform hover:scale-101 duration-300 w-fit">
        <svg class="mx-auto block"></svg>
      </div>
    `;

    const svg = this.querySelector('svg');
    if (!svg) return;

    if (!value) {
      // Draw placeholder text if value is missing
      svg.setAttribute('width', '150');
      svg.setAttribute('height', height.toString());
      svg.innerHTML = `
        <rect width="150" height="${height}" fill="#f4f4f5" rx="4"/>
        <text x="75" y="${height / 2}" fill="#a1a1aa" font-size="10" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle">
          Barcode (No Value)
        </text>
      `;
      return;
    }

    try {
      JsBarcode(svg, value, {
        format: format,
        displayValue: displayValue,
        width: width,
        height: height,
        lineColor: '#1e293b', // slate-800
        background: '#ffffff',
        margin: 0,
        fontSize: 12,
        font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      });
    } catch (err) {
      console.error('Error rendering <zen-barcode>:', err);
      // Show warning/error within the svg container box gracefully
      svg.setAttribute('width', '200');
      svg.setAttribute('height', height.toString());
      svg.innerHTML = `
        <rect width="200" height="${height}" fill="#fff1f2" stroke="#fecdd3" stroke-width="1" rx="4"/>
        <text x="100" y="${height / 2 - 10}" fill="#e11d48" font-size="10" font-family="sans-serif" text-anchor="middle" font-weight="bold">
          خطا در تولید بارکد
        </text>
        <text x="100" y="${height / 2 + 10}" fill="#9f1239" font-size="9" font-family="monospace" text-anchor="middle">
          [${escapeHtml(format)}] ${escapeHtml(value.substring(0, 15))}
        </text>
      `;
    }
  }
}
