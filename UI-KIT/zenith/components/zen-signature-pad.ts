import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export class ZenSignaturePad extends ZenBaseElement {
  private canvasEl: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private containerEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  private isDrawing = false;
  private lastX = 0;
  private lastY = 0;
  private resizeObserver: ResizeObserver | null = null;
  private base64Value = '';

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label', 'color', 'linewidth'];
  }

  connectedCallback() {
    this.render();
    this.initCanvasDrawing();
    this.initResizeObserver();
  }

  disconnectedCallback() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  get value(): string {
    return this.base64Value;
  }

  set value(val: string) {
    this.base64Value = val || '';
    this.setAttribute('value', this.base64Value);
    if (!val) {
      this.clearCanvas();
    } else {
      this.drawExistingImage(val);
    }
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this.base64Value) {
        this.base64Value = newValue || '';
        if (newValue) {
          this.drawExistingImage(newValue);
        } else {
          this.clearCanvas();
        }
      }
    }
    if (name === 'disabled') {
      if (this.canvasEl) {
        if (newValue !== null) {
          this.canvasEl.classList.add('opacity-40', 'cursor-not-allowed');
        } else {
          this.canvasEl.classList.remove('opacity-40', 'cursor-not-allowed');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'color' || name === 'linewidth') {
      this.updateDrawingOptions();
    }
  }

  private initResizeObserver() {
    if (!this.containerEl || !this.canvasEl) return;

    let lastWidth = -1;
    let lastHeight = -1;
    const apply = (entries: ResizeObserverEntry[]) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (Math.abs(width - lastWidth) < 0.5 && Math.abs(height - lastHeight) < 0.5) continue;
        lastWidth = width;
        lastHeight = height;
        this.resizeCanvas(width, height);
      }
    };

    this.resizeObserver = new ResizeObserver(entries => {
      // Defer canvas resizing to the next frame so resizing never mutates layout
      // inside the observer callback (avoids "ResizeObserver loop" errors).
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          if (!this.resizeObserver) return;
          apply(entries);
        });
      } else {
        apply(entries);
      }
    });

    this.resizeObserver.observe(this.containerEl);
  }

  private resizeCanvas(width: number, height: number) {
    if (!this.canvasEl) return;
    
    // Save existing signature before resizing resets it
    const tempImage = this.canvasEl.toDataURL();
    
    this.canvasEl.width = width || 320;
    this.canvasEl.height = height || 150;
    
    this.updateDrawingOptions();
    
    // Re-draw saved signature if exists
    if (tempImage && tempImage !== 'data:,') {
      this.drawExistingImage(tempImage);
    }
  }

  private updateDrawingOptions() {
    if (!this.ctx) return;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.strokeStyle = this.getAttribute('color') || '#ffffff';
    this.ctx.lineWidth = parseInt(this.getAttribute('linewidth') || '2', 10);
  }

  private initCanvasDrawing() {
    if (!this.canvasEl) return;
    this.ctx = this.canvasEl.getContext('2d');
    this.updateDrawingOptions();

    // Mouse events
    this.canvasEl.addEventListener('mousedown', (e) => {
      this.startDrawing(e.offsetX, e.offsetY);
    });
    this.canvasEl.addEventListener('mousemove', (e) => {
      this.draw(e.offsetX, e.offsetY);
    });
    this.canvasEl.addEventListener('mouseup', () => this.stopDrawing());
    this.canvasEl.addEventListener('mouseleave', () => this.stopDrawing());

    // Touch events for mobile support
    this.canvasEl.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      const rect = this.canvasEl!.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      this.startDrawing(x, y);
      e.preventDefault();
    }, { passive: false });

    this.canvasEl.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      const rect = this.canvasEl!.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      this.draw(x, y);
      e.preventDefault();
    }, { passive: false });

    this.canvasEl.addEventListener('touchend', () => this.stopDrawing());
  }

  private startDrawing(x: number, y: number) {
    if (this.hasAttribute('disabled')) return;
    this.isDrawing = true;
    this.lastX = x;
    this.lastY = y;
  }

  private draw(x: number, y: number) {
    if (!this.isDrawing || !this.ctx || this.hasAttribute('disabled')) return;

    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    this.lastX = x;
    this.lastY = y;
  }

  private stopDrawing() {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    this.saveSignatureState();
  }

  private saveSignatureState() {
    if (!this.canvasEl) return;
    this.base64Value = this.canvasEl.toDataURL();
    this.setAttribute('value', this.base64Value);
    
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { value: this.base64Value }
    }));
  }

  private drawExistingImage(base64: string) {
    if (!this.ctx || !this.canvasEl) return;
    const isDataImage = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(base64.trim());
    const safeSrc = isDataImage ? base64.trim() : sanitizeUrl(base64, '');
    if (!safeSrc) return;
    const img = new Image();
    img.onload = () => {
      this.ctx?.clearRect(0, 0, this.canvasEl!.width, this.canvasEl!.height);
      this.ctx?.drawImage(img, 0, 0);
    };
    img.src = safeSrc;
  }

  public clearCanvas() {
    if (!this.canvasEl || !this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
    this.base64Value = '';
    this.removeAttribute('value');
    this.removeAttribute('error');

    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { value: '' }
    }));
  }

  private render() {
    const label = this.getAttribute('label') || 'امضای الکترونیکی';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right" dir="rtl">
        ${label ? `
          <div class="flex items-center justify-between select-none mb-1">
            <label class="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <span>${escapeHtml(label)}</span>
              ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
            </label>
            <button 
              type="button" 
              class="zen-sig-clear-btn text-[10px] text-slate-500 hover:text-rose-400 hover:underline cursor-pointer transition-colors"
              ${disabled ? 'disabled' : ''}
            >
              پاک کردن امضا
            </button>
          </div>
        ` : ''}
        
        <div class="zen-sig-container border border-[#27272A] bg-[#09090B] rounded-lg overflow-hidden flex items-center justify-center p-1 w-full min-h-[160px] relative">
          <canvas class="zen-sig-canvas bg-[#0b0b0d] w-full h-[150px] cursor-crosshair rounded block"></canvas>
        </div>
        
        <div class="zen-sig-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.containerEl = this.querySelector('.zen-sig-container');
    this.canvasEl = this.querySelector('.zen-sig-canvas');
    this.errorEl = this.querySelector('.zen-sig-error-msg');

    const clearButton = this.querySelector('.zen-sig-clear-btn');
    clearButton?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.clearCanvas();
    });

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.base64Value) {
      this.setAttribute('error', 'ترسیم امضا الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.clearCanvas();
  }

  private updateErrorState(errorMessage: string) {
    if (!this.containerEl || !this.errorEl) return;

    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
      this.containerEl.classList.remove('border-[#27272A]');
      this.containerEl.classList.add('border-rose-500/80');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
      this.containerEl.classList.remove('border-rose-500/80');
      this.containerEl.classList.add('border-[#27272A]');
    }
  }
}
