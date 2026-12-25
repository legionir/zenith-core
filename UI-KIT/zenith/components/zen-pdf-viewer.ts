import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export class ZenPdfViewer extends ZenBaseElement {
  private _containerEl!: HTMLElement;
  private _iframeEl!: HTMLIFrameElement;
  private _initialized = false;

  private _src = '';
  private _height = '600px';
  private _hasToolbar = false;
  private _hasSearch = false;
  private _hasZoom = false;
  private _hasDownload = false;
  private _hasPrint = false;
  
  // Watermark parameters
  private _hasWatermark = false;
  private _watermarkText = '';
  private _watermarkImage = '';
  private _watermarkRepeat = 'true';

  connectedCallback() {
    if (this._initialized) return;
    this.dir = 'rtl';
    this.className = 'block w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-[#27272A]/70 relative bg-slate-900 shadow-xl';

    this._src = this.getAttribute('src') || '';
    this._height = this.getAttribute('height') || '600px';
    this._hasToolbar = this.hasAttribute('toolbar');
    this._hasSearch = this.hasAttribute('search');
    this._hasZoom = this.hasAttribute('zoom');
    this._hasDownload = this.hasAttribute('download');
    this._hasPrint = this.hasAttribute('print');

    this._hasWatermark = this.hasAttribute('zen-watermark');
    this._watermarkText = this.getAttribute('zen-watermark-text') || '';
    this._watermarkImage = this.getAttribute('zen-watermark-image') || '';
    this._watermarkRepeat = this.getAttribute('zen-watermark-repeat') || 'true';

    this.style.height = this._height;

    // Build the visual architecture
    this.innerHTML = '';

    this._containerEl = document.createElement('div');
    this._containerEl.className = 'w-full h-full flex flex-col relative';

    // Toolbar Header
    const toolbarHTML = this._hasToolbar ? `
      <div class="h-12 bg-slate-100 dark:bg-[#18181b]/95 border-b border-slate-200 dark:border-[#27272A] px-4 flex items-center justify-between text-slate-700 dark:text-slate-200 select-none z-10">
        <!-- Right side: Title and Page Control mockup -->
        <div class="flex items-center gap-3">
          <span class="material-icons text-lg text-indigo-500">picture_as_pdf</span>
          <span class="text-xs font-semibold truncate max-w-[120px] md:max-w-xs text-slate-800 dark:text-slate-200">${escapeHtml(this.getFileName(this._src))}</span>
          
          <div class="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 hidden sm:block"></div>
          
          <div class="flex items-center gap-1.5 hidden sm:flex">
            <button class="pdf-prev-btn p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 active:scale-95 transition-all text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 focus:outline-none">
              <span class="material-icons text-sm">chevron_right</span>
            </button>
            <span class="text-[11px] font-mono whitespace-nowrap bg-slate-200/50 dark:bg-white/5 border border-slate-300/30 px-2 py-0.5 rounded-lg">
              صفحه ۱ از مجهول
            </span>
            <button class="pdf-next-btn p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 active:scale-95 transition-all text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 focus:outline-none">
              <span class="material-icons text-sm">chevron_left</span>
            </button>
          </div>
        </div>

        <!-- Middle: Search Simulation if defined -->
        ${this._hasSearch ? `
          <div class="relative max-w-[140px] md:max-w-[180px] hidden md:block">
            <span class="material-icons text-sm absolute top-1/2 -translate-y-1/2 right-2.5 text-slate-400">search</span>
            <input type="text" placeholder="جستجو در سند..." class="w-full h-8 pr-8 pl-3 rounded-lg text-[11px] bg-slate-200/50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
        ` : ''}

        <!-- Left side: Actions (Zoom, download, print) -->
        <div class="flex items-center gap-1">
          ${this._hasZoom ? `
            <button class="pdf-zoomout-btn p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 focus:outline-none" title="کوچک‌نمایی">
              <span class="material-icons text-lg">zoom_out</span>
            </button>
            <span class="text-[10px] font-mono bg-slate-200/50 dark:bg-white/5 border border-slate-300/30 px-2 py-1 rounded-lg leading-none shrink-0">۱۰۰%</span>
            <button class="pdf-zoomin-btn p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 focus:outline-none" title="بزرگ‌نمایی">
              <span class="material-icons text-lg">zoom_in</span>
            </button>
            <div class="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1"></div>
          ` : ''}

          ${this._hasPrint ? `
            <button class="pdf-print-btn p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 focus:outline-none" title="چاپ فایل">
              <span class="material-icons text-lg">print</span>
            </button>
          ` : ''}

          ${this._hasDownload ? `
            <a href="${escapeHtml(sanitizeUrl(this._src))}" download target="_blank" rel="noopener noreferrer" class="pdf-download-btn p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:text-slate-200 flex items-center justify-center leading-none" title="دریافت پی‌دی‌اف" aria-label="دریافت پی‌دی‌اف">
              <span class="material-icons text-lg">download</span>
            </a>
          ` : ''}
        </div>
      </div>
    ` : '';

    this._containerEl.innerHTML = `
      ${toolbarHTML}

      <!-- Document Stage -->
      <div class="flex-1 w-full relative overflow-hidden bg-slate-300 dark:bg-slate-900 flex items-center justify-center">
        <!-- Genuine PDF Embedding Layer -->
        <iframe src="${escapeHtml(sanitizeUrl(this._src))}#toolbar=0&navpanes=0&scrollbar=1" class="w-full h-full border-none z-[1] opacity-90" title="نمایشگر سند PDF"></iframe>

        <!-- Secure Watermark Overlay CSS Layer -->
        ${this._hasWatermark ? this.createWatermarkMarkup() : ''}
      </div>
    `;

    this.appendChild(this._containerEl);
    this._iframeEl = this._containerEl.querySelector('iframe') as HTMLIFrameElement;

    this.setupListeners();
    this._initialized = true;
  }

  private createWatermarkMarkup(): string {
    const isRepeat = this._watermarkRepeat === 'true';

    // Option A: Watermark Image
    if (this._watermarkImage) {
      const safeWatermarkUrl = escapeHtml(sanitizeUrl(this._watermarkImage, ''));
      if (safeWatermarkUrl) {
        return `
          <div class="absolute inset-0 z-[10] pointer-events-none select-none overflow-hidden opacity-[0.06] dark:opacity-[0.08]" 
            style="background-image: url('${safeWatermarkUrl}'); background-repeat: ${isRepeat ? 'repeat' : 'no-repeat'}; background-position: center; background-size: ${isRepeat ? '120px 120px' : 'contain'};">
          </div>
        `;
      }
    }

    // Option B: Watermark Text
    const text = escapeHtml(this._watermarkText || 'زنیث — محرمانه');
    
    // Create a diagonal grid overlay of texts to look highly industrial and copy-safe
    let gridHTML = '';
    const cols = isRepeat ? 4 : 1;
    const rows = isRepeat ? 5 : 1;

    for (let r = 0; r < rows; r++) {
      gridHTML += `<div class="flex justify-around items-center w-full h-1/5">`;
      for (let c = 0; c < cols; c++) {
        gridHTML += `
          <div class="text-slate-500 dark:text-slate-400 font-sans font-bold tracking-widest uppercase select-none pointer-events-none transform -rotate-[30deg] whitespace-nowrap text-xs sm:text-sm md:text-base leading-none">
            ${text}
          </div>
        `;
      }
      gridHTML += `</div>`;
    }

    return `
      <div class="absolute inset-0 z-[10] pointer-events-none select-none overflow-hidden flex flex-col justify-around items-center opacity-[0.14] dark:opacity-[0.08]">
        ${gridHTML}
      </div>
    `;
  }

  private setupListeners() {
    // Toolbar Interaction Simulation
    if (this._hasToolbar) {
      // Prev Button Simulation click
      this._containerEl.querySelector('.pdf-prev-btn')?.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('zen-pdf-prev', { bubbles: true, composed: true }));
      });

      // Next Button Simulation click
      this._containerEl.querySelector('.pdf-next-btn')?.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('zen-pdf-next', { bubbles: true, composed: true }));
      });

      // Zoom Out click simulation
      this._containerEl.querySelector('.pdf-zoomout-btn')?.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('zen-pdf-zoomout', { bubbles: true, composed: true }));
      });

      // Zoom In click simulation
      this._containerEl.querySelector('.pdf-zoomin-btn')?.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('zen-pdf-zoomin', { bubbles: true, composed: true }));
      });

      // Print implementation
      this._containerEl.querySelector('.pdf-print-btn')?.addEventListener('click', () => {
        try {
          this._iframeEl.contentWindow?.focus();
          this._iframeEl.contentWindow?.print();
          this.dispatchEvent(new CustomEvent('zen-pdf-printed', { bubbles: true, composed: true }));
        } catch {
          // If browser has CORS problems running print on third-party URL, fallback to window.print()
          window.print();
        }
      });
    }
  }

  private getFileName(path: string): string {
    if (!path) return 'سند مشخص‌نشده';
    const parts = path.split('/');
    return parts[parts.length - 1];
  }
}
