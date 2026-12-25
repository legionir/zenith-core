export class ZenWatermark {
  /**
   * Overlays non-interactable watermark text onto an element.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-watermark]');
    
    elements.forEach(el => {
      const text = el.getAttribute('zen-watermark') || 'CONFIDENTIAL';
      const color = el.getAttribute('data-zen-color') || 'rgba(0,0,0,0.1)';
      
      if (getComputedStyle(el).position === 'static') {
        el.style.position = 'relative';
      }
      
      const watermark = document.createElement('div');
      watermark.textContent = text;
      watermark.style.position = 'absolute';
      watermark.style.top = '50%';
      watermark.style.left = '50%';
      watermark.style.transform = 'translate(-50%, -50%) rotate(-45deg)';
      watermark.style.fontSize = '4rem';
      watermark.style.fontWeight = 'bold';
      watermark.style.color = color;
      watermark.style.pointerEvents = 'none';
      watermark.style.userSelect = 'none';
      watermark.style.zIndex = '9999';
      watermark.style.whiteSpace = 'nowrap';
      
      el.appendChild(watermark);
    });
  }
}
