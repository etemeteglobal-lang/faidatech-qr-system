export const MAX_PUBLIC_SLUG_LENGTH = 80;

export const RESERVED_PUBLIC_SLUGS = new Set([
  "dashboard",
  "login",
  "api",
  "r",
  "p",
  "s",
  "create",
  "settings",
  "analytics",
  "billing",
  "campaigns",
  "integrations",
  "qrcodes",
  "ecosystem",
  "demo",
  "assets",
  "health",
]);

export function normalizePublicSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_PUBLIC_SLUG_LENGTH)
    .replace(/-+$/g, "");
}

export function isValidPublicSlugPath(value: unknown): value is string {
  return typeof value === "string"
    && value.length <= MAX_PUBLIC_SLUG_LENGTH
    && /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(value);
}

export function isReservedPublicSlug(value: unknown): boolean {
  const slug = normalizePublicSlug(value);
  return RESERVED_PUBLIC_SLUGS.has(slug);
}

export type OptionalPublicSlugResult = {
  slug: string | null;
  invalid: boolean;
  reserved: boolean;
};

/** Blank is optional; a non-empty value that sanitizes to nothing is invalid. */
export function validateOptionalPublicSlug(value: unknown): OptionalPublicSlugResult {
  if (value === undefined || value === null || (typeof value === "string" && !value.trim())) {
    return { slug: null, invalid: false, reserved: false };
  }
  if (typeof value !== "string") return { slug: null, invalid: true, reserved: false };
  const slug = normalizePublicSlug(value);
  if (!slug || !isValidPublicSlugPath(slug)) return { slug: null, invalid: true, reserved: false };
  return { slug, invalid: false, reserved: RESERVED_PUBLIC_SLUGS.has(slug) };
}

export function suggestPublicSlugs(value: unknown): string[] {
  const base = normalizePublicSlug(value) || "business";
  const withSuffix = (suffix: string) => {
    const prefix = base.slice(0, MAX_PUBLIC_SLUG_LENGTH - suffix.length - 1).replace(/-+$/g, "");
    return prefix ? `${prefix}-${suffix}` : suffix;
  };
  return [...new Set([base, withSuffix("addis"), withSuffix("ethiopia"), withSuffix("qr")])]
    .filter((slug) => slug && !isReservedPublicSlug(slug));
}
