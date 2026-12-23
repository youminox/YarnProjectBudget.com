import type { MetadataRoute } from "next";
import { CLUSTERS } from "@/lib/clusters";
import { articleUrl, getCompletedPlanItems } from "@/lib/content";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/reviews/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/guides/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/affiliate-disclosure/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy-policy/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms-of-service/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/legal-notice/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/carlos-eden-lingan-borja/`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const clusterPages: MetadataRoute.Sitemap = CLUSTERS.map((c) => ({
    url: `${SITE_URL}/${c.slug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const articles: MetadataRoute.Sitemap = getCompletedPlanItems().map((item) => ({
    url: `${SITE_URL}${articleUrl(item.cluster, item.slug)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: item.type === "transactional" ? 0.8 : 0.75,
  }));

  return [...staticPages, ...clusterPages, ...articles];
}
