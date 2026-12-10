import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { articleUrl, getCompletedByType } from "@/lib/content";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Yarn, Needle, Crochet Hook & Winder Buying Guides",
  description:
    "Compare top-value yarns, interchangeable circular knitting needles, ergonomic crochet hooks, yarn winders, and gauge swatch tools with cost-per-100-yards analysis.",
  alternates: { canonical: `${SITE_URL}/reviews/` },
};

export default function ReviewsHubPage() {
  const items = getCompletedByType("transactional");

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Buying Guides" }]} />

        <header className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="rounded-full bg-[#B84A27]/10 px-3 py-1 text-xs font-bold text-[#B84A27]">
            {items.length} Commercial Comparisons
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#1C2430] sm:text-4xl">
            Yarn, Needles, Winders &amp; Accessories Buying Guides
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#526071]">
            Side-by-side comparisons of superwash wool, budget acrylics, blanket chenille,
            interchangeable knitting needle sets, ergonomic crochet hooks, and heavy-duty yarn
            winders—evaluated by real put-up yardage and total project cost.
          </p>
        </header>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={articleUrl(item.cluster, item.slug)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs hover:border-[#B84A27] transition-all"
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
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#2F6B55]">
                    {item.cluster.replace(/-/g, " ")}
                  </span>
                  <h2 className="mt-1.5 font-display text-base font-bold text-[#1C2430] group-hover:text-[#B84A27]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#526071]">
                    {item.metaDescription}
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-[#B84A27]">
                  Read Full Comparison →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
