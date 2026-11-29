import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('../../src/lib/firebase', () => ({ db: {}, storage: {}, auth: {} }));
const { newReference, checkFile } = await import('../../src/lib/data');
const { RichText, safeUrl } = await import('../../src/lib/text');
const { clean } = await import('../../src/content/store');

describe('registration numbers', () => {
  it('match the format the database rules accept', () => {
    for (let i = 0; i < 200; i++) expect(newReference(2026)).toMatch(/^TMF26-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{5}$/);
  });
});

describe('admin-written text', () => {
  it('never renders HTML', () => {
    const html = renderToStaticMarkup(createElement(RichText, { text: '<script>alert(1)</script>\n\n- one\n- two' }));
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('<li>one</li>');
  });
  it('only allows safe links', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('https://tmfnce.co.za')).toBe('https://tmfnce.co.za');
  });
});

describe('content cleaning', () => {
  it('drops unknown fields and wrong types, keeps list numbering order', () => {
    const c = clean('rules', { intro: 5, evil: 'x', sections: [{ title: 'A', text: 'a', extra: 1 }, { title: 'B', text: 'b' }] });
    expect(c.evil).toBeUndefined();
    expect(typeof c.intro).toBe('string');
    expect(c.sections).toEqual([{ title: 'A', text: 'a' }, { title: 'B', text: 'b' }]);
  });
});

describe('file checks', () => {
  it('rejects wrong types and oversize files', () => {
    const f = (type: string, size: number) => ({ type, size, name: 'x' }) as File;
    expect(checkFile(f('application/pdf', 1000), 'pdf')).toBeNull();
    expect(checkFile(f('text/html', 1000), 'pdf')).not.toBeNull();
    expect(checkFile(f('application/pdf', 30 * 1024 * 1024), 'pdf')).not.toBeNull();
    expect(checkFile(f('image/png', 1000), 'pop')).toBeNull();
  });
});
