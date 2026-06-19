export function normalizeUrl(raw: string): URL {
  const trimmed = raw.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return new URL(withProtocol);
}

export function hostnameMatches(url: string, domains: readonly string[]): boolean {
  try {
    const host = normalizeUrl(url).hostname.toLowerCase().replace(/^www\./, "");
    return domains.some((d) => {
      const domain = d.toLowerCase().replace(/^www\./, "");
      return host === domain || host.endsWith(`.${domain}`);
    });
  } catch {
    return false;
  }
}

export function stripQueryParams(url: string, keep: string[] = []): string {
  const parsed = normalizeUrl(url);
  const kept = new URLSearchParams();
  for (const key of keep) {
    const value = parsed.searchParams.get(key);
    if (value) kept.set(key, value);
  }
  parsed.search = kept.toString() ? `?${kept.toString()}` : "";
  return parsed.toString();
}
