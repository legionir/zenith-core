import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenCaptcha extends ZenBaseElement {
  private canvasEl: HTMLCanvasElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private errorEl: HTMLDivElement | null = null;
  private containerEl: HTMLDivElement | null = null;

  private generatedCode = '';
  private userInput = '';

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'label', 'placeholder'];
  }

  connectedCallback() {
    this.render();
    this.regenerate();
  }

  get value(): string {
    return this.userInput;
  }

  set value(val: string) {
    this.userInput = val || '';
    this.setAttribute('value', this.userInput);
    if (this.inputEl) {
      this.inputEl.value = this.userInput;
    }
  }

  get code(): string {
    return this.generatedCode;
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this.userInput) {
        this.userInput = newValue || '';
        if (this.inputEl) {
          this.inputEl.value = this.userInput;
        }
      }
    }
    if (name === 'disabled') {
      if (this.inputEl) {
        if (newValue !== null) {
          this.inputEl.setAttribute('disabled', 'true');
        } else {
          this.inputEl.removeAttribute('disabled');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'placeholder' || name === 'label') {
      this.render();
      this.regenerate();
    }
  }

  public regenerate() {
    this.generateCode();
    this.drawCaptcha();
    this.userInput = '';
    this.removeAttribute('value');
    if (this.inputEl) {
      this.inputEl.value = '';
    }
  }

  private generateCode() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.generatedCode = code;
  }

  private drawCaptcha() {
    if (!this.canvasEl) return;
    const ctx = this.canvasEl.getContext('2d');
    if (!ctx) return;

    const w = this.canvasEl.width;
    const h = this.canvasEl.height;

    // Clear and draw background
    ctx.fillStyle = '#0c0c0e';
    ctx.fillRect(0, 0, w, h);

    // Draw wavy grid lines for security distortion
    ctx.strokeStyle = '#1e1e24';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 20) {
      ctx.beginPath();
      // Sine wave calculation
      ctx.moveTo(i, 0);
      for (let j = 0; j < h; j++) {
        const offset = Math.sin(j / 10) * 8;
        ctx.lineTo(i + offset, j);
      }
      ctx.stroke();
    }

    // Draw noise points
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 255, 0.4)`;
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Draw the code with rotation and scale per character
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px monospace, "JetBrains Mono"';

    const charW = w / 6;
    for (let i = 0; i < this.generatedCode.length; i++) {
      const char = this.generatedCode[i];
      ctx.save();
      
      const x = charW * (i + 0.8) + (Math.random() * 6 - 3);
      const y = h / 2 + (Math.random() * 8 - 4);
      const angle = (Math.random() * 40 - 20) * Math.PI / 180; // +/- 20 degrees distortion

      ctx.translate(x, y);
      ctx.rotate(angle);

      // Create a nice gradient or random colorful characters for high anti-bot security
      const colors = ['#6366f1', '#4f46e5', '#10b981', '#3b82f6', '#f43f5e', '#a855f7'];
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      
      ctx.fillText(char, -10, 0);
      ctx.restore();
    }

    // Draw secondary crossing strike-out line
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, Math.random() * h);
    ctx.bezierCurveTo(w / 3, Math.random() * h, 2 * w / 3, Math.random() * h, w - 10, Math.random() * h);
    ctx.stroke();
  }

  private handleInputChange() {
    if (this.inputEl) {
      this.userInput = this.inputEl.value.trim();
      this.setAttribute('value', this.userInput);

      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { 
          value: this.userInput,
          code: this.generatedCode,
          isValid: this.userInput.toLowerCase() === this.generatedCode.toLowerCase()
        }
      }));
    }
  }

  private render() {
    const label = this.getAttribute('label') || 'کد امنیتی (Anti-Bot Verification)';
    const placeholder = this.getAttribute('placeholder') || 'کد بالا را وارد کنید...';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right font-sans" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}

        <div class="zen-captcha-container bg-[#09090B] border border-[#27272A] rounded-lg p-2 flex items-center gap-3 w-full">
          
          <!-- Security Canvas Area -->
          <div class="relative bg-[#0c0c0e] rounded border border-[#1e1e20] overflow-hidden flex items-center shrink-0 w-[140px] h-[50px] leading-none">
            <canvas class="zen-captcha-canvas block" width="140" height="50"></canvas>
            
            <button 
              type="button" 
              class="zen-captcha-refresh absolute top-0.5 left-0.5 w-[22px] h-[22px] rounded bg-black/60 hover:bg-black/90 text-slate-400 hover:text-indigo-400 cursor-pointer flex items-center justify-center border border-white/5 transition-all outline-none"
              title="بارگذاری کد امنیتی جدید"
              aria-label="بارگذاری کد امنیتی جدید"
              ${disabled ? 'disabled' : ''}
            >
              <span class="material-icons text-xs">refresh</span>
            </button>
          </div>

          <!-- Alphanumeric Input Field -->
          <input 
            type="text"
            placeholder="${escapeHtml(placeholder)}"
            class="zen-captcha-input w-full border border-[#27272A] bg-[#0c0c0e] rounded-lg px-3 py-2 outline-none text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all text-xs text-center font-mono uppercase leading-none"
            maxlength="5"
            autocomplete="off"
            ${disabled ? 'disabled' : ''}
          />
        </div>

        <div class="zen-captcha-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.containerEl = this.querySelector('.zen-captcha-container');
    this.canvasEl = this.querySelector('.zen-captcha-canvas');
    this.inputEl = this.querySelector('.zen-captcha-input');
    this.errorEl = this.querySelector('.zen-captcha-error-msg');

    const refreshBtn = this.querySelector('.zen-captcha-refresh');
    refreshBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.regenerate();
    });

    this.inputEl?.addEventListener('input', () => this.handleInputChange());

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.userInput) {
      this.setAttribute('error', 'وارد کردن کد تایید الزامی است.');
      return false;
    }

    if (this.userInput.toLowerCase() !== this.generatedCode.toLowerCase()) {
      this.setAttribute('error', 'کد تایید وارد شده نادرست است، مجدداً تلاش کنید.');
      this.regenerate();
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.regenerate();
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
