import { ZenBaseElement } from './base-element';
export class ZenSwiperItem extends ZenBaseElement {
  connectedCallback() {
    this.dir = 'rtl';
    this.classList.add('swiper-slide', 'w-full', 'shrink-0', 'transition-all', 'duration-300');
  }
}

export class ZenSwiper extends ZenBaseElement {
  private _viewportEl!: HTMLElement;
  private _containerEl!: HTMLElement;
  private _initialized = false;
  private _activeIdx = 0;
  private _slides: HTMLElement[] = [];
  private _autoplayTimer: ReturnType<typeof setInterval> | null = null;
  private _startX = 0;
  private _currentX = 0;
  private _isDragging = false;
  private _startTranslate = 0;
  private _paginationEl: HTMLElement | null = null;
  private _prevBtnEl: HTMLElement | null = null;
  private _nextBtnEl: HTMLElement | null = null;

  // Options
  private _pagination = false;
  private _navigation = false;
  private _autoplay = 0;
  private _loop = false;
  private _effect = 'slide'; // 'slide' | 'fade'
  private _gap = 0;
  private _slidesPerView = 1;
  private _slidesPerViewMd = 1;
  private _slidesPerViewLg = 1;
  private _listenersAttached = false;
  private readonly _boundResize = () => this.recalculateLayout();
  private readonly _boundMouseMove = (e: MouseEvent) => {
    if (!this._isDragging) return;
    this._currentX = e.clientX;
    const diffX = this._currentX - this._startX;
    this._containerEl.style.transform = `translateX(${this._startTranslate + diffX}px)`;
  };
  private readonly _boundMouseUp = () => {
    if (!this._isDragging) return;
    this._isDragging = false;
    this._containerEl.classList.add('transition-transform', 'duration-300');
    this.handleDragEnd();
  };

  connectedCallback() {
    if (this._initialized) {
      this.attachGlobalListeners();
      if (this._autoplay > 0) this.startAutoplay();
      return;
    }
    this.dir = 'rtl';
    this.className = 'block relative w-full overflow-hidden select-none';

    // Parse attributes
    this._pagination = this.hasAttribute('pagination');
    this._navigation = this.hasAttribute('navigation');
    this._loop = this.hasAttribute('loop');
    this._effect = this.getAttribute('effect') || 'slide';
    
    const autoplayAttr = this.getAttribute('autoplay');
    if (autoplayAttr) {
      this._autoplay = parseInt(autoplayAttr, 10) || 0;
    }

    const gapAttr = this.getAttribute('gap');
    if (gapAttr) {
      this._gap = parseInt(gapAttr, 10) || 0;
    }

    this._slidesPerView = parseInt(this.getAttribute('slides-per-view') || '1', 10);
    this._slidesPerViewMd = parseInt(this.getAttribute('slides-per-view-md') || this._slidesPerView.toString(), 10);
    this._slidesPerViewLg = parseInt(this.getAttribute('slides-per-view-lg') || this._slidesPerViewMd.toString(), 10);

    // Grab children slides
    const rawSlides = Array.from(this.querySelectorAll('zen-swiper-item'));
    this._slides = rawSlides as unknown as HTMLElement[];

    // Empty content and rebuild structure
    this.innerHTML = '';

    // Create viewport
    this._viewportEl = document.createElement('div');
    this._viewportEl.className = 'swiper-viewport overflow-hidden w-full relative';

    // Create container/wrapper for slides
    this._containerEl = document.createElement('div');
    if (this._effect === 'fade') {
      this._containerEl.className = 'swiper-container relative w-full h-full min-h-[220px]';
    } else {
      this._containerEl.className = 'swiper-container flex w-full h-full transition-transform duration-300 ease-out';
    }

    // Append slides to the container
    this._slides.forEach((slide, index) => {
      // Re-append
      this._containerEl.appendChild(slide);
      
      if (this._effect === 'fade') {
        slide.className = 'swiper-slide absolute inset-0 w-full h-full transition-opacity duration-500 ease-in-out';
        if (index === 0) {
          slide.style.opacity = '1';
          slide.style.zIndex = '2';
        } else {
          slide.style.opacity = '0';
          slide.style.zIndex = '1';
        }
      }
    });

    this._viewportEl.appendChild(this._containerEl);
    this.appendChild(this._viewportEl);

    // Build navigation UI
    if (this._navigation) {
      this.buildNavigation();
    }

    // Build pagination dots UI
    if (this._pagination) {
      this.buildPagination();
    }

    // Initialize layout calculations
    this.recalculateLayout();

    // Event listeners
    this.attachGlobalListeners();

    // Drag / Touch gestures for sliding
    if (this._effect !== 'fade') {
      this.setupGestures();
    }

    // Autoplay initiation
    if (this._autoplay > 0) {
      this.startAutoplay();
      this.addEventListener('mouseenter', () => this.pauseAutoplay());
      this.addEventListener('mouseleave', () => this.startAutoplay());
    }

    this._initialized = true;
  }

  disconnectedCallback(): void {
    this.pauseAutoplay();
    this.detachGlobalListeners();
  }

  private attachGlobalListeners(): void {
    if (this._listenersAttached || typeof window === 'undefined' || typeof document === 'undefined') return;
    window.addEventListener('resize', this._boundResize);
    if (this._effect !== 'fade') {
      document.addEventListener('mousemove', this._boundMouseMove);
      document.addEventListener('mouseup', this._boundMouseUp);
    }
    this._listenersAttached = true;
  }

  private detachGlobalListeners(): void {
    if (!this._listenersAttached || typeof window === 'undefined' || typeof document === 'undefined') return;
    window.removeEventListener('resize', this._boundResize);
    document.removeEventListener('mousemove', this._boundMouseMove);
    document.removeEventListener('mouseup', this._boundMouseUp);
    this._listenersAttached = false;
  }

  private getEffectiveSlidesPerView(): number {
    const w = window.innerWidth;
    if (w >= 1024) return this._slidesPerViewLg;
    if (w >= 768) return this._slidesPerViewMd;
    return this._slidesPerView;
  }

  private getMaxIndex(): number {
    if (this._effect === 'fade') {
      return this._slides.length - 1;
    }
    const spv = this.getEffectiveSlidesPerView();
    return Math.max(0, this._slides.length - spv);
  }

  private recalculateLayout() {
    if (this._effect === 'fade') {
      // Fade slider does not slide horizontally
      return;
    }

    const spv = this.getEffectiveSlidesPerView();
    // Container width percentage or styles
    this._slides.forEach((slide) => {
      // Set width based on slides per view minus space for gaps
      if (spv === 1) {
        slide.style.width = '100%';
        slide.style.marginLeft = '0px';
      } else {
        const totalGaps = spv - 1;
        const totalGapPixels = totalGaps * this._gap;
        slide.style.width = `calc((100% - ${totalGapPixels}px) / ${spv})`;
        slide.style.marginLeft = `${this._gap}px`; // RTL margin left acts as gap spacing
      }
    });

    // Make sure index is clamped after window size changes
    this._activeIdx = Math.min(this._activeIdx, this.getMaxIndex());
    this.updateContainerTranslate();
    
    if (this._pagination) {
      this.rebuildPaginationDots();
    }
  }

  private buildNavigation() {
    // Next/Prev Buttons
    this._prevBtnEl = document.createElement('button');
    this._prevBtnEl.className = 'absolute top-1/2 -translate-y-1/2 right-3 w-9 h-9 rounded-full bg-white/80 dark:bg-[#09090b]/80 border border-slate-200 dark:border-[#27272A]/90 text-slate-700 dark:text-slate-200 shadow-md flex items-center justify-center transition-all hover:bg-white dark:hover:bg-[#18181B] z-10 leading-none focus:outline-none';
    this._prevBtnEl.innerHTML = '<span class="material-icons text-base">chevron_right</span>'; // RTL - prev is visually right arrow
    this._prevBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.slidePrev();
    });

    this._nextBtnEl = document.createElement('button');
    this._nextBtnEl.className = 'absolute top-1/2 -translate-y-1/2 left-3 w-9 h-9 rounded-full bg-white/80 dark:bg-[#09090b]/80 border border-slate-200 dark:border-[#27272A]/90 text-slate-700 dark:text-slate-200 shadow-md flex items-center justify-center transition-all hover:bg-white dark:hover:bg-[#18181B] z-10 leading-none focus:outline-none';
    this._nextBtnEl.innerHTML = '<span class="material-icons text-base">chevron_left</span>'; // RTL - next is visually left arrow
    this._nextBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.slideNext();
    });

    this.appendChild(this._prevBtnEl);
    this.appendChild(this._nextBtnEl);
  }

  private buildPagination() {
    this._paginationEl = document.createElement('div');
    this._paginationEl.className = 'absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10';
    this.appendChild(this._paginationEl);
  }

  private rebuildPaginationDots() {
    if (!this._paginationEl) return;
    this._paginationEl.innerHTML = '';

    // If it's fade or normal slides, determine dot counts
    let totalDots = this._slides.length;
    if (this._effect === 'slide') {
      const spv = this.getEffectiveSlidesPerView();
      // Only render dots for slide boundaries
      totalDots = Math.max(1, this._slides.length - spv + 1);
    }

    if (totalDots <= 1) return;

    for (let i = 0; i < totalDots; i++) {
      const dot = document.createElement('button');
      dot.className = `w-2 h-2 rounded-full transition-all duration-350 focus:outline-none ${
        i === this._activeIdx ? 'bg-indigo-600 w-4' : 'bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
      }`;
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        this.slideTo(i);
      });
      this._paginationEl.appendChild(dot);
    }
  }

  private updatePaginationDots() {
    if (!this._paginationEl) return;
    const dots = Array.from(this._paginationEl.children) as HTMLElement[];
    dots.forEach((dot, idx) => {
      if (idx === this._activeIdx) {
        dot.className = 'w-4 h-2 rounded-full transition-all duration-350 focus:outline-none bg-indigo-600';
      } else {
        dot.className = 'w-2 h-2 rounded-full transition-all duration-350 focus:outline-none bg-slate-300 dark:bg-slate-700 hover:bg-slate-400';
      }
    });
  }

  private updateContainerTranslate() {
    if (this._effect === 'fade') {
      this._slides.forEach((slide, idx) => {
        if (idx === this._activeIdx) {
          slide.style.opacity = '1';
          slide.style.zIndex = '2';
        } else {
          slide.style.opacity = '0';
          slide.style.zIndex = '1';
        }
      });
      return;
    }

    const containerWidth = this._viewportEl.clientWidth;
    const spv = this.getEffectiveSlidesPerView();

    let translatePx = 0;
    if (this._activeIdx > 0) {
      if (spv === 1) {
        translatePx = this._activeIdx * containerWidth;
      } else {
        const slideWidthWithGap = (containerWidth - (spv - 1) * this._gap) / spv + this._gap;
        translatePx = this._activeIdx * slideWidthWithGap;
      }
    }

    // RTL direction: sliding left moves visually to the right, which is a positive transform translate standard
    this._containerEl.style.transform = `translateX(${translatePx}px)`;
  }

  public slideNext() {
    const maxIdx = this.getMaxIndex();
    if (this._activeIdx < maxIdx) {
      this.slideTo(this._activeIdx + 1);
    } else if (this._loop) {
      this.slideTo(0);
    }
  }

  public slidePrev() {
    if (this._activeIdx > 0) {
      this.slideTo(this._activeIdx - 1);
    } else if (this._loop) {
      this.slideTo(this.getMaxIndex());
    }
  }

  public slideTo(index: number) {
    const clampedIdx = Math.max(0, Math.min(index, this.getMaxIndex()));
    if (clampedIdx === this._activeIdx) return;

    this._activeIdx = clampedIdx;
    this.updateContainerTranslate();
    
    if (this._pagination) {
      this.updatePaginationDots();
    }

    this.dispatchEvent(new CustomEvent('zen-swiper-index-change', {
      bubbles: true,
      composed: true,
      detail: { activeIndex: this._activeIdx }
    }));
  }

  private startAutoplay() {
    if (this._autoplay <= 0) return;
    this.pauseAutoplay();
    this._autoplayTimer = setInterval(() => {
      this.slideNext();
    }, this._autoplay);
  }

  private pauseAutoplay() {
    if (this._autoplayTimer) {
      clearInterval(this._autoplayTimer);
      this._autoplayTimer = null;
    }
  }

  private setupGestures() {
    // Touch Events
    this._containerEl.addEventListener('touchstart', (e) => {
      this._startX = e.touches[0].clientX;
      this._startTranslate = this.getTranslateX();
      this._isDragging = true;
      this._containerEl.classList.remove('transition-transform', 'duration-300');
      this.pauseAutoplay();
    }, { passive: true });

    this._containerEl.addEventListener('touchmove', (e) => {
      if (!this._isDragging) return;
      this._currentX = e.touches[0].clientX;
      const diffX = this._currentX - this._startX;
      // Implement translation on active drag
      this._containerEl.style.transform = `translateX(${this._startTranslate + diffX}px)`;
    }, { passive: true });

    this._containerEl.addEventListener('touchend', () => {
      if (!this._isDragging) return;
      this._isDragging = false;
      this._containerEl.classList.add('transition-transform', 'duration-300');
      this.handleDragEnd();
    }, { passive: true });

    // Mouse Events
    this._containerEl.addEventListener('mousedown', (e) => {
      this._startX = e.clientX;
      this._startTranslate = this.getTranslateX();
      this._isDragging = true;
      this._containerEl.classList.remove('transition-transform', 'duration-300');
      this.pauseAutoplay();
    });
  }

  private getTranslateX(): number {
    const style = window.getComputedStyle(this._containerEl);
    const matrix = new WebKitCSSMatrix(style.transform);
    return matrix.m41;
  }

  private handleDragEnd() {
    const diffX = this._currentX - this._startX;
    const threshold = this._viewportEl.clientWidth / 6;

    if (Math.abs(diffX) > threshold) {
      if (diffX > 0) {
        // Dragged right (means slide next visually or prev depending on direction)
        // In RTL dragging right is visual slidePrev (positive translate)
        this.slidePrev();
      } else {
        // Dragged left
        this.slideNext();
      }
    }

    // Snap back
    this.updateContainerTranslate();
    this.startAutoplay();
  }
}
