export class ZenZoom {
  /**
   * Adds a subtle scale on hover without additional CSS.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-zoom]');
    
    elements.forEach(el => {
      const scale = el.getAttribute('zen-zoom') || '1.1';
      
      el.style.transition = 'transform 0.3s ease';
      
      el.addEventListener('mouseenter', () => {
        el.style.transform = `scale(${scale})`;
      });
      
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
      });
    });
  }
}
