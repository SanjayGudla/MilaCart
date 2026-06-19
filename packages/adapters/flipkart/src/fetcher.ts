export async function fetchViaSocialCrawler(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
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
    /flipkart\s*recaptcha/i.test(html) ||
    /<title>\s*flipkart\s*recaptcha/i.test(html)
  );
}
