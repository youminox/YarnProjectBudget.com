import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import AmazonProductCard from "@/components/AmazonProductCard";
import { CLUSTERS, getCluster } from "@/lib/clusters";
import { articleUrl, getCompletedByCluster } from "@/lib/content";
import { SITE_URL } from "@/lib/constants";

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterSlug } = await params;
  const cluster = getCluster(clusterSlug);
  if (!cluster) return {};

  return {
    title: `${cluster.name} — Guides & Skein Math`,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/${cluster.slug}/` },
  };
}

export default async function ClusterHubPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterSlug } = await params;
  const cluster = getCluster(clusterSlug);
  if (!cluster) notFound();

  const allInCluster = getCompletedByCluster(cluster.slug);
  const transactional = allInCluster.filter((i) => i.type === "transactional");
  const informational = allInCluster.filter((i) => i.type === "informational");

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "All Guides", href: "/guides/" },
            { label: cluster.shortName },
          ]}
        />

        <header className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div
            className="h-1.5 w-14 rounded-full"
            style={{ backgroundColor: cluster.accentHex }}
          />
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#1C2430] sm:text-4xl">
            {cluster.name}
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#526071] sm:text-base">
            {cluster.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="rounded-full bg-[#B84A27]/10 px-3 py-1 text-[#B84A27]">
              {transactional.length} Buying Comparisons
            </span>
            <span className="rounded-full bg-[#E8F2EE] px-3 py-1 text-[#2F6B55]">
              {informational.length} Technical Guides
            </span>
            <Link
              href="/#calculator"
              className="text-[#1C2430] underline decoration-[#B84A27] hover:text-[#B84A27]"
            >
              Open Yarn Substitution Calculator →
            </Link>
          </div>
        </header>

        {/* Transactional Buying Guides in This Cluster (With WebP Photos) */}
        {transactional.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-xl font-bold text-[#1C2430]">
              Buying Guides &amp; Product Comparisons ({transactional.length})
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {transactional.map((item) => (
                <Link
                  key={item.slug}
                  href={articleUrl(item.cluster, item.slug)}
                  className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs hover:border-[#B84A27] transition-all"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2ECE1]">
                    <img
                      src={`/images/articles/${item.slug}.webp`}
                      alt={item.title}
                      width={800}
                      height={500}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B84A27]">
                      Buying Comparison
                    </span>
                    <h3 className="mt-1 font-display text-sm font-bold text-[#1C2430] group-hover:text-[#B84A27]">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <AmazonProductCard
          cluster={cluster.slug}
          heading={`Recommended ${cluster.shortName} Essentials on Amazon`}
          limit={2}
        />

        {/* 100% Static HTML Crawlable List of All Informational Guides in This Cluster (2 clicks from Home) */}
        {informational.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-xl font-bold text-[#1C2430]">
              Technical Reference &amp; Calculation Guides ({informational.length})
            </h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {informational.map((item) => (
                <Link
                  key={item.slug}
                  href={articleUrl(item.cluster, item.slug)}
                  className="rounded-xl border border-stone-200 bg-white p-3.5 text-xs font-semibold leading-snug text-[#1C2430] hover:border-[#2F6B55] hover:text-[#2F6B55] transition-colors"
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
