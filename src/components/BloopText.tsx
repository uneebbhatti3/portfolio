import type { ReactNode } from 'react';
import Link from 'next/link';

// The agent replies in light Markdown. Only links and bold are rendered, and only
// http(s)/mailto links are allowed so a reply can never inject a javascript: URL.
const INLINE_PATTERN =
  /\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)|\*\*([^*]+)\*\*|((?:https?:\/\/)[^\s)]+)/g;

export default function BloopText({ children: text }: { children: string }) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    const [whole, label, href, bold, bareUrl] = match;
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const key = `${match.index}-${whole.length}`;
    if (bold) {
      nodes.push(<strong key={key}>{bold}</strong>);
    } else {
      const url = href ?? bareUrl;
      const external = !url.startsWith('mailto:');
      nodes.push(
        <Link
          key={key}
          href={url}
          className="text-brand-soft underline underline-offset-2"
          {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {label ?? url}
        </Link>,
      );
    }
    lastIndex = match.index + whole.length;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return <>{nodes}</>;
}
