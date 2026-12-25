import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenTimeline extends ZenBaseElement {
  static get observedAttributes() {
    return ['layout', 'line-style'];
  }

  private _initialized = false;

  connectedCallback() {
     this._initialized = true;
     this.dir = 'rtl';
     this.render();
  }

  attributeChangedCallback() {
      if (this._initialized) {
        this.render();
      }
  }

  private render() {
    const layout = this.getAttribute('layout') || 'right';
    const lineStyle = this.getAttribute('line-style') || 'solid';

    let layoutClass = '';
    if (layout === 'alternate') {
      layoutClass = 'timeline-alternate';
    } else if (layout === 'left') {
      layoutClass = 'timeline-left';
    } else {
      layoutClass = 'timeline-right';
    }

    this.className = `block relative py-1 space-y-6 ${layoutClass} line-${lineStyle}`;

    let styleBlock = this.querySelector(':scope > .zen-timeline-style') as HTMLStyleElement;
    if (!styleBlock) {
      styleBlock = document.createElement('style');
      styleBlock.className = 'zen-timeline-style';
      this.insertBefore(styleBlock, this.firstChild);
    }

    styleBlock.textContent = `
      /* Vertical line guide for the host element */
      zen-timeline::before {
        content: '';
        position: absolute;
        top: 8px;
        bottom: 8px;
        width: 2px;
        background-color: #27272A;
        z-index: 0;
      }
      
      zen-timeline.line-dashed::before {
        background-color: transparent !important;
        border-left: 2px dashed #27272A;
      }
      zen-timeline.line-dotted::before {
        background-color: transparent !important;
        border-left: 2px dotted #27272A;
      }
      zen-timeline.line-none::before {
        display: none;
      }

      zen-timeline.timeline-right::before {
        right: 17px;
        left: auto;
      }
      zen-timeline.timeline-left::before {
        left: 17px;
        right: auto;
      }
      zen-timeline.timeline-alternate::before {
        left: 50%;
        transform: translateX(-50%);
      }

      @media (max-width: 768px) {
        zen-timeline.timeline-alternate::before {
          right: 17px !important;
          left: auto !important;
          transform: none !important;
        }
      }
    `;
  }
}

export class ZenTimelineItem extends ZenBaseElement {
  static get observedAttributes() {
    return ['title', 'description', 'time', 'icon', 'color', 'status'];
  }

  private _dotEl: HTMLElement | null = null;
  private _contentEl: HTMLElement | null = null;
  private _timeEl: HTMLElement | null = null;
  private _initialized = false;

  connectedCallback() {
    this._initialized = true;
    this.dir = 'rtl';
    this.render();
  }

  attributeChangedCallback() {
      if (this._initialized) {
        this.render();
      }
  }

  private render() {
    const title = this.getAttribute('title') || '';
    const description = this.getAttribute('description') || '';
    const time = this.getAttribute('time') || '';
    const icon = this.getAttribute('icon') || '';
    const status = this.getAttribute('status') || 'default';
    const customColor = this.getAttribute('color') || '';

    const parent = this.closest('zen-timeline');
    const layout = parent ? parent.getAttribute('layout') : 'right';

    let dotColorClass = 'bg-[#09090B] border-[#27272A] text-slate-400';
    let ringPingHTML = '';
    
    if (customColor) {
      dotColorClass = customColor;
    } else {
      if (status === 'completed') {
        dotColorClass = 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400';
      } else if (status === 'active') {
        dotColorClass = 'bg-indigo-500/10 border-indigo-500 text-indigo-400';
        ringPingHTML = '<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500/10 opacity-75 ring-2 ring-indigo-500/30"></span>';
      } else if (status === 'pending') {
        dotColorClass = 'bg-amber-500/10 border-amber-500/30 text-amber-500';
      }
    }

    let itemStyleClass = 'flex flex-row text-right items-stretch relative'; 
    let contentContainerClass = 'flex-1 pr-12 pl-4 text-right'; 
    let timeContainerClass = 'w-24 shrink-0 text-left text-xs font-mono text-slate-500 pt-1 leading-normal';

    if (layout === 'left') {
      itemStyleClass = 'flex flex-row-reverse text-left items-stretch relative';
      contentContainerClass = 'flex-1 pl-12 pr-4 text-left';
      timeContainerClass = 'w-24 shrink-0 text-right text-xs font-mono text-slate-500 pt-1 leading-normal';
    } else if (layout === 'alternate') {
      const index = Array.from(this.parentElement?.children || []).indexOf(this) - 1; // Subtract 1 for the <style> element
      const normalizedIndex = Math.max(0, index);
      const isEven = normalizedIndex % 2 === 0;

      itemStyleClass = `flex flex-row text-right items-stretch relative md:items-start md:grid md:grid-cols-[1fr_auto_1fr] md:gap-x-0`;
      
      if (isEven) {
        contentContainerClass = 'col-start-3 text-right md:pr-12 md:pl-4';
        timeContainerClass = 'col-start-1 whitespace-nowrap text-left text-xs font-mono text-slate-500 pt-1.5 md:pr-12 md:pl-4 md:text-left';
      } else {
        contentContainerClass = 'col-start-1 text-right md:pl-12 md:pr-4 md:text-left';
        timeContainerClass = 'whitespace-nowrap text-left text-xs font-mono text-slate-500 pt-1.5 col-start-3 md:pr-4 md:pl-12 md:text-right';
      }
    }

    let dotIconHTML = '';
    let dotSizeClass = 'w-9 h-9';
    if (icon) {
      dotIconHTML = `<span class="material-icons text-[16px]" aria-hidden="true">${escapeHtml(icon)}</span>`;
    } else {
      dotSizeClass = 'w-5 h-5 mt-2 md:mt-1';
      dotIconHTML = `<span class="w-1.5 h-1.5 rounded-full ${status === 'completed' ? 'bg-emerald-400' : status === 'active' ? 'bg-indigo-400' : 'bg-slate-400'}"></span>`;
    }

    const alternateDotOffsetClass = layout === 'alternate' 
      ? 'md:col-start-2 md:relative md:top-0 md:inset-auto md:w-[36px] md:translate-x-0 md:mx-[-18px]' 
      : (layout === 'left' ? 'absolute left-0' : 'absolute right-0');

    this.className = `block z-10 ${itemStyleClass}`;
    
    // Dot container
    if (this._dotEl) this._dotEl.remove();
    this._dotEl = document.createElement('div');
    this._dotEl.className = `top-1 z-10 flex items-center justify-center pointer-events-none ${alternateDotOffsetClass}`;
    if (layout !== 'alternate') this._dotEl.classList.add('absolute');
    
    this._dotEl.innerHTML = `
      <div class="relative flex ${dotSizeClass} rounded-full border-2 border-[#27272A] bg-[#09090B] items-center justify-center transition-all ${dotColorClass}">
        ${ringPingHTML}
        ${dotIconHTML}
      </div>
    `;
    
    // Time container
    if (this._timeEl) this._timeEl.remove();
    this._timeEl = document.createElement('div');
    this._timeEl.className = timeContainerClass;
    const timeSpan = document.createElement('span');
    timeSpan.textContent = time;
    this._timeEl.appendChild(timeSpan);

    // Now, wrap up Light DOM content into a content container, WITHOUT moving the nodes to avoid Angular bugs,
    // wait! If we don't move nodes, we can't enclose them easily in grid unless we use `display: contents` wrapper.
    // Or we just insert the dotEl and timeEl, and apply `display: contents` to `contentContainer`?
    // Actually, `contentContainerClass` should be applied to `this`, but `this` is already flex/grid row!
    // So we need a wrapper for the body. But we can't `appendChild` existing children.
    // CSS trick: we can use `grid` layout and wrap the whole thing! If `<zen-timeline-item>` is `display: grid`, we can position `::before` as the body? No.
    // Let's create an overlay or just carefully append elements.
    
    if (!this._contentEl) {
       this._contentEl = document.createElement('div');
       this._contentEl.className = `${contentContainerClass} font-sans zen-timeline-item-body`;
       
       const spaceContainer = document.createElement('div');
       spaceContainer.className = 'space-y-1';
       
       const titleEl = document.createElement('h4');
       titleEl.className = 'zen-timeline-item-title text-xs font-bold text-slate-100 mb-1';
       
       const descEl = document.createElement('p');
       descEl.className = 'zen-timeline-item-desc text-[11px] text-slate-400 leading-relaxed mb-3';
       
       spaceContainer.appendChild(titleEl);
       spaceContainer.appendChild(descEl);
       this._contentEl.appendChild(spaceContainer);
       
       // Move existing light DOM inside the content element just ONCE safely.
       while(this.firstChild) {
          this._contentEl.appendChild(this.firstChild);
       }
       
       this.appendChild(this._dotEl);
       if (layout === 'alternate' && Array.from(this.parentElement?.children || []).indexOf(this) % 2 !== 0) {
           this.appendChild(this._contentEl);
           this.appendChild(this._timeEl);
       } else {
           this.appendChild(this._contentEl);
           this.appendChild(this._timeEl);
       }
    } else {
       // Updating existing
       this._contentEl.className = `${contentContainerClass} font-sans zen-timeline-item-body`;
       this.insertBefore(this._dotEl, this.firstChild);
       this.appendChild(this._timeEl);
    }
    
    // Update texts inside _contentEl
    const titleEl = this._contentEl.querySelector('.zen-timeline-item-title') as HTMLElement;
    const descEl = this._contentEl.querySelector('.zen-timeline-item-desc') as HTMLElement;
    
    if (title) {
      titleEl.textContent = title;
      titleEl.style.display = 'block';
    } else {
      titleEl.style.display = 'none';
    }
    if (description) {
      descEl.textContent = description;
      descEl.style.display = 'block';
    } else {
      descEl.style.display = 'none';
    }
    
    // Swap order for alternate layout
    if (layout === 'alternate') {
      const index = Array.from(this.parentElement?.children || []).indexOf(this) - 1;
      const isEven = Math.max(0, index) % 2 === 0;
      if (isEven) {
        this.appendChild(this._timeEl);
        this.appendChild(this._dotEl);
        this.appendChild(this._contentEl);
      } else {
        this.appendChild(this._contentEl);
        this.appendChild(this._dotEl);
        this.appendChild(this._timeEl);
      }
    } else {
        this.insertBefore(this._dotEl, this.firstChild);
        this.appendChild(this._timeEl);
    }
  }
}

