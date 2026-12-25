import { ZenBaseElement } from './base-element';
export class ZenCard extends ZenBaseElement {
  connectedCallback() {
    const hasHeader = !!this.querySelector('[slot="header"]');
    const hasContent = !!this.querySelector('[slot="content"]');
    const hasFooter = !!this.querySelector('[slot="footer"]');

    // Extracting slotted content
    const headerContent = hasHeader ? this.querySelector('[slot="header"]')!.innerHTML : '';
    const contentContent = hasContent ? this.querySelector('[slot="content"]')!.innerHTML : this.innerHTML;
    const footerContent = hasFooter ? this.querySelector('[slot="footer"]')!.innerHTML : '';

    let template = `<div class="bg-[#121214] rounded-xl border border-[#27272A] overflow-hidden flex flex-col w-full h-full">`;
    
    if (hasHeader) {
      template += `<div class="px-6 py-5 border-b border-[#27272A] flex items-center justify-between font-semibold text-slate-100">
        ${headerContent}
      </div>`;
    }
    
    if (hasContent || (!hasHeader && !hasFooter && contentContent.trim() !== '')) {
       template += `<div class="p-6 flex-grow text-slate-400">
         ${contentContent}
       </div>`;
    }

    if (hasFooter) {
       template += `<div class="px-6 py-5 border-t border-[#27272A] mt-auto flex">
         ${footerContent}
       </div>`;
    }

    template += `</div>`;
    this.innerHTML = template;
  }
}
