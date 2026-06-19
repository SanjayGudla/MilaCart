export function normalizeFlipkartImageUrl(url: string): string {
  return url
    .replace(/\{@width\}/g, "832")
    .replace(/\{@height\}/g, "832")
    .replace(/\?q=\{@quality\}/g, "")
    .replace(/\{@quality\}/g, "90");
}

function unescapeJsonString(value: string): string {
  return value
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\"/g, '"');
}

export interface FlipkartMetadata {
  title?: string;
  imageUrl?: string;
  priceAmount?: number;
}

/**
 * Primary enrichment path: Flipkart Rome API.
 */
export async function enrichFromRomeApi(pageUri: string): Promise<FlipkartMetadata | null> {
  try {
    const response = await fetch(
      "https://2.rome.api.flipkart.com/api/4/page/fetch?cacheFirst=false",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
          "X-User-Agent":
            "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 FKUA/website/42/website/Desktop",
        },
        body: JSON.stringify({ pageUri }),
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!response.ok) return null;

    const body = await response.text();

    const titleMatch =
      body.match(/"titles"\s*:\s*\{[^}]*"title"\s*:\s*"([^"]+)"/) ??
      body.match(/"productName"\s*:\s*"([^"]+)"/) ??
      body.match(/"title"\s*:\s*"([^"]{15,})"/);

    const imageMatch = body.match(/"imageUrl"\s*:\s*"([^"]+)"/);
    const priceMatch =
      body.match(/"finalPrice"\s*:\s*\{[^}]*"value"\s*:\s*([0-9.]+)/) ??
      body.match(/"price"\s*:\s*([0-9.]+)/);

    const priceAmount = priceMatch?.[1] ? Number.parseFloat(priceMatch[1]) : undefined;

    return {
      title: titleMatch?.[1] ? unescapeJsonString(titleMatch[1]) : undefined,
      imageUrl: imageMatch?.[1]
        ? normalizeFlipkartImageUrl(unescapeJsonString(imageMatch[1]))
        : undefined,
      priceAmount: Number.isFinite(priceAmount) ? priceAmount : undefined,
    };
  } catch {
    return null;
  }
}
