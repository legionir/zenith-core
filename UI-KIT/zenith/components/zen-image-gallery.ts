import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export interface GalleryImage {
  src: string;
  thumbnail?: string;
  alt?: string;
}

export class ZenImageGallery extends ZenBaseElement {
  private _images: GalleryImage[] = [];
  private _gridEl!: HTMLElement;
  private _lightboxEl: HTMLElement | null = null;
  private _initialized = false;
  private _activeKeysHandler: ((e: KeyboardEvent) => void) | null = null;

  private _columns = 3;
  private _lightbox = false;
  private _zoom = false;
  private _download = false;

  disconnectedCallback(): void {
    if (this._activeKeysHandler && typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._activeKeysHandler);
      this._activeKeysHandler = null;
    }
    this._lightboxEl?.remove();
    this._lightboxEl = null;
  }

  connectedCallback() {
    if (this._initialized) return;
    this.dir = 'rtl';
    this.className = 'block w-full';

    // Parse attributes
    this._columns = parseInt(this.getAttribute('columns') || '3', 10);
    this._lightbox = this.hasAttribute('lightbox');
    this._zoom = this.hasAttribute('zoom');
    this._download = this.hasAttribute('download');

    // Create Grid Container
    this._gridEl = document.createElement('div');
    this.updateGridColumnsClass();

    this.appendChild(this._gridEl);

    this.renderImages();
    this._initialized = true;
  }

  static get observedAttributes() {
    return ['columns', 'lightbox', 'zoom', 'download'];
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (!this._initialized) return;
    if (name === 'columns') {
      this._columns = parseInt(newValue || '3', 10);
      this.updateGridColumnsClass();
    } else if (name === 'lightbox') {
      this._lightbox = this.hasAttribute('lightbox');
    } else if (name === 'zoom') {
      this._zoom = this.hasAttribute('zoom');
    } else if (name === 'download') {
      this._download = this.hasAttribute('download');
    }
  }

  private updateGridColumnsClass() {
    if (!this._gridEl) return;
    
    // Clear previous column classes
    this._gridEl.className = 'grid gap-4 w-full';
    
    if (this._columns === 1) {
      this._gridEl.classList.add('grid-cols-1');
    } else if (this._columns === 2) {
      this._gridEl.classList.add('grid-cols-1', 'sm:grid-cols-2');
    } else if (this._columns === 3) {
      this._gridEl.classList.add('grid-cols-1', 'sm:grid-cols-2', 'md:grid-cols-3');
    } else if (this._columns === 4) {
      this._gridEl.classList.add('grid-cols-1', 'sm:grid-cols-2', 'md:grid-cols-3', 'lg:grid-cols-4');
    } else {
      this._gridEl.classList.add('grid-cols-2', 'md:grid-cols-3', 'lg:grid-cols-4');
    }
  }

  get images(): GalleryImage[] {
    return this._images;
  }

  set images(value: GalleryImage[]) {
    this._images = Array.isArray(value) ? value : [];
    if (this._initialized) {
      this.renderImages();
    }
  }

  private renderImages() {
    if (!this._gridEl) return;
    this._gridEl.innerHTML = '';

    if (this._images.length === 0) {
      this._gridEl.innerHTML = `
        <div class="col-span-full py-8 text-center text-slate-400 dark:text-slate-600 bg-slate-50 dark:bg-[#18181b]/30 border border-dashed border-slate-200 dark:border-[#27272A] rounded-2xl">
          <span class="material-icons text-3xl mb-1.5 gray-400">no_photography</span>
          <p class="text-xs font-sans">هیچ تصویری در این گالری موجود نیست.</p>
        </div>
      `;
      return;
    }

    this._images.forEach((img, index) => {
      const card = document.createElement('div');
      card.className = 'group relative overflow-hidden bg-slate-100 dark:bg-slate-900 rounded-xl leading-none border border-slate-200 dark:border-[#27272A]/40 aspect-square cursor-pointer transition-all duration-300 hover:border-indigo-500/30';
      
      const thumbSrc = sanitizeUrl(img.thumbnail || img.src, '');
      const fullSrc = sanitizeUrl(img.src, '#');
      const altText = escapeHtml(img.alt || '');

      card.innerHTML = `
        <img src="${escapeHtml(thumbSrc)}" alt="${altText}" referrerpolicy="no-referrer" class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
        
        <!-- Overlay on hover -->
        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-1.5 z-[2]">
          ${this._lightbox ? `
            <button type="button" aria-label="مشاهده تصویر" class="not-prose gallery-lightbox-btn p-2 rounded-xl bg-white/20 hover:bg-white/35 backdrop-blur-md text-white transition-all scale-90 group-hover:scale-100 duration-300">
              <span class="material-icons text-lg" aria-hidden="true">visibility</span>
            </button>
          ` : ''}
          ${this._download ? `
            <a href="${escapeHtml(fullSrc)}" download target="_blank" rel="noopener noreferrer" aria-label="دانلود تصویر" class="not-prose gallery-download-btn p-2 rounded-xl bg-white/20 hover:bg-white/35 backdrop-blur-md text-white transition-all scale-90 group-hover:scale-100 duration-300">
              <span class="material-icons text-lg" aria-hidden="true">download</span>
            </a>
          ` : ''}
        </div>

        ${img.alt ? `
          <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-[3]">
            <p class="text-white text-xs font-medium truncate">${altText}</p>
          </div>
        ` : ''}
      `;

      // Click event for the container / Lightbox action
      card.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('.gallery-download-btn')) {
          // Let link handle it
          return;
        }

        if (this._lightbox) {
          e.preventDefault();
          this.openLightbox(index);
        }
      });

      this._gridEl.appendChild(card);
    });
  }

  private openLightbox(index: number) {
    if (this._lightboxEl) return;
    let activeIndex = index;

    this._lightboxEl = document.createElement('div');
    this._lightboxEl.className = 'fixed inset-0 z-[100000] bg-[#09090b]/97 backdrop-blur-md flex flex-col items-center justify-center p-4 opacity-0 transition-opacity duration-300 select-none';
    
    const updateLightboxContent = () => {
      if (!this._lightboxEl) return;
      const currentImg = this._images[activeIndex];
      if (!currentImg) return;

      const bodyContainer = this._lightboxEl.querySelector('.lightbox-image-wrapper') as HTMLElement;
      if (bodyContainer) {
        const safeSrc = sanitizeUrl(currentImg.src, '');
        const safeAlt = escapeHtml(currentImg.alt || '');
        bodyContainer.innerHTML = `
          <img src="${escapeHtml(safeSrc)}" alt="${safeAlt}" referrerpolicy="no-referrer" 
            class="max-w-full max-h-[75vh] object-contain rounded-xl shadow-2xl transition-all duration-300 transform scale-95 opacity-0 ${this._zoom ? 'cursor-zoom-in' : ''}" />
        `;

        const imgEl = bodyContainer.querySelector('img') as HTMLImageElement;
        
        imgEl.addEventListener('load', () => {
          imgEl.classList.remove('opacity-0', 'scale-95');
          imgEl.classList.add('opacity-100', 'scale-100');
        });

        // Optional Zoom feature inside lightbox
        if (this._zoom) {
          let isZoomed = false;
          imgEl.addEventListener('click', (e) => {
            e.stopPropagation();
            isZoomed = !isZoomed;
            if (isZoomed) {
              imgEl.className = 'max-w-none max-h-none w-[150%] h-auto object-contain cursor-zoom-out transition-all duration-350';
              // Allow scroll or center
              bodyContainer.style.overflow = 'auto';
            } else {
              imgEl.className = 'max-w-full max-h-[75vh] object-contain rounded-xl shadow-2xl transition-all duration-300 cursor-zoom-in';
              bodyContainer.style.overflow = 'hidden';
            }
          });
        }
      }

      // Title/Alt label
      const altLabel = this._lightboxEl.querySelector('.lightbox-alt-label') as HTMLElement;
      if (altLabel) {
        altLabel.textContent = currentImg.alt || `تصویر ${activeIndex + 1} از ${this._images.length}`;
      }

      // Download key update
      const dlLink = this._lightboxEl.querySelector('.lightbox-dl-btn') as HTMLAnchorElement;
      if (dlLink) {
        dlLink.href = currentImg.src;
      }
    };

    this._lightboxEl.innerHTML = `
      <!-- Toolbar -->
      <div class="absolute top-4 inset-x-4 flex items-center justify-between text-white z-10 p-2">
        <div class="flex items-center gap-2">
          <button class="lightbox-close-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors border border-white/10 leading-none focus:outline-none">
            <span class="material-icons text-xl">close</span>
          </button>
          ${this._download ? `
            <a href="#" download target="_blank" class="lightbox-dl-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors border border-white/10 leading-none">
              <span class="material-icons text-xl">download</span>
            </a>
          ` : ''}
        </div>
        <p class="lightbox-alt-label text-sm font-medium opacity-90 truncate max-w-xs md:max-w-xl"></p>
        <span class="text-xs font-mono bg-white/10 px-2.5 py-1 rounded-lg border border-white/10 shrink-0">
          <span class="lightbox-index">${activeIndex + 1}</span> / ${this._images.length}
        </span>
      </div>

      <!-- Navigation keys -->
      ${this._images.length > 1 ? `
        <button class="lightbox-prev-btn absolute top-1/2 -translate-y-1/2 right-4 w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/10 z-10 focus:outline-none">
          <span class="material-icons">chevron_right</span>
        </button>
        <button class="lightbox-next-btn absolute top-1/2 -translate-y-1/2 left-4 w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/10 z-10 focus:outline-none">
          <span class="material-icons">chevron_left</span>
        </button>
      ` : ''}

      <!-- Dynamic Screen -->
      <div class="lightbox-image-wrapper w-full h-full flex items-center justify-center overflow-hidden p-6">
        <!-- Content injected here -->
      </div>
    `;

    document.body.appendChild(this._lightboxEl);

    // Initial fill
    updateLightboxContent();

    // Fade in
    setTimeout(() => {
      this._lightboxEl?.classList.remove('opacity-0');
    }, 10);

    const closeLightbox = () => {
      if (!this._lightboxEl) return;
      this._lightboxEl.classList.add('opacity-0');
      setTimeout(() => {
        this._lightboxEl?.remove();
        this._lightboxEl = null;
      }, 300);
    };

    // Close button click
    this._lightboxEl.querySelector('.lightbox-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeLightbox();
    });

    // Main Backdrop Close click
    this._lightboxEl.addEventListener('click', (e) => {
      const el = this._lightboxEl;
      if (el && (e.target === el || e.target === el.querySelector('.lightbox-image-wrapper'))) {
        closeLightbox();
      }
    });

    // Prev Button
    this._lightboxEl.querySelector('.lightbox-prev-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      activeIndex = (activeIndex - 1 + this._images.length) % this._images.length;
      
      const indexIndicator = this._lightboxEl?.querySelector('.lightbox-index');
      if (indexIndicator) indexIndicator.textContent = (activeIndex + 1).toString();
      
      updateLightboxContent();
    });

    // Next Button
    this._lightboxEl.querySelector('.lightbox-next-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      activeIndex = (activeIndex + 1) % this._images.length;
      
      const indexIndicator = this._lightboxEl?.querySelector('.lightbox-index');
      if (indexIndicator) indexIndicator.textContent = (activeIndex + 1).toString();

      updateLightboxContent();
    });

    const keysHandler = (e: KeyboardEvent) => {
      if (!this._lightboxEl) {
        document.removeEventListener('keydown', keysHandler);
        this._activeKeysHandler = null;
        return;
      }
      if (e.key === 'Escape') {
        closeLightbox();
        document.removeEventListener('keydown', keysHandler);
        this._activeKeysHandler = null;
      } else if (e.key === 'ArrowRight' && this._images.length > 1) {
        activeIndex = (activeIndex - 1 + this._images.length) % this._images.length;
        const idxEl = this._lightboxEl.querySelector('.lightbox-index');
        if (idxEl) idxEl.textContent = (activeIndex + 1).toString();
        updateLightboxContent();
      } else if (e.key === 'ArrowLeft' && this._images.length > 1) {
        activeIndex = (activeIndex + 1) % this._images.length;
        const idxEl = this._lightboxEl.querySelector('.lightbox-index');
        if (idxEl) idxEl.textContent = (activeIndex + 1).toString();
        updateLightboxContent();
      }
    };

    this._activeKeysHandler = keysHandler;
    document.addEventListener('keydown', keysHandler);
  }
}
