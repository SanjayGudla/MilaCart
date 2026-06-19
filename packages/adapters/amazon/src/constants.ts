export const PLUGIN_ID = "amazon" as const;

/** Domains advertised by this plugin (union of all URL handlers). */
export const AMAZON_DOMAINS = [
  "amazon.in",
  "amazon.com",
  "amzn.in",
  "amzn.to",
  "a.co",
] as const;

export const AMAZON_STANDARD_DOMAINS = ["amazon.in", "amazon.com"] as const;

export const AMAZON_SHARE_SHORT_DOMAINS = ["amzn.in", "amzn.to", "a.co"] as const;
