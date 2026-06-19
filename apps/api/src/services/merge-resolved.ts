export function isPlaceholderTitle(title: string): boolean {
  return /^(Amazon|Flipkart|Myntra) product /i.test(title);
}

export function pickTitle(resolved: string, existing?: string | null): string {
  if (!isPlaceholderTitle(resolved)) return resolved;
  if (existing && !isPlaceholderTitle(existing)) return existing;
  return resolved;
}

export function pickOptional<T>(
  resolved: T | undefined | null,
  existing: T | undefined | null,
): T | null {
  if (resolved !== undefined && resolved !== null) return resolved;
  if (existing !== undefined && existing !== null) return existing;
  return null;
}
