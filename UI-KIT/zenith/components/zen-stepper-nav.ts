import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenStep extends ZenBaseElement {
  connectedCallback() {
    this.classList.add('flex', 'items-center', 'relative', 'flex-1', 'last:flex-initial');
  }
}

export class ZenStepperNav extends ZenBaseElement {
  private isRendered = false;

  connectedCallback() {
    if (this.isRendered) return;

    this.classList.add('w-full', 'block');
    this.setAttribute('dir', 'rtl');

    this.render();
    this.isRendered = true;
  }

  static get observedAttributes() {
    return ['current'];
  }

  attributeChangedCallback(name: string) {
    if (name === 'current' && this.isRendered) {
      this.render();
    }
  }

  render() {
    const currentStep = parseInt(this.getAttribute('current') || '1', 10);
    const steps = Array.from(this.querySelectorAll('zen-step'));
    const isVertical = this.hasAttribute('vertical');

    this.innerHTML = '';

    const container = document.createElement('div');
    if (isVertical) {
      container.className = 'flex flex-col gap-6';
    } else {
      container.className = 'flex items-center justify-between w-full relative gap-4';
    }

    steps.forEach((step, index) => {
      const stepNum = index + 1;
      const label = step.getAttribute('label') || '';
      const description = step.getAttribute('description') || '';
      
      const isCompleted = stepNum < currentStep;
      const isActive = stepNum === currentStep;

      // Circle style mapping
      let circleBg = 'bg-[#18181B] border-[#27272A] text-slate-500';
      if (isCompleted) {
        circleBg = 'bg-emerald-500/10 border-emerald-500 text-emerald-400';
      } else if (isActive) {
        circleBg = 'bg-indigo-600/20 border-indigo-500 text-indigo-400 font-bold';
      }

      // Progress line
      const hasLine = index < steps.length - 1;
      let lineHtml = '';
      if (hasLine) {
        if (isVertical) {
          const lineBg = isCompleted ? 'bg-emerald-500/65' : 'bg-[#27272A]';
          lineHtml = `<div class="absolute right-5 top-10 bottom-[-24px] w-0.5 ${lineBg}"></div>`;
        } else {
          const lineBg = isCompleted ? 'bg-emerald-500/65' : 'bg-[#27272A]';
          lineHtml = `<div class="flex-grow h-0.5 mx-4 ${lineBg}"></div>`;
        }
      }

      const stepItem = document.createElement('div');
      if (isVertical) {
        stepItem.className = 'flex gap-4 items-start relative select-none';
      } else {
        stepItem.className = 'flex items-center flex-1 last:flex-none select-none';
      }

      const contentHtml = `
        <div class="flex items-start gap-3 relative z-10">
          <div class="w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 shrink-0 ${circleBg}">
            ${isCompleted ? '<span class="material-icons text-[18px]">check</span>' : `<span>${stepNum}</span>`}
          </div>
          <div>
            <h4 class="text-xs font-semibold ${isActive ? 'text-indigo-400' : isCompleted ? 'text-slate-200' : 'text-slate-500'} transition-colors">${escapeHtml(label)}</h4>
            ${description ? `<p class="text-[10px] text-slate-500 mt-0.5 leading-tight">${escapeHtml(description)}</p>` : ''}
          </div>
        </div>
      `;

      if (isVertical) {
        stepItem.innerHTML = `
          ${lineHtml}
          ${contentHtml}
        `;
      } else {
        stepItem.innerHTML = `
          ${contentHtml}
          ${lineHtml}
        `;
      }

      container.appendChild(stepItem);
    });

    this.appendChild(container);
  }
}
