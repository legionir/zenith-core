import { ZenBaseElement } from './base-element';
export class ZenDiffViewer extends ZenBaseElement {
  private _oldValue = '';
  private _newValue = '';
  private _isInitialized = false;

  static get observedAttributes() {
    return ['mode', 'language', 'old-title', 'new-title'];
  }

  get oldValue(): string {
    return this._oldValue;
  }

  set oldValue(val: string) {
    this._oldValue = typeof val === 'string' ? val : '';
    this.render();
  }

  get newValue(): string {
    return this._newValue;
  }

  set newValue(val: string) {
    this._newValue = typeof val === 'string' ? val : '';
    this.render();
  }

  connectedCallback() {
    this._isInitialized = true;
    this.render();
  }

  attributeChangedCallback() {
    if (this._isInitialized) {
      this.render();
    }
  }

  private computeDiff() {
    const oldLines = this._oldValue.split(/\r?\n/);
    const newLines = this._newValue.split(/\r?\n/);
    const m = oldLines.length;
    const n = newLines.length;

    // LCS (Longest Common Subsequence) DP table
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (oldLines[i - 1] === newLines[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    // Backtrack to find differences
    const diffResult: { type: 'equal' | 'delete' | 'insert'; oldLine?: string; newLine?: string; oldNo?: number; newNo?: number }[] = [];
    let i = m;
    let j = n;

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
        diffResult.unshift({
          type: 'equal',
          oldLine: oldLines[i - 1],
          newLine: newLines[j - 1],
          oldNo: i,
          newNo: j
        });
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        diffResult.unshift({
          type: 'insert',
          newLine: newLines[j - 1],
          newNo: j
        });
        j--;
      } else {
        diffResult.unshift({
          type: 'delete',
          oldLine: oldLines[i - 1],
          oldNo: i
        });
        i--;
      }
    }

    return diffResult;
  }

  private render() {
    this.style.display = 'block';

    const mode = this.getAttribute('mode') || 'split';
    const oldTitle = this.getAttribute('old-title') || 'نسخه قبل';
    const newTitle = this.getAttribute('new-title') || 'نسخه جدید';

    const diffs = this.computeDiff();

    let innerContent = '';

    if (mode === 'split') {
      interface DiffLine {
        type: 'equal' | 'delete' | 'insert';
        num?: number;
        content: string;
      }
      
      const pairs: { left: DiffLine | null; right: DiffLine | null }[] = [];
      let idx = 0;

      while (idx < diffs.length) {
        if (diffs[idx].type === 'equal') {
          pairs.push({
            left: { type: 'equal', num: diffs[idx].oldNo, content: diffs[idx].oldLine! },
            right: { type: 'equal', num: diffs[idx].newNo, content: diffs[idx].newLine! }
          });
          idx++;
        } else {
          const deletes: typeof diffs = [];
          const inserts: typeof diffs = [];
          while (idx < diffs.length && diffs[idx].type !== 'equal') {
            if (diffs[idx].type === 'delete') {
              deletes.push(diffs[idx]);
            } else {
              inserts.push(diffs[idx]);
            }
            idx++;
          }
          const maxLen = Math.max(deletes.length, inserts.length);
          for (let k = 0; k < maxLen; k++) {
            const delItem = deletes[k] || null;
            const insItem = inserts[k] || null;
            pairs.push({
              left: delItem ? { type: 'delete', num: delItem.oldNo, content: delItem.oldLine! } : null,
              right: insItem ? { type: 'insert', num: insItem.newNo, content: insItem.newLine! } : null
            });
          }
        }
      }

      innerContent = `
        <div class="grid grid-cols-2 bg-[#121214] border-b border-[#27272A] text-xs font-sans text-slate-300 font-semibold" dir="rtl">
          <div class="px-4 py-2 border-l border-[#27272A] flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>${oldTitle}</span>
          </div>
          <div class="px-4 py-2 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>${newTitle}</span>
          </div>
        </div>
        
        <div class="divide-y divide-[#27272A]/30 overflow-x-auto">
          <table class="w-full border-collapse font-mono text-xs text-left" dir="ltr" style="font-family: inherit;">
            <tbody>
              ${pairs.map(pair => {
                const l = pair.left;
                const r = pair.right;

                let leftBg = 'bg-transparent';
                let leftSign = ' ';
                let leftTextClass = 'text-slate-400';
                if (l) {
                  if (l.type === 'delete') {
                    leftBg = 'bg-rose-950/30';
                    leftSign = '-';
                    leftTextClass = 'text-rose-300 bg-rose-950/60 px-1 rounded-sm';
                  } else if (l.type === 'equal') {
                    leftTextClass = 'text-slate-350';
                  }
                }

                let rightBg = 'bg-transparent';
                let rightSign = ' ';
                let rightTextClass = 'text-slate-400';
                if (r) {
                  if (r.type === 'insert') {
                    rightBg = 'bg-emerald-950/30';
                    rightSign = '+';
                    rightTextClass = 'text-emerald-300 bg-emerald-950/60 px-1 rounded-sm';
                  } else if (r.type === 'equal') {
                    rightTextClass = 'text-slate-350';
                  }
                }

                const leftRow = l 
                  ? `<td class="w-10 select-none text-right pr-2 py-0.5 text-[#4b5563] border-r border-[#27272A]/50 bg-[#18181b]/40">${l.num || ''}</td>
                     <td class="w-6 select-none text-center py-0.5 text-rose-500 font-bold bg-[#18181b]/10">${leftSign}</td>
                     <td class="px-3 py-0.5 whitespace-pre break-all ${leftTextClass}">${this.escapeHtml(l.content)}</td>`
                  : `<td class="w-10 select-none bg-[#18181b]/20 border-r border-[#27272A]/50"></td>
                     <td class="w-6 select-none bg-[#18181b]/20"></td>
                     <td class="bg-[#18181b]/10"></td>`;

                const rightRow = r
                  ? `<td class="w-10 select-none text-right pr-2 py-0.5 text-[#4b5563] border-r border-[#27272A]/50 bg-[#18181b]/40">${r.num || ''}</td>
                     <td class="w-6 select-none text-center py-0.5 text-emerald-500 font-bold bg-[#18181b]/10">${rightSign}</td>
                     <td class="px-3 py-0.5 whitespace-pre break-all ${rightTextClass}">${this.escapeHtml(r.content)}</td>`
                  : `<td class="w-10 select-none bg-[#18181b]/20 border-r border-[#27272A]/50"></td>
                     <td class="w-6 select-none bg-[#18181b]/20"></td>
                     <td class="bg-[#18181b]/10"></td>`;

                return `
                  <tr class="align-top">
                    <!-- Left Column (Old) -->
                    <td class="w-1/2 p-0 ${leftBg}">
                      <table class="w-full table-fixed">
                        <tr class="align-top">
                          ${leftRow}
                        </tr>
                      </table>
                    </td>
                    <!-- Divider border -->
                    <td class="w-[1px] bg-[#27272A]"></td>
                    <!-- Right Column (New) -->
                    <td class="w-1/2 p-0 ${rightBg}">
                      <table class="w-full table-fixed">
                        <tr class="align-top">
                          ${rightRow}
                        </tr>
                      </table>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      // Unified Mode
      innerContent = `
        <div class="bg-[#121214] border-b border-[#27272A] px-4 py-2 text-xs font-sans text-slate-350 flex items-center justify-between" dir="rtl">
          <span>نمای یکپارچه (Unified Diff)</span>
          <div class="flex items-center gap-4 text-[10px]">
            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-rose-950/50 border border-rose-800"></span>حذف شده</span>
            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-emerald-950/50 border border-emerald-800"></span>افزوده شده</span>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse font-mono text-xs text-left" dir="ltr" style="font-family: inherit;">
            <tbody>
              ${diffs.map(line => {
                let bg = 'bg-transparent';
                let sign = ' ';
                let textClass = 'text-slate-350';
                let oldNoLabel = '';
                let newNoLabel = '';

                if (line.type === 'delete') {
                  bg = 'bg-rose-950/30';
                  sign = '-';
                  textClass = 'text-rose-300 font-semibold bg-rose-950/60 px-1 rounded-sm';
                  oldNoLabel = line.oldNo?.toString() || '';
                } else if (line.type === 'insert') {
                  bg = 'bg-emerald-950/30';
                  sign = '+';
                  textClass = 'text-emerald-300 font-semibold bg-emerald-950/60 px-1 rounded-sm';
                  newNoLabel = line.newNo?.toString() || '';
                } else {
                  oldNoLabel = line.oldNo?.toString() || '';
                  newNoLabel = line.newNo?.toString() || '';
                }

                return `
                  <tr class="align-top ${bg} hover:bg-[#18181B]/40 transition-colors">
                    <td class="w-10 select-none text-right pr-2 py-0.5 text-[#4b5563] border-r border-[#27272A]/40 bg-[#18181b]/30">${oldNoLabel}</td>
                    <td class="w-10 select-none text-right pr-2 py-0.5 text-[#4b5563] border-r border-[#27272A]/40 bg-[#18181b]/30">${newNoLabel}</td>
                    <td class="w-6 select-none text-center py-0.5 font-bold ${line.type === 'delete' ? 'text-rose-500' : line.type === 'insert' ? 'text-emerald-500' : 'text-slate-600'}">${sign}</td>
                    <td class="px-4 py-0.5 whitespace-pre break-all ${textClass}">${this.escapeHtml(line.oldLine || line.newLine || '')}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    this.innerHTML = `
      <div class="bg-[#09090B] border border-[#27272A] rounded-xl overflow-hidden shadow-xl" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;">
        ${innerContent}
      </div>
    `;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
