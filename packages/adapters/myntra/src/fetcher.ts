export async function fetchMyntraHtml(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-IN,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return null;
    return response.text();
  } catch {
    return null;
  }
}

export function isBlockedHtml(html: string): boolean {
  return (
    html.length < 5000 ||
    /site maintenance/i.test(html) ||
    /something went wrong/i.test(html)
  );
}
