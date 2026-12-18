/**
 * Resolves the profile portrait used by the hero and about sections.
 *
 * The portfolio ships with a bundled transparent cutout at public/Ram.png
 * (plus its grayscale version). Existing databases seeded before those assets
 * were added often store an empty imageUrl or a legacy path like /Ram.jpeg, so
 * those values fall back to the bundled grayscale cutout instead of leaving
 * the deployed site without a photo.
 */

export const DEFAULT_PORTRAIT_COLOR = "/Ram.png";
export const DEFAULT_PORTRAIT_GRAYSCALE = "/Ram-grayscale.png";

const BUNDLED_PORTRAIT_PATHS = new Set([
  "",
  "/Ram.png",
  "/Ram-grayscale.png",
  "/Ram.jpeg",
  "/Ram2.jpeg",
]);

/** Normalizes a stored profile image URL (used for metadata/OG images). */
export function normalizeProfileImage(imageUrl?: string | null): string {
  const raw = (imageUrl ?? "").trim();
  if (!raw || raw === "/Ram.jpeg" || raw === "/Ram2.jpeg") {
    return DEFAULT_PORTRAIT_COLOR;
  }
  return raw;
}

/** Returns the display portrait and whether it is the transparent cutout. */
export function resolvePortrait(imageUrl?: string | null): {
  src: string;
  isCutout: boolean;
  isLocal: boolean;
} {
  const raw = (imageUrl ?? "").trim();
  if (BUNDLED_PORTRAIT_PATHS.has(raw)) {
    return {
      src: DEFAULT_PORTRAIT_GRAYSCALE,
      isCutout: true,
      isLocal: true,
    };
  }
  return {
    src: raw,
    isCutout: false,
    isLocal: raw.startsWith("/"),
  };
}
