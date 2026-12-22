// sitemap.xml with the hreflang pairs of every page (built as a static file)
import { SITE, PAGES } from '../i18n';

export function GET() {
  const urls = Object.values(PAGES).flatMap((p) => (['de', 'en'] as const).map((l) => {
    const alt = (['de', 'en'] as const).map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${SITE}${p[a]}"/>`).join('\n');
    return `  <url>\n    <loc>${SITE}${p[l]}</loc>\n${alt}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.de}"/>\n    <lastmod>2026-12-21</lastmod>\n  </url>`;
  }));
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
