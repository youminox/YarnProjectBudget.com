import { CLUSTERS } from "@/lib/clusters";
import { SITE_URL } from "@/lib/constants";

export async function GET() {
  const now = new Date().toISOString();
  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/reviews/`,
    `${SITE_URL}/guides/`,
    `${SITE_URL}/about/`,
    `${SITE_URL}/affiliate-disclosure/`,
    `${SITE_URL}/privacy-policy/`,
    `${SITE_URL}/terms-of-service/`,
    `${SITE_URL}/legal-notice/`,
    ...CLUSTERS.map((c) => `${SITE_URL}/${c.slug}/`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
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
