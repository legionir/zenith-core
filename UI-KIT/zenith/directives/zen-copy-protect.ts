export class ZenCopyProtect {
  /**
   * Prevents text selection, copying, and right-clicking on the element.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-copy-protect]');
    
    elements.forEach(el => {
      // CSS protections
      el.style.userSelect = 'none';
      el.style.webkitUserSelect = 'none';
      
      // Event protections
      el.addEventListener('copy', (e) => {
        e.preventDefault();
      });
      
      el.addEventListener('cut', (e) => {
        e.preventDefault();
      });
      
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });
      
      el.addEventListener('selectstart', (e) => {
        e.preventDefault();
      });
    });
  }
}
