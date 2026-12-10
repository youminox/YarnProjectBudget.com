import { CLUSTERS } from "@/lib/clusters";
import { SITE_URL } from "@/lib/constants";

export async function GET() {
  const now = new Date().toISOString();
  const sitemaps = [
    `${SITE_URL}/sitemaps/core.xml`,
    `${SITE_URL}/sitemaps/transactional.xml`,
    ...CLUSTERS.map((c) => `${SITE_URL}/sitemaps/${c.slug}.xml`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
