import { Fragment } from 'react';

/**
 * Renders admin-written text safely as paragraphs and lists. Nothing is treated as
 * HTML, so pasted markup or scripts show as plain text and never run.
 * A blank line starts a new paragraph; lines starting "- " become a bulleted list.
 */
export function RichText({ text, className = 'prose-tmf' }: { text: string; className?: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        if (lines.every(l => /^\s*[-•]\s+/.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-•]\s+/, '')}</li>)}</ul>;
        }
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{l}</Fragment>)}</p>;
      })}
    </div>
  );
}

/** Heading whose last word is set in the accent colour. */
export function AccentTitle({ text, soft = false }: { text: string; soft?: boolean }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <>{text}</>;
  const last = words.pop();
  return <>{words.join(' ')} <span className={soft ? 'text-red-soft' : 'text-red'}>{last}</span></>;
}

/** Only http(s) and mailto/tel links are ever put into an href. */
export function safeUrl(url: string): string | undefined {
  const u = url.trim();
  return /^(https:\/\/|http:\/\/|mailto:|tel:)/i.test(u) ? u : undefined;
}
