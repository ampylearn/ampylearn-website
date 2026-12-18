import Link from "next/link";
import { Fragment } from "react";

import { siteUrl } from "@/lib/siteUrl";

const TOKEN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^()\s]+)\)/g;
/** This site, or an ordinary web, e-mail or phone link. Never `javascript:`. */
const SAFE_URL = /^(?:\/(?![/\\])|#|https?:\/\/|mailto:|tel:)/i;

/** Text with **bold** and [label](url) links. Everything else stays as typed. */
export function InlineText({ children }: { children: string }) {
  const parts: React.ReactNode[] = [];
  let end = 0;

  for (const match of children.matchAll(TOKEN)) {
    const [whole, bold, label, url] = match;
    parts.push(children.slice(end, match.index));
    end = match.index + whole.length;

    if (bold)
      parts.push(
        <strong className="font-semibold text-ampy-navy">
          <InlineText>{bold}</InlineText>
        </strong>,
      );
    else if (SAFE_URL.test(url))
      parts.push(<TextLink url={url} label={label} />);
    else parts.push(whole);
  }
  parts.push(children.slice(end));

  return parts.map((part, index) => <Fragment key={index}>{part}</Fragment>);
}

function TextLink({ url, label }: { url: string; label: string }) {
  const internal = url.startsWith("/");
  const props = {
    href: url,
    className:
      "rounded-sm font-medium text-ampy-royal underline decoration-ampy-royal/40 underline-offset-4 hover:decoration-ampy-royal active:decoration-ampy-royal",
    // Printed after the label, in full where the domain is known.
    "data-print-url":
      internal && siteUrl
        ? new URL(url, siteUrl).href
        : url.replace(/^(mailto|tel):/i, ""),
  };
  return internal ? <Link {...props}>{label}</Link> : <a {...props}>{label}</a>;
}
