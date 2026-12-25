export class ZenTruncate {
  /**
   * Truncates a block of text to a specified number of lines using CSS.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-truncate]');
    
    elements.forEach(el => {
      const lines = el.getAttribute('zen-truncate') || '1';
      
      el.style.display = '-webkit-box';
      el.style.webkitLineClamp = lines;
      el.style.webkitBoxOrient = 'vertical';
      el.style.overflow = 'hidden';
      el.style.textOverflow = 'ellipsis';
    });
  }
}
