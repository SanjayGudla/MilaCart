"use client";

import { useState } from "react";

export function ShareLinkCopy({ shareSlug }: { shareSlug: string }) {
  const [copied, setCopied] = useState(false);

  const href =
    typeof window !== "undefined"
      ? `${window.location.origin}/share/${shareSlug}`
      : `/share/${shareSlug}`;

  async function copy() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/share/${shareSlug}`
        : `/share/${shareSlug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this share link:", url);
    }
  }

  return (
    <div className="share-link-row">
      <code className="share-link-code">{href}</code>
      <button className="btn btn-secondary btn-small" type="button" onClick={copy}>
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
