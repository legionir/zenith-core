import { ZenBaseElement } from './base-element';
import QRCode from 'qrcode';

export class ZenQrCode extends ZenBaseElement {
  private _isInitialized = false;

  static get observedAttributes() {
    return ['value', 'size', 'error-correction', 'logo', 'logo-size'];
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

  private async render() {
    this.style.display = 'inline-block';

    const value = this.getAttribute('value') || '';
    const size = parseInt(this.getAttribute('size') || '160', 10);
    const errorCorrection = (this.getAttribute('error-correction') || 'H') as 'L' | 'M' | 'Q' | 'H';
    const logoUrl = this.getAttribute('logo') || '';
    const logoSize = parseInt(this.getAttribute('logo-size') || '36', 10);

    this.innerHTML = `
      <div class="flex flex-col items-center justify-center p-2.5 bg-white border border-[#27272A]/40 rounded-xl shadow-md select-none transition-transform hover:scale-102 duration-300 w-fit">
        <canvas class="rounded-lg"></canvas>
      </div>
    `;

    const canvas = this.querySelector('canvas');
    if (!canvas) return;

    if (!value) {
      // Draw placeholder or empty message if value is empty/missing
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#f4f4f5';
        ctx.fillRect(0, 0, size, size);
        ctx.font = '10px sans-serif';
        ctx.fillStyle = '#a1a1aa';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('QR Code (No Value)', size / 2, size / 2);
      }
      return;
    }

    try {
      // Draw QR Code
      await QRCode.toCanvas(canvas, value, {
        width: size,
        margin: 1,
        color: {
          dark: '#0f172a',  // slate-900 (deep dark blue)
          light: '#ffffff'
        },
        errorCorrectionLevel: errorCorrection
      });

      // Overlay Logo if exists
      if (logoUrl) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const img = new Image();
        img.src = logoUrl;
        img.crossOrigin = 'anonymous'; // support cross-origin domains

        img.onload = () => {
          const logoX = (size - logoSize) / 2;
          const logoY = (size - logoSize) / 2;

          // Draw white round or square background container for the logo to avoid QR overlap
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          const r = 4; // rounded corner radius for mask
          ctx.roundRect(logoX - 2, logoY - 2, logoSize + 4, logoSize + 4, r);
          ctx.fill();

          // Draw logo image
          ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
        };

        img.onerror = () => {
          console.warn(`Failed to load logo source inside <zen-qr-code>: ${logoUrl}`);
        };
      }
    } catch (err) {
      console.error('Error rendering <zen-qr-code>:', err);
    }
  }
}
