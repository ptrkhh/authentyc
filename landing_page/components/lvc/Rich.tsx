export const linkClass = 'text-brand-primary underline underline-offset-4';

/** A text from lib/lvc/strings.ts with its [text](address) links. Plain links: with next/link, Back would show an old game. */
export function Rich({ text, className = linkClass }: { text: string; className?: string }) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const [, label, href] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
    return href ? (
      <a key={i} href={href} className={className}>
        {label}
      </a>
    ) : (
      part
    );
  });
}
