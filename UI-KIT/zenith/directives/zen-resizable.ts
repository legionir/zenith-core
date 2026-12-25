export class ZenResizable {
  /**
   * Adds a resize handle to elements to allow dimension adjustment.
   */
  static apply(root: HTMLElement): void {
    const resizables = root.querySelectorAll<HTMLElement>('[zen-resizable]');
    
    resizables.forEach(el => {
      // Ensure the element supports absolute positioning of the handle
      if (getComputedStyle(el).position === 'static') {
        el.style.position = 'relative';
      }
      
      const handle = document.createElement('div');
      handle.className = 'zen-resize-handle';
      handle.style.width = '12px';
      handle.style.height = '12px';
      handle.style.position = 'absolute';
      handle.style.right = '0';
      handle.style.bottom = '0';
      handle.style.cursor = 'se-resize';
      handle.style.zIndex = '10';
      // Adding a subtle visual cue
      handle.style.background = 'linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.2) 50%)';
      
      el.appendChild(handle);
      
      let isResizing = false;
      let startX: number;
      let startY: number;
      let startWidth: number;
      let startHeight: number;
      
      const onMouseMove = (e: MouseEvent) => {
        if (!isResizing) return;
        el.style.width = `${startWidth + e.clientX - startX}px`;
        el.style.height = `${startHeight + e.clientY - startY}px`;
      };
      
      const onMouseUp = () => {
        isResizing = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.body.style.cursor = 'default';
      };
      
      handle.addEventListener('mousedown', (e) => {
        isResizing = true;
        e.preventDefault();
        startX = e.clientX;
        startY = e.clientY;
        const computed = document.defaultView?.getComputedStyle(el);
        startWidth = parseInt(computed?.width || '0', 10);
        startHeight = parseInt(computed?.height || '0', 10);
        
        document.body.style.cursor = 'se-resize';
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      });
    });
  }
}
