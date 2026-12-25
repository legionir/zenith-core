export class ZenScreenshotProtect {
  /**
   * Tries to obscure content during print or window blur (a basic screenshot deterrent).
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-screenshot-protect]');
    
    // Setup global print styles once
    if (elements.length > 0 && !document.getElementById('zen-screenshot-protect-style')) {
      const style = document.createElement('style');
      style.id = 'zen-screenshot-protect-style';
      style.innerHTML = `
        @media print {
          .zen-screenshot-protected {
            visibility: hidden !important;
            color: transparent !important;
            background: black !important;
          }
          .zen-screenshot-protected::after {
            content: 'Protected Content';
            visibility: visible !important;
            display: block;
            color: white;
            background: black;
            padding: 20px;
          }
        }
      `;
      document.head.appendChild(style);
    }
    
    elements.forEach(el => {
      el.classList.add('zen-screenshot-protected');
      
      // Blur element trick to hide content when window loses focus (e.g., screenshot tool triggered)
      window.addEventListener('blur', () => {
        el.style.filter = 'blur(10px) brightness(0)';
      });
      
      window.addEventListener('focus', () => {
        el.style.filter = 'none';
      });
      
      // Keyboard shortcut prevention (Print Screen, Snip Tool)
      window.addEventListener('keyup', (e) => {
        if (e.key === 'PrintScreen') {
          navigator.clipboard.writeText(''); // Clear clipboard
        }
      });
    });
  }
}
