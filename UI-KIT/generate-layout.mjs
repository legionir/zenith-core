import fs from 'fs/promises';
import path from 'path';

async function createLayout() {
  const layoutDir = './src/zenith/layout';
  await fs.mkdir(layoutDir, { recursive: true });

  const customElements = {
    'zen-app': `export class ZenAppElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.minHeight = '100vh';
    this.style.width = '100%';
    const theme = this.getAttribute('theme') || 'light';
    this.setAttribute('data-theme', theme);
  }
}
if (!customElements.get('zen-app')) customElements.define('zen-app', ZenAppElement);
`,
    'zen-page': `export class ZenPageElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.width = '100%';
    this.style.height = '100%';
    this.style.position = 'relative';
    const padding = this.getAttribute('padding');
    if (padding) this.style.padding = padding;
  }
}
if (!customElements.get('zen-page')) customElements.define('zen-page', ZenPageElement);
`,
    'zen-grid': `export class ZenGridElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.width = '100%';
    if (this.hasAttribute('container')) {
      this.style.maxWidth = '1200px';
      this.style.margin = '0 auto';
    }
  }
}
export class ZenRowElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'flex';
    this.style.flexWrap = 'wrap';
    const gap = this.getAttribute('gap');
    if (gap) this.style.gap = gap;
  }
}
export class ZenColElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    const span = this.getAttribute('span');
    if (span) {
      const percentage = (parseInt(span, 10) / 12) * 100;
      this.style.flex = "0 0 " + percentage + "%";
      this.style.maxWidth = percentage + "%";
    } else {
      this.style.flex = '1';
    }
  }
}
if (!customElements.get('zen-grid')) customElements.define('zen-grid', ZenGridElement);
if (!customElements.get('zen-row')) customElements.define('zen-row', ZenRowElement);
if (!customElements.get('zen-col')) customElements.define('zen-col', ZenColElement);
`,
    'zen-stack': `export class ZenStackElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'flex';
    this.style.flexDirection = this.getAttribute('direction') || 'column';
    this.style.gap = this.getAttribute('gap') || '1rem';
    this.style.alignItems = this.getAttribute('align') || 'stretch';
    this.style.justifyContent = this.getAttribute('justify') || 'flex-start';
  }
}
if (!customElements.get('zen-stack')) customElements.define('zen-stack', ZenStackElement);
`,
    'zen-masonry': `export class ZenMasonryElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.columnCount = this.getAttribute('columns') || '3';
    this.style.columnGap = this.getAttribute('gap') || '1rem';
    
    // Ensure direct children break inside avoid
    const observer = new MutationObserver(() => this.updateChildren());
    observer.observe(this, { childList: true });
    this.updateChildren();
  }
  
  updateChildren() {
    Array.from(this.children).forEach(child => {
      child.style.breakInside = 'avoid';
      child.style.marginBottom = this.getAttribute('gap') || '1rem';
    });
  }
}
if (!customElements.get('zen-masonry')) customElements.define('zen-masonry', ZenMasonryElement);
`,
    'zen-divider': `export class ZenDividerElement extends HTMLElement {
  connectedCallback() {
    const vertical = this.hasAttribute('vertical');
    this.style.display = 'block';
    this.style.backgroundColor = 'var(--zen-border-color, #27272A)';
    const spacing = this.getAttribute('spacing') || '1rem';
    
    if (vertical) {
      this.style.width = '1px';
      this.style.height = '100%';
      this.style.margin = "0 " + spacing;
    } else {
      this.style.height = '1px';
      this.style.width = '100%';
      this.style.margin = spacing + " 0";
    }
  }
}
if (!customElements.get('zen-divider')) customElements.define('zen-divider', ZenDividerElement);
`,
    'zen-spacer': `export class ZenSpacerElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.flexGrow = '1';
  }
}
if (!customElements.get('zen-spacer')) customElements.define('zen-spacer', ZenSpacerElement);
`,
    'zen-scroll-area': `export class ZenScrollAreaElement extends HTMLElement {
  connectedCallback() {
    this.style.display = 'block';
    this.style.overflow = 'auto';
    this.style.height = this.getAttribute('height') || '100%';
    this.style.width = this.getAttribute('width') || '100%';
    
    if (this.hasAttribute('hide-scrollbar')) {
      this.style.scrollbarWidth = 'none';
      if (!document.getElementById('zen-scroll-area-style')) {
        const style = document.createElement('style');
        style.id = 'zen-scroll-area-style';
        style.textContent = "zen-scroll-area[hide-scrollbar]::-webkit-scrollbar { display: none; }";
        document.head.appendChild(style);
      }
    }
  }
}
if (!customElements.get('zen-scroll-area')) customElements.define('zen-scroll-area', ZenScrollAreaElement);
`
  };

  for (const [key, code] of Object.entries(customElements)) {
    await fs.writeFile(path.join(layoutDir, key + '.ts'), code, 'utf8');
  }

  // Create Docs
  const docDir = './src/app/components/layout';
  await fs.mkdir(docDir, { recursive: true });
  
  const docs = {
    'zen-app': { title: 'zen-app', desc: 'کانتینر اصلی برنامه و مدیریت تم و جهت صفحه',
      code: `<zen-app theme="dark" rtl="true">\n  <router-outlet></router-outlet>\n</zen-app>\n\n<script>\nimport 'zenith/layout/zen-app';\n</script>`
    },
    'zen-page': { title: 'zen-page', desc: 'ساختار پایه صفحات مستقل، معمولا برای روت‌های برنامه استفاده میشود.',
      code: `<zen-page padding="2rem">\n  <h1>صفحه اصلی</h1>\n</zen-page>\n\n<script>\nimport 'zenith/layout/zen-page';\n</script>`
    },
    'zen-grid': { title: 'zen-grid / zen-row / zen-col', desc: 'سیستم گرید ۱۲ ستونه برای چیدمان پاسخگو بر پایه فلکس.',
      code: `<zen-grid container="true">\n  <zen-row gap="1rem">\n    <zen-col span="8">محتوای پهن‌تر</zen-col>\n    <zen-col span="4">سایدبار</zen-col>\n  </zen-row>\n</zen-grid>\n\n<script>\nimport 'zenith/layout/zen-grid';\n</script>`
    },
    'zen-stack': { title: 'zen-stack', desc: 'چیدمان عناصر روی هم (عمودی یا افقی) با کنترل فاصله.',
      code: `<zen-stack direction="column" gap="2rem" align="center">\n  <div>آیتم ۱</div>\n  <div>آیتم ۲</div>\n</zen-stack>\n\n<script>\nimport 'zenith/layout/zen-stack';\n</script>`
    },
    'zen-masonry': { title: 'zen-masonry', desc: 'طرح شبکه‌ای مِیسونری (آجری) برای دسته‌بندی آیتم‌های با ارتفاع متفاوت.',
      code: `<zen-masonry columns="3" gap="1.5rem">\n  <div style="height: 100px">تصویر</div>\n  <div style="height: 250px">متن طولانی</div>\n  <div style="height: 150px">کارت محصول</div>\n</zen-masonry>\n\n<script>\nimport 'zenith/layout/zen-masonry';\n</script>`
    },
    'zen-divider': { title: 'zen-divider', desc: 'خط جداکننده (عمودی و افقی) برای تفکیک بخش‌های مختلف.',
      code: `<div>پاراگراف بالا</div>\n<zen-divider spacing="2rem"></zen-divider>\n<div>پاراگراف پایین</div>\n\n<script>\nimport 'zenith/layout/zen-divider';\n</script>`
    },
    'zen-spacer': { title: 'zen-spacer', desc: 'فضای خالی انعطاف‌پذیر (Flex Grow) برای هل دادن المان‌ها به طرفین.',
      code: `<div style="display: flex">\n  <span>لوگو</span>\n  <zen-spacer></zen-spacer>\n  <span>منو ورود</span>\n</div>\n\n<script>\nimport 'zenith/layout/zen-spacer';\n</script>`
    },
    'zen-scroll-area': { title: 'zen-scroll-area', desc: 'منطقه اسکرول سفارشی با قابلیت مخفی کردن اسکرول‌بار.',
      code: `<zen-scroll-area height="300px" hide-scrollbar>\n  <!-- محتوای طولانی -->\n</zen-scroll-area>\n\n<script>\nimport 'zenith/layout/zen-scroll-area';\n</script>`
    }
  };

  for (const [key, data] of Object.entries(docs)) {
    const className = key.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('') + 'Doc';
    const content = `import { Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: '${key}-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  template: \`
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">${data.title}</h1>
        <p class="text-slate-400">${data.desc}</p>
      </div>
      
      <div class="prose prose-invert prose-slate max-w-none">
        <zen-code-block language="html">
${data.code}
        </zen-code-block>
      </div>
    </div>
  \`
})
export class ${className} {}
`;
    await fs.writeFile(path.join(docDir, key + '.ts'), content, 'utf8');
  }
}

createLayout().catch(console.error);
