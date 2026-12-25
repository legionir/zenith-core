import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenImageCrop extends ZenBaseElement {
  private fileInputEl: HTMLInputElement | null = null;
  private uploadAreaEl: HTMLDivElement | null = null;
  private cropperContainerEl: HTMLDivElement | null = null;
  private canvasEl: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private errorEl: HTMLDivElement | null = null;

  private image: HTMLImageElement | null = null;
  private base64Value = '';
  
  // Crop box state (relative to canvas coordinate space)
  private cropX = 50;
  private cropY = 50;
  private cropW = 150;
  private cropH = 150;
  
  private isDragging = false;
  private isResizing = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private activeHandle: string | null = null; // 'center' or 'br' (bottom-right)

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'label', 'aspect-ratio'];
  }

  connectedCallback() {
    this.render();
  }

  get value(): string {
    return this.base64Value;
  }

  set value(val: string) {
    this.base64Value = val || '';
    this.setAttribute('value', this.base64Value);
    if (!val) {
      this.resetCropState();
    }
  }

  get name(): string {
    return this.getAttribute('name') || '';
  }

  set name(val: string) {
    this.setAttribute('name', val);
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this.base64Value) {
        this.base64Value = newValue || '';
        if (!newValue) {
          this.resetCropState();
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
  }

  private resetCropState() {
    this.image = null;
    this.base64Value = '';
    this.cropX = 50;
    this.cropY = 50;
    this.cropW = 150;
    this.cropH = 150;
    this.render();
  }

  private handleFile(file: File) {
    if (!file || !file.type.startsWith('image/')) {
      this.setAttribute('error', 'لطفاً یک فایل تصویر معتبر انتخاب کنید.');
      return;
    }

    this.removeAttribute('error');
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      this.loadImage(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  private loadImage(src: string) {
    this.image = new Image();
    this.image.onload = () => {
      if (this.uploadAreaEl) this.uploadAreaEl.classList.add('hidden');
      if (this.cropperContainerEl) this.cropperContainerEl.classList.remove('hidden');
      this.initCanvasAndDrawing();
    };
    this.image.src = src;
  }

  private initCanvasAndDrawing() {
    if (!this.canvasEl || !this.image) return;
    this.ctx = this.canvasEl.getContext('2d');

    // Scale canvas to feed nicely within the layout, e.g. 100% width, height up to 300px
    const maxWidth = this.cropperContainerEl?.clientWidth || 350;
    const maxHeight = 300;

    let w = this.image.width;
    let h = this.image.height;

    // Maintain aspect ratio scale down
    if (w > maxWidth) {
      h = (maxWidth / w) * h;
      w = maxWidth;
    }
    if (h > maxHeight) {
      w = (maxHeight / h) * w;
      h = maxHeight;
    }

    this.canvasEl.width = w;
    this.canvasEl.height = h;

    // Reset crop box bound rules within the scaled down size
    this.cropW = Math.min(150, w - 20);
    this.cropH = Math.min(150, h - 20);
    this.cropX = (w - this.cropW) / 2;
    this.cropY = (h - this.cropH) / 2;

    this.drawCanvas();
    this.setupInteractions();
  }

  private drawCanvas() {
    if (!this.canvasEl || !this.ctx || !this.image) return;
    const w = this.canvasEl.width;
    const h = this.canvasEl.height;

    // 1. Draw scaled image
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.drawImage(this.image, 0, 0, w, h);

    // 2. Draw dark semi-transparent overlay indicating out-of-crop areas
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    this.ctx.fillRect(0, 0, w, h);

    // 3. Clear crop box area (making it transparently fully bright)
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(this.cropX, this.cropY, this.cropW, this.cropH);
    this.ctx.clip();
    this.ctx.drawImage(this.image, 0, 0, w, h);
    this.ctx.restore();

    // 4. Draw Cropbox visual outline border
    this.ctx.strokeStyle = '#6366f1';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(this.cropX, this.cropY, this.cropW, this.cropH);

    // 5. Draw Resize corner handle (small bottom right blue anchor)
    this.ctx.fillStyle = '#6366f1';
    this.ctx.beginPath();
    this.ctx.arc(this.cropX + this.cropW, this.cropY + this.cropH, 6, 0, 2 * Math.PI);
    this.ctx.fill();
  }

  private setupInteractions() {
    if (!this.canvasEl) return;

    const getMousePos = (e: MouseEvent) => {
      const rect = this.canvasEl!.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      return { x, y };
    };

    const getTouchPos = (e: TouchEvent) => {
      const rect = this.canvasEl!.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      return { x, y };
    };

    const handleDown = (x: number, y: number) => {
      const handleX = this.cropX + this.cropW;
      const handleY = this.cropY + this.cropH;
      const handleDist = Math.sqrt((x - handleX) ** 2 + (y - handleY) ** 2);

      if (handleDist <= 12) {
        this.isResizing = true;
        this.dragStartX = x;
        this.dragStartY = y;
      } else if (
        x >= this.cropX &&
        x <= this.cropX + this.cropW &&
        y >= this.cropY &&
        y <= this.cropY + this.cropH
      ) {
        this.isDragging = true;
        this.dragStartX = x - this.cropX;
        this.dragStartY = y - this.cropY;
      }
    };

    const handleMove = (x: number, y: number) => {
      if (!this.canvasEl) return;

      if (this.isResizing) {
        const deltaX = x - this.dragStartX;
        const deltaY = y - this.dragStartY;
        
        let newW = this.cropW + deltaX;
        let newH = this.cropH + deltaY;

        // Apply aspect ratio constrain if requested
        const aspectAttr = this.getAttribute('aspect-ratio'); // e.g. '1:1'
        if (aspectAttr === '1:1') {
          const side = Math.max(newW, newH);
          newW = side;
          newH = side;
        }

        // Limit range
        if (newW > 40 && this.cropX + newW <= this.canvasEl.width) {
          this.cropW = newW;
          this.dragStartX = x;
        }
        if (newH > 40 && this.cropY + newH <= this.canvasEl.height) {
          this.cropH = newH;
          this.dragStartY = y;
        }

        this.drawCanvas();
      } else if (this.isDragging) {
        let newX = x - this.dragStartX;
        let newY = y - this.dragStartY;

        // Constrain bounding range
        if (newX < 0) newX = 0;
        if (newY < 0) newY = 0;
        if (newX + this.cropW > this.canvasEl.width) newX = this.canvasEl.width - this.cropW;
        if (newY + this.cropH > this.canvasEl.height) newY = this.canvasEl.height - this.cropH;

        this.cropX = newX;
        this.cropY = newY;
        this.drawCanvas();
      }
    };

    this.canvasEl.addEventListener('mousedown', (e) => {
      const { x, y } = getMousePos(e);
      handleDown(x, y);
    });

    this.canvasEl.addEventListener('mousemove', (e) => {
      const { x, y } = getMousePos(e);
      handleMove(x, y);
    });

    const stopDragging = () => {
      this.isDragging = false;
      this.isResizing = false;
    };

    this.canvasEl.addEventListener('mouseup', stopDragging);
    this.canvasEl.addEventListener('mouseleave', stopDragging);

    // Touch Support
    this.canvasEl.addEventListener('touchstart', (e) => {
      const { x, y } = getTouchPos(e);
      handleDown(x, y);
      e.preventDefault();
    }, { passive: false });

    this.canvasEl.addEventListener('touchmove', (e) => {
      const { x, y } = getTouchPos(e);
      handleMove(x, y);
      e.preventDefault();
    }, { passive: false });

    this.canvasEl.addEventListener('touchend', stopDragging);
  }

  public cropImage() {
    if (!this.canvasEl || !this.image) return;

    // Create virtual canvas at raw image resolution to cut cropped area properly
    const rawImage = this.image;
    const scaleX = rawImage.width / this.canvasEl.width;
    const scaleY = rawImage.height / this.canvasEl.height;

    const sourceX = this.cropX * scaleX;
    const sourceY = this.cropY * scaleY;
    const sourceW = this.cropW * scaleX;
    const sourceH = this.cropH * scaleY;

    const resultCanvas = document.createElement('canvas');
    resultCanvas.width = sourceW;
    resultCanvas.height = sourceH;
    const resultCtx = resultCanvas.getContext('2d');

    if (resultCtx) {
      resultCtx.drawImage(
        rawImage,
        sourceX, sourceY, sourceW, sourceH,
        0, 0, sourceW, sourceH
      );
      this.base64Value = resultCanvas.toDataURL('image/png');
      this.setAttribute('value', this.base64Value);

      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: this.base64Value }
      }));
    }
  }

  private render() {
    const label = this.getAttribute('label') || 'برش تصویر (Image Cropper)';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}

        <!-- Upload Drag & Drop Area -->
        <div class="zen-img-upload-area border-2 border-dashed border-[#27272A] bg-[#09090B] hover:border-indigo-500/50 hover:bg-[#121214]/50 rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all min-h-[180px]">
          <span class="material-icons text-slate-500 text-3xl">add_photo_alternate</span>
          <span class="text-xs text-slate-300 font-semibold">تصویر مورد نظر را رها کنید یا کلیک کنید</span>
          <span class="text-[10px] text-slate-500">پشتیبانی از فرمت‌های JPG, PNG و WebP</span>
          <input type="file" accept="image/*" class="zen-img-file-input hidden" ${disabled ? 'disabled' : ''} />
        </div>

        <!-- Cropper Canvas Container -->
        <div class="zen-img-cropper-container hidden border border-[#27272A] bg-[#0c0c0e] rounded-lg p-3 flex flex-col items-center gap-3 w-full relative">
          <canvas class="zen-img-canvas rounded border border-white/5 bg-[#050507] block max-w-full cursor-move"></canvas>
          
          <div class="flex items-center gap-2 w-full justify-between">
            <button type="button" class="zen-img-crop-btn px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs select-none cursor-pointer font-bold transition-all flex items-center gap-1.5 shadow-md">
              <span class="material-icons text-xs">crop</span>
              <span>برش و تایید</span>
            </button>
            <button type="button" class="zen-img-cancel-btn text-xs text-slate-500 hover:text-slate-300 transition-colors select-none cursor-pointer">
              انصراف و تغییر فایل
            </button>
          </div>
        </div>

        <div class="zen-img-crop-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.fileInputEl = this.querySelector('.zen-img-file-input');
    this.uploadAreaEl = this.querySelector('.zen-img-upload-area');
    this.cropperContainerEl = this.querySelector('.zen-img-cropper-container');
    this.canvasEl = this.querySelector('.zen-img-canvas');
    this.errorEl = this.querySelector('.zen-img-crop-error-msg');

    const triggerSelect = () => {
      if (!disabled) {
        this.fileInputEl?.click();
      }
    };

    this.uploadAreaEl?.addEventListener('click', triggerSelect);
    
    this.fileInputEl?.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        this.handleFile(target.files[0]);
      }
    });

    // Drag and Drop
    this.uploadAreaEl?.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!disabled) {
        this.uploadAreaEl?.classList.add('border-indigo-500', 'bg-indigo-600/5');
      }
    });

    this.uploadAreaEl?.addEventListener('dragleave', () => {
      this.uploadAreaEl?.classList.remove('border-indigo-500', 'bg-indigo-600/5');
    });

    this.uploadAreaEl?.addEventListener('drop', (e) => {
      e.preventDefault();
      this.uploadAreaEl?.classList.remove('border-indigo-500', 'bg-indigo-600/5');
      if (!disabled && e.dataTransfer?.files.length) {
        this.handleFile(e.dataTransfer.files[0]);
      }
    });

    const cropBtn = this.querySelector('.zen-img-crop-btn');
    cropBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.cropImage();
    });

    const cancelBtn = this.querySelector('.zen-img-cancel-btn');
    cancelBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.resetCropState();
    });

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.base64Value) {
      this.setAttribute('error', 'بارگذاری و برش تصویر الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.resetCropState();
  }

  private updateErrorState(errorMessage: string) {
    if (!this.errorEl) return;
    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
    }
  }
}
