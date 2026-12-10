import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { CLUSTERS } from "@/lib/clusters";
import { articleUrl, getCompletedByCluster } from "@/lib/content";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Complete Yarn Substitution, Gauge & Yardage Guide Directory",
  description:
    "Browse all 8 topical hubs covering yarn substitution, gauge swatch calibration, garment and blanket yardage, stitch consumption, needles, hooks, and yarn winders.",
  alternates: { canonical: `${SITE_URL}/guides/` },
};

export default function GuidesDirectoryPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "All Guides" }]} />

        <header className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-3xl font-extrabold text-[#1C2430] sm:text-4xl">
            Complete Yarn &amp; Fiber-Math Directory
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#526071]">
            Every yarn substitution chart, gauge swatch formula, garment skein estimator, and
            equipment guide organized into 8 clean topical hubs—always within 2 clicks from here.
          </p>
        </header>

        <div className="mt-8 space-y-6">
          {CLUSTERS.map((cluster) => {
            const items = getCompletedByCluster(cluster.slug);
            const sample = items.slice(0, 6);
            return (
              <section
                key={cluster.slug}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1C2430]">
                      <Link href={`/${cluster.slug}/`} className="hover:text-[#B84A27]">
                        {cluster.name}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-[#526071]">{cluster.description}</p>
                  </div>
                  <Link
                    href={`/${cluster.slug}/`}
                    className="rounded-lg bg-[#2F6B55] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245543]"
                  >
                    View All {items.length} Guides →
                  </Link>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {sample.map((item) => (
                    <Link
                      key={item.slug}
                      href={articleUrl(item.cluster, item.slug)}
                      className="rounded-xl border border-stone-200/80 bg-[#FAF7F2]/60 p-3 text-xs font-semibold text-[#1C2430] hover:border-[#B84A27] hover:text-[#B84A27]"
                    >
                      {item.title}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
