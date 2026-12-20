const MARKDOWN_IMAGE_RE = /!\[[^\]]*]\(([^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\)/g;
const HTML_IMAGE_RE = /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;

export function extractMarkdownImageUrls(content: string) {
  const urls = new Set<string>();

  for (const match of content.matchAll(MARKDOWN_IMAGE_RE)) {
    const url = match[1]?.trim();
    if (url) urls.add(url);
  }

  for (const match of content.matchAll(HTML_IMAGE_RE)) {
    const url = match[1]?.trim();
    if (url) urls.add(url);
  }

  return [...urls];
}
