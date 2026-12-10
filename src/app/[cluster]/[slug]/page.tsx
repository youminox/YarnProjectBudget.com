import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InformationalArticleView from "@/components/InformationalArticleView";
import TransactionalArticleView from "@/components/TransactionalArticleView";
import {
  articleUrl,
  getArticleBySlug,
  getCompletedByCluster,
  getCompletedPlanItems,
} from "@/lib/content";
import { SITE_URL } from "@/lib/constants";

export const dynamicParams = true;

export async function generateStaticParams() {
  const completed = getCompletedPlanItems();
  // Pre-render all transactional guides + priority informational guides at build time;
  // remaining completed guides render cleanly via ISR/SSR for fast builds.
  const trans = completed.filter((i) => i.type === "transactional");
  const info = completed.filter((i) => i.type === "informational").slice(0, 100);
  return [...trans, ...info].map((item) => ({
    cluster: item.cluster,
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; slug: string }>;
}): Promise<Metadata> {
  const { cluster, slug } = await params;
  const article = getArticleBySlug(cluster, slug);
  if (!article) return {};

  const canonical = `${SITE_URL}${articleUrl(article.cluster, article.slug)}`;
  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description: article.metaDescription,
      images: article.image
        ? [
            {
              url: `${SITE_URL}${article.image.src}`,
              width: article.image.width,
              height: article.image.height,
              alt: article.image.alt,
            },
          ]
        : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ cluster: string; slug: string }>;
}) {
  const { cluster, slug } = await params;
  const article = getArticleBySlug(cluster, slug);
  if (!article) notFound();

  const clusterItems = getCompletedByCluster(cluster);
  const bySlug = new Map(clusterItems.map((i) => [i.slug, i]));

  const relatedItems = (article.relatedClusterSlugs || [])
    .map((s) => bySlug.get(s))
    .filter((i): i is NonNullable<typeof i> => Boolean(i && i.slug !== slug))
    .slice(0, 4);

  if (relatedItems.length < 4) {
    for (const candidate of clusterItems) {
      if (candidate.slug !== slug && !relatedItems.some((r) => r.slug === candidate.slug)) {
        relatedItems.push(candidate);
        if (relatedItems.length >= 4) break;
      }
    }
  }

  const targetTransactional = article.targetTransactionalSlug
    ? bySlug.get(article.targetTransactionalSlug) || null
    : clusterItems.find((i) => i.type === "transactional") || null;

  if (article.type === "transactional") {
    return <TransactionalArticleView article={article} relatedItems={relatedItems} />;
  }

  return (
    <InformationalArticleView
      article={article}
      relatedItems={relatedItems}
      targetTransactional={targetTransactional}
    />
  );
}
