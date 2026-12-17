import Link from "next/link";
import type { ReactNode } from "react";

const LINK_RE = /\[([^\]]+)\]\((\/[^)]*|https?:\/\/[^)\s]+)\)/g;

/**
 * Renders text with inline [label](/internal-path) links as next/link anchors
 * and [label](https://...) links as external anchors (new tab).
 */
export default function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(LINK_RE.source, "g");
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const href = match[2];
    if (href.startsWith("/")) {
      parts.push(
        <Link
          key={`${match.index}-${href}`}
          href={href}
          className="text-orange-500 underline-offset-2 hover:underline"
        >
          {match[1]}
        </Link>,
      );
    } else {
      parts.push(
        <a
          key={`${match.index}-${href}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-orange-500 underline-offset-2 hover:underline"
        >
          {match[1]}
        </a>,
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
