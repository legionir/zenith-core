export interface A11yIssue {
  severity: 'critical' | 'moderate' | 'minor';
  rule: string;
  message: string;
  element?: HTMLElement;
  target?: string;
}

export class ZenA11yChecker {
  private static reports: A11yIssue[] = [];

  static async check(element: HTMLElement = document.body): Promise<A11yIssue[]> {
    const issues: A11yIssue[] = [];

    // 1. Image alt checks
    const images = element.querySelectorAll('img');
    images.forEach((img) => {
      if (!img.hasAttribute('alt')) {
        issues.push({
          severity: 'critical',
          rule: 'image-alt-missing',
          message: 'تصویر فاقد صفت جایگزین alt است که برای موتورهای جستجو و صفحه‌خوان‌ها ضروری است.',
          element: img as HTMLElement,
          target: this.getElementPath(img)
        });
      }
    });

    // 2. Button aria-label or content checks
    const buttons = element.querySelectorAll('button');
    buttons.forEach((btn) => {
      const text = btn.textContent?.trim();
      const hasAriaLabel = btn.hasAttribute('aria-label') || btn.hasAttribute('aria-labelledby');
      const hasIconOnly = btn.querySelector('mat-icon') && !text;
      
      if (!text && !hasAriaLabel) {
        issues.push({
          severity: 'critical',
          rule: 'button-label-missing',
          message: 'دکمه فاقد متن خوانا یا صفت aria-label است. صفحه‌خوان‌ها نمی‌توانند هدف دکمه را متوجه شوند.',
          element: btn as HTMLElement,
          target: this.getElementPath(btn)
        });
      } else if (hasIconOnly && !hasAriaLabel) {
        issues.push({
          severity: 'moderate',
          rule: 'icon-button-aria-missing',
          message: 'دکمه آیکونی فاقد aria-label است که خوانش آن را ناممکن می‌سازد.',
          element: btn as HTMLElement,
          target: this.getElementPath(btn)
        });
      }
    });

    // 3. Inputs missing label
    const inputs = element.querySelectorAll('input, select, textarea');
    inputs.forEach((input) => {
      if (input.getAttribute('type') === 'hidden') return;

      const id = input.getAttribute('id');
      let hasLabel = false;

      if (input.closest('label')) {
        hasLabel = true;
      }

      if (id && element.querySelector(`label[for="${id}"]`)) {
        hasLabel = true;
      }

      if (input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby')) {
        hasLabel = true;
      }

      if (!hasLabel) {
        issues.push({
          severity: 'critical',
          rule: 'input-label-missing',
          message: `عنصر ورودی <${input.tagName.toLowerCase()}> فاقد لیبل ارتباطی یا صفت aria-label مربوطه برای راهنمایی ابزار کمکی است.`,
          element: input as HTMLElement,
          target: this.getElementPath(input)
        });
      }
    });

    // 4. Duplicate ID check
    const ids = new Set<string>();
    const allWithId = element.querySelectorAll('[id]');
    allWithId.forEach((el) => {
      const id = el.getAttribute('id');
      if (id) {
        if (ids.has(id)) {
          issues.push({
            severity: 'moderate',
            rule: 'duplicate-id',
            message: `شناسه تکراری id="${id}" در یک سند نباید بیش از یک بار تکرار شود چرا که آدرس‌دهی را مخدوش می‌کند.`,
            element: el as HTMLElement,
            target: this.getElementPath(el)
          });
        } else {
          ids.add(id);
        }
      }
    });

    // 5. Iframe title checks
    const iframes = element.querySelectorAll('iframe');
    iframes.forEach((iframe) => {
      if (!iframe.hasAttribute('title')) {
        issues.push({
          severity: 'moderate',
          rule: 'iframe-title-missing',
          message: 'عنصر iframe فاقد صفت راهنمای title جهت شناسایی محتوا توسط نابینایان است.',
          element: iframe as HTMLElement,
          target: this.getElementPath(iframe)
        });
      }
    });

    // 6. Heading order
    const headings = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    let lastLevel = 0;
    headings.forEach((heading) => {
      const level = parseInt(heading.tagName.substring(1), 10);
      if (lastLevel > 0 && level - lastLevel > 1) {
        issues.push({
          severity: 'minor',
          rule: 'heading-order-skipped',
          message: `ترتیب تیترها رعایت نشده است: پرش سطح از H${lastLevel} به H${level}`,
          element: heading as HTMLElement,
          target: this.getElementPath(heading)
        });
      }
      lastLevel = level;
    });

    this.reports = issues;
    return issues;
  }

  static async report(config: { format: 'html'; output: string }): Promise<void> {
    const reportHtml = `
      <!DOCTYPE html>
      <html lang="fa" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>گزارش دسترسی‌پذیری Zenith a11y</title>
        <style>
          body { font-family: Tahoma, sans-serif; background-color: #0f172a; color: #f1f5f9; padding: 24px; direction: rtl; }
          .header { border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 24px; }
          .card { background-color: #1e293b; padding: 16px; border-radius: 8px; margin-bottom: 12px; border-right: 4px solid #ef4444; }
          .card.critical { border-right-color: #ef4444; }
          .card.moderate { border-right-color: #f59e0b; }
          .card.minor { border-right-color: #3b82f6; }
          .badge { font-size: 11px; padding: 2px 8px; border-radius: 4px; font-weight: bold; }
          .badge.critical { background-color: rgba(239, 68, 68, 0.1); color: #f87171; }
          .badge.moderate { background-color: rgba(245, 158, 11, 0.1); color: #fbbf24; }
          .badge.minor { background-color: rgba(59, 130, 246, 0.1); color: #60a5fa; }
          .selector { font-family: monospace; background-color: #0f172a; padding: 4px 8px; border-radius: 4px; display: inline-block; font-size: 12px; margin-top: 8px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>گزارش ممیزی دسترسی‌پذیری ZenithA11y</h1>
          <p>تعداد خطاهای کشف شده: ${this.reports.length} مورد</p>
        </div>
        <div>
          ${this.reports.map((r) => `
            <div class="card ${r.severity}">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong>قانون: ${r.rule}</strong>
                <span class="badge ${r.severity}">${r.severity === 'critical' ? 'بحرانی' : r.severity === 'moderate' ? 'متوسط' : 'جزئی'}</span>
              </div>
              <p style="margin: 8px 0; font-size: 14px;">${r.message}</p>
              ${r.target ? `<div class="selector">مسیر عنصر: ${r.target}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </body>
      </html>
    `;
    console.log(`[Zenith A11y] Generated HTML report (${config.output}) with ${this.reports.length} issues.`);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('zen_a11y_latest_report', reportHtml);
    }
  }

  private static getElementPath(el: Element): string {
    const path: string[] = [];
    let current: Element | null = el;
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let name = current.nodeName.toLowerCase();
      if (current.id) {
        name += '#' + current.id;
        path.unshift(name);
        break;
      } else {
        const sib = current.previousElementSibling;
        let nth = 1;
        let s = sib;
        while (s) {
          if (s.nodeName === current.nodeName) nth++;
          s = s.previousElementSibling;
        }
        name += `:nth-of-type(${nth})`;
      }
      path.unshift(name);
      current = current.parentElement;
    }
    return path.join(' > ');
  }
}
