import { describe, expect, it } from 'vitest';
import { schemaToHtml } from '../src/index';

describe('schemaToHtml submit button accessible name (DEC-060)', () => {
  it('matches the visible localized submitLabel without an English prefix', () => {
    const html = schemaToHtml({ fields: { name: { label: 'نام' } }, submitLabel: 'ثبت' });
    expect(html).toContain('aria-label="ثبت">ثبت</button>');
    expect(html).not.toContain('Submit form');
  });

  it('defaults to Submit and escapes markup in submitLabel for both the attribute and text', () => {
    expect(schemaToHtml({ fields: {} })).toContain('aria-label="Submit">Submit</button>');
    const escaped = schemaToHtml({ fields: {}, submitLabel: 'A & "B" <x>' });
    expect(escaped).toContain(
      'aria-label="A &amp; &quot;B&quot; &lt;x&gt;">A &amp; &quot;B&quot; &lt;x&gt;</button>',
    );
  });
});
