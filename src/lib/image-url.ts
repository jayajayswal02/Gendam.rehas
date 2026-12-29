export function normalizeGoogleDriveImageUrl(value: string): string {
  const url = value.trim();
  if (!url) return "";
  if (url.includes("lh3.googleusercontent.com/d/")) return url;

  const match =
    url.match(/[?&]id=([A-Za-z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (!match) return url;
  return `https://lh3.googleusercontent.com/d/${match[1]}=w1600`;
}

export function getGoogleDriveFileId(value: string): string {
  const url = value.trim();
  if (!url) return "";
  const match =
    url.match(/[?&]id=([A-Za-z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/) ||
    url.match(/lh3\.googleusercontent\.com\/d\/([A-Za-z0-9_-]+)/);
  return match?.[1] || "";
}

export function getGoogleDriveProxyUrl(value: string): string {
  const id = getGoogleDriveFileId(value);
  return id ? `/api/image-proxy?id=${encodeURIComponent(id)}` : value;
}
