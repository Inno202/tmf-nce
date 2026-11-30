import { Fragment } from 'react';

/**
 * Renders admin-written text safely as paragraphs and lists. Nothing is treated as
 * HTML, so pasted markup or scripts show as plain text and never run.
 * A blank line starts a new paragraph; lines starting "- " become a bulleted list;
 * a paragraph that is one line starting "## " becomes a small heading.
 */
export function RichText({ text, className = 'prose-tmf' }: { text: string; className?: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        if (lines.length === 1 && /^##\s+/.test(lines[0])) {
          return <h3 key={i} className="font-display font-semibold text-ink text-lg mt-6 mb-2">{lines[0].replace(/^##\s+/, '')}</h3>;
        }
        if (lines.every(l => /^\s*[-•]\s+/.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-•]\s+/, '')}</li>)}</ul>;
        }
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{l}</Fragment>)}</p>;
      })}
    </div>
  );
}

/** Heading text: one colour; words wrapped in **double stars** are set in bold. */
export function AccentTitle({ text }: { text: string; soft?: boolean }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}</>;
}

/** Plain text of a heading (for page titles and alt text): the stars removed. */
export const plain = (text: string) => text.replace(/\*\*/g, '');

/** Small uppercase label with a short line under it, above a section heading. */
export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`eyebrow mb-4 ${light ? 'eyebrow-light' : ''}`}>{children}</p>;
}

/** Only http(s) and mailto/tel links are ever put into an href. */
export function safeUrl(url: string): string | undefined {
  const u = url.trim();
  return /^(https:\/\/|http:\/\/|mailto:|tel:)/i.test(u) ? u : undefined;
}
