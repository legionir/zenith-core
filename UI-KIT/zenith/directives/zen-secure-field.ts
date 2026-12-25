export class ZenSecureField {
  /**
   * Adds security overlays to input fields to prevent copy/paste/autocomplete
   * and optionally hides content.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-secure-field]');
    
    elements.forEach(el => {
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        // Prevent autocomplete
        el.setAttribute('autocomplete', 'off');
        el.setAttribute('autocorrect', 'off');
        el.setAttribute('autocapitalize', 'off');
        el.setAttribute('spellcheck', 'false');
        
        // Prevent copying and pasting
        el.addEventListener('copy', e => e.preventDefault());
        el.addEventListener('cut', e => e.preventDefault());
        el.addEventListener('paste', e => e.preventDefault());
        
        // Optional tracking attribute
        el.setAttribute('data-zen-secured', 'true');
      }
    });
  }
}
