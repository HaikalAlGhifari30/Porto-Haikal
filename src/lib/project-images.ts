/**
 * Safely parse project imageUrl strings into an array of image sources.
 * Supports:
 * - Single or multiple base64 Data URIs (without splitting at the comma inside `;base64,`)
 * - Comma-separated or newline-separated HTTP/HTTPS or relative paths
 * - JSON arrays of image strings
 */
export function parseProjectImages(raw?: string | null): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // Fall through to delimiter parsing
    }
  }

  return trimmed
    .split(/\r?\n|,(?=\s*(?:https?:\/\/|\/|data:image\/))/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getPrimaryProjectImage(raw?: string | null): string | null {
  return parseProjectImages(raw)[0] ?? null;
}

export function serializeProjectImages(images: string[]): string | null {
  const cleaned = images.map((item) => item.trim()).filter(Boolean);
  if (cleaned.length === 0) return null;
  if (cleaned.length === 1) return cleaned[0];
  return cleaned.join("\n");
}
