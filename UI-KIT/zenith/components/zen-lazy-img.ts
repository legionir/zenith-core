import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export class ZenLazyImg extends ZenBaseElement {
  private _imgEl!: HTMLImageElement;
  private _placeholderEl!: HTMLElement;
  private _initialized = false;
  private _zoomOverlay: HTMLElement | null = null;
  private _observer: IntersectionObserver | null = null;
  private _activeEscHandler: ((e: KeyboardEvent) => void) | null = null;

  disconnectedCallback(): void {
    this._observer?.disconnect();
    this._observer = null;
    if (this._activeEscHandler && typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._activeEscHandler);
      this._activeEscHandler = null;
    }
    this._zoomOverlay?.remove();
    this._zoomOverlay = null;
  }

  connectedCallback() {
    if (this._initialized) return;
    this.dir = 'rtl';
    this.className = 'block relative overflow-hidden bg-slate-100 dark:bg-slate-900 rounded-xl leading-none';

    const src = sanitizeUrl(this.getAttribute('src'), '');
    const placeholder = sanitizeUrl(this.getAttribute('placeholder'), '');
    const alt = this.getAttribute('alt') || '';
    const width = this.getAttribute('width') || '';
    const height = this.getAttribute('height') || '';
    const hasZoom = this.hasAttribute('zen-zoom');

    // Setting dimensions if provided
    if (width) this.style.width = width.endsWith('px') || width.endsWith('%') ? width : `${width}px`;
    if (height) this.style.height = height.endsWith('px') || height.endsWith('%') ? height : `${height}px`;

    // Create placeholder element
    this._placeholderEl = document.createElement('div');
    this._placeholderEl.className = 'absolute inset-0 bg-cover bg-center filter blur-md transform scale-105 transition-opacity duration-500 ease-out z-[1]';
    if (placeholder) {
      this._placeholderEl.style.backgroundImage = `url('${placeholder}')`;
    } else {
      // Warm grey subtle default placeholder pattern
      this._placeholderEl.className += ' bg-slate-200 dark:bg-slate-800 flex items-center justify-center';
      this._placeholderEl.innerHTML = `
        <span class="material-icons text-slate-400 dark:text-slate-600 text-2xl animate-pulse">image</span>
      `;
    }
    this.appendChild(this._placeholderEl);

    // Create real image element but don't set src yet
    this._imgEl = document.createElement('img');
    this._imgEl.className = 'w-full h-full object-cover opacity-0 transition-opacity duration-500 ease-out z-[2] relative cursor-pointer';
    this._imgEl.alt = alt;
    this._imgEl.setAttribute('referrerpolicy', 'no-referrer');

    if (hasZoom) {
      this._imgEl.addEventListener('click', () => this.openZoom(src, alt));
    }

    this.appendChild(this._imgEl);

    // Trigger loading using IntersectionObserver
    if (typeof IntersectionObserver !== 'undefined') {
      this._observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.loadImage(src);
            this._observer?.unobserve(this);
          }
        });
      }, { rootMargin: '50px' });

      this._observer.observe(this);
    } else {
      this.loadImage(src);
    }
    this._initialized = true;
  }

  private loadImage(src: string) {
    if (!src) return;
    this._imgEl.src = src;
    
    this._imgEl.addEventListener('load', () => {
      this._imgEl.classList.remove('opacity-0');
      this._imgEl.classList.add('opacity-100');
      this._placeholderEl.classList.add('opacity-0');
      setTimeout(() => {
        if (this._placeholderEl.parentNode) {
          this._placeholderEl.remove();
        }
      }, 500);
      this.dispatchEvent(new CustomEvent('zen-image-loaded', { bubbles: true, composed: true }));
    });

    this._imgEl.addEventListener('error', () => {
      if (this._placeholderEl) {
        this._placeholderEl.classList.remove('opacity-0');
        this._placeholderEl.innerHTML = `
          <div class="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
            <span class="material-icons text-rose-500 text-xl">broken_image</span>
            <span class="text-[10px] text-slate-400 font-sans">خطا در بارگذاری تصویر</span>
          </div>
        `;
      }
      this.dispatchEvent(new CustomEvent('zen-image-error', { bubbles: true, composed: true }));
    });
  }

  private openZoom(src: string, alt: string) {
    if (this._zoomOverlay) return;

    this._zoomOverlay = document.createElement('div');
    this._zoomOverlay.className = 'fixed inset-0 z-[100000] bg-[#09090b]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 opacity-0 transition-opacity duration-300 cursor-zoom-out';
    const safeSrc = sanitizeUrl(src, '');
    const safeAlt = escapeHtml(alt);
    this._zoomOverlay.innerHTML = `
      <div class="relative max-w-5xl max-h-[85vh] overflow-hidden rounded-2xl border border-white/10 shadow-2xl scale-95 transition-transform duration-300">
        <img src="${escapeHtml(safeSrc)}" alt="${safeAlt}" referrerpolicy="no-referrer" class="max-w-full max-h-[85vh] object-contain" />
        <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-center">
          <p class="text-white text-sm font-semibold">${safeAlt || 'مشاهده تصویر'}</p>
        </div>
      </div>
      <button type="button" aria-label="بستن" class="absolute top-4 right-4 w-10 h-10 rounded-xl bg-white/15 hover:bg-white/20 text-white flex items-center justify-center transition-all leading-none border border-white/10">
        <span class="material-icons text-xl" aria-hidden="true">close</span>
      </button>
    `;

    document.body.appendChild(this._zoomOverlay);

    // Fade in
    setTimeout(() => {
      this._zoomOverlay?.classList.remove('opacity-0');
      this._zoomOverlay?.querySelector('div')?.classList.remove('scale-95');
    }, 10);

    const closeHandler = () => {
      if (!this._zoomOverlay) return;
      this._zoomOverlay.classList.add('opacity-0');
      this._zoomOverlay.querySelector('div')?.classList.add('scale-95');
      setTimeout(() => {
        this._zoomOverlay?.remove();
        this._zoomOverlay = null;
      }, 300);
    };

    this._zoomOverlay.addEventListener('click', closeHandler);
    this._zoomOverlay.querySelector('button')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeHandler();
    });

    // Close on Escape key
    const escHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeHandler();
        document.removeEventListener('keydown', escHandler);
        this._activeEscHandler = null;
      }
    };
    this._activeEscHandler = escHandler;
    document.addEventListener('keydown', escHandler);
  }
}
