export class ZenDrag {
  /**
   * Enables dragging on elements using the HTML5 Drag and Drop API.
   * Works in tandem with ZenDrop.
   */
  static apply(root: HTMLElement): void {
    const draggables = root.querySelectorAll<HTMLElement>('[zen-drag]');
    
    draggables.forEach(el => {
      el.setAttribute('draggable', 'true');
      const dataKey = el.getAttribute('zen-drag');
      
      el.addEventListener('dragstart', (e) => {
        if (e.dataTransfer && dataKey) {
            e.dataTransfer.setData('text/plain', dataKey);
            el.classList.add('zen-dragging');
            // Optional: apply style updates visually while dragging
            el.style.opacity = '0.5';
        }
      });
      
      el.addEventListener('dragend', () => {
        el.classList.remove('zen-dragging');
        el.style.opacity = '1';
      });
    });
  }
}
