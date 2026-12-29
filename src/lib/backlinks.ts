export interface BacklinkItem {
  label: string;
  href: string;
}

export const BACKLINKS_REPO_PATH = "content/backlinks.json";
export const MAX_BACKLINKS = 50;
export const MAX_BACKLINK_LABEL_LENGTH = 120;
export const MAX_BACKLINK_URL_LENGTH = 500;

export function isValidBacklinkUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateBacklinks(
  input: unknown
): { ok: true; backlinks: BacklinkItem[] } | { ok: false; error: string } {
  if (!Array.isArray(input)) {
    return { ok: false, error: "Backlinks must be an array." };
  }
  if (input.length > MAX_BACKLINKS) {
    return { ok: false, error: `Maximum of ${MAX_BACKLINKS} backlinks allowed.` };
  }

  const normalized: BacklinkItem[] = [];
  for (let i = 0; i < input.length; i += 1) {
    const item = input[i];
    if (!item || typeof item !== "object") {
      return { ok: false, error: `Backlink #${i + 1} must be an object with label and href.` };
    }
    const rawLabel = (item as { label?: unknown }).label;
    const rawHref = (item as { href?: unknown }).href;

    const label = typeof rawLabel === "string" ? rawLabel.trim() : "";
    const href = typeof rawHref === "string" ? rawHref.trim() : "";

    if (!label) {
      return { ok: false, error: `Backlink #${i + 1} is missing a label.` };
    }
    if (label.length > MAX_BACKLINK_LABEL_LENGTH) {
      return {
        ok: false,
        error: `Backlink #${i + 1} label must be ${MAX_BACKLINK_LABEL_LENGTH} characters or fewer.`,
      };
    }
    if (!href) {
      return { ok: false, error: `Backlink #${i + 1} ("${label}") is missing a URL.` };
    }
    if (href.length > MAX_BACKLINK_URL_LENGTH || !isValidBacklinkUrl(href)) {
      return {
        ok: false,
        error: `Backlink #${i + 1} ("${label}") must use a valid http:// or https:// URL.`,
      };
    }

    normalized.push({ label, href });
  }

  return { ok: true, backlinks: normalized };
}
