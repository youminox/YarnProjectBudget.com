import { articleUrl, getCompletedByType } from "@/lib/content";
import { SITE_URL } from "@/lib/constants";

export async function GET() {
  const now = new Date().toISOString();
  const items = getCompletedByType("transactional");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items
  .map(
    (item) => `  <url>
    <loc>${SITE_URL}${articleUrl(item.cluster, item.slug)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
