export class ZenRules {
  /**
   * Applies declarative validation rules to input fields via the zen-rules attribute.
   * Returns a dispose function to remove listeners cleanly.
   */
  static apply(root: HTMLElement | null | undefined): () => void {
    if (typeof document === 'undefined' || !root) return () => undefined;

    const cleanups: (() => void)[] = [];
    const elements = root.querySelectorAll('[zen-rules]');

    elements.forEach((el) => {
      const rulesStr = el.getAttribute('zen-rules');
      if (!rulesStr || !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;

      const rules = rulesStr.split('|').map((r) => r.trim());

      const validate = () => {
        let isValid = true;
        const val = el.value;

        for (const rule of rules) {
          if (rule === 'required' && !val.trim()) isValid = false;
          if (rule === 'email' && val && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val)) isValid = false;
          if (rule.startsWith('min:')) {
            const min = parseInt(rule.split(':')[1] || '0', 10);
            if (val.length < min) isValid = false;
          }
          if (rule.startsWith('max:')) {
            const max = parseInt(rule.split(':')[1] || '0', 10);
            if (val.length > max) isValid = false;
          }
          if (rule.startsWith('pattern:')) {
            const pattern = rule.slice('pattern:'.length);
            try {
              if (val && !new RegExp(pattern).test(val)) isValid = false;
            } catch {
              isValid = false;
            }
          }
        }

        if (!isValid) {
          el.setAttribute('aria-invalid', 'true');
          el.classList.add('zen-invalid');
        } else {
          el.removeAttribute('aria-invalid');
          el.classList.remove('zen-invalid');
        }
      };

      el.addEventListener('input', validate);
      el.addEventListener('blur', validate);
      cleanups.push(() => {
        el.removeEventListener('input', validate);
        el.removeEventListener('blur', validate);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }
}
