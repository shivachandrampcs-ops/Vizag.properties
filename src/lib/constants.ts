// Shared limits used by BOTH the browser (upload widget) and the server
// (API validation). They are intentionally not overridable from the client.

/** Maximum number of images per property listing. */
export const MAX_PROPERTY_IMAGES = 12;

/** Maximum size of a single uploaded file, in bytes (8 MB). */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Accepted upload MIME types. */
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

/** `accept` attribute for <input type="file" />. */
export const ACCEPTED_IMAGE_TYPES_ATTR = ACCEPTED_IMAGE_TYPES.join(",");

/** Longest edge kept when an image is compressed in the browser. */
export const MAX_IMAGE_DIMENSION = 1600;

/** Max uploads allowed per authenticated user per rolling hour. */
export const MAX_UPLOADS_PER_HOUR = 60;

/** Minimum length of an admin rejection reason. */
export const MIN_REJECTION_REASON_LENGTH = 5;

/** Maximum number of amenities / highlights accepted on a single listing. */
export const MAX_LISTING_TAGS = 50;

/** Maximum length of one amenity / highlight entry. */
export const MAX_LISTING_TAG_LENGTH = 100;

/**
 * Privacy Policy / Terms & Conditions are drafts pending legal review. They are
 * sections of the About page (/about#privacy-policy, /about#terms-and-conditions)
 * and are always reachable from the "About" navigation menu. While this is
 * false, the footer links and form consent lines to them stay hidden. Set to
 * true only once the legal review is complete and the placeholders are filled.
 */
export const LEGAL_PAGES_PUBLISHED = false;
