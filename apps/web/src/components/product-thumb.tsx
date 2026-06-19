"use client";

import { useState } from "react";
import { storeLabel } from "@/lib/cart";

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function ProductThumb({
  storeId,
  imageUrl,
  title,
}: {
  storeId: string;
  imageUrl?: string | null;
  title: string;
}) {
  const [failed, setFailed] = useState(false);
  const label = storeLabel(storeId);

  if (!imageUrl || failed) {
    return (
      <div className="item-thumb placeholder" aria-label={`${label} product`}>
        {label.slice(0, 1)}
      </div>
    );
  }

  return (
    <img
      className="item-thumb"
      src={imageUrl}
      alt={decodeHtml(title)}
      onError={() => setFailed(true)}
    />
  );
}

export function ProductTitle({ title }: { title: string }) {
  return <div>{decodeHtml(title)}</div>;
}
