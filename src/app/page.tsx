import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import YarnBudgetCalculator from "@/components/YarnBudgetCalculator";
import AmazonProductCard from "@/components/AmazonProductCard";
import { CLUSTERS } from "@/lib/clusters";
import {
  articleUrl,
  getCompletedByType,
  getCompletedPlanItems,
} from "@/lib/content";

export default function HomePage() {
  const completedAll = getCompletedPlanItems();
  const transactionalItems = getCompletedByType("transactional");
  const featuredTransactional = transactionalItems.slice(0, 6);
  const featuredGuides = getCompletedByType("informational").slice(0, 6);

  return (
    <>
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Intro */}
        <section className="mb-8 text-center sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-semibold text-[#2F6B55] shadow-xs">
            <span>Free Knitting &amp; Crochet Yarn Math</span>
            <span className="text-stone-300">·</span>
            <span>{completedAll.length.toLocaleString()} Technical &amp; Buying Guides</span>
          </div>
          <h1 className="mx-auto mt-4 max-w-4xl font-display text-3xl font-extrabold tracking-tight text-[#1C2430] sm:text-5xl">
            Substitute Pattern Yarn, Convert Yards to{" "}
            <span className="text-[#B84A27]">Whole Skeins</span> &amp; Compare Project Cost
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#526071] sm:text-base">
            Stop guessing when swapping a discontinued yarn for a different skein length. Convert
            required yards or meters into exact whole skeins, fine-tune with your blocked gauge
            swatch, and compare total brand budgets before ordering.
          </p>
        </section>

        {/* Flagship Interactive Calculator */}
        <YarnBudgetCalculator />

        {/* Featured Transactional Buying Guides WITH Real WebP Photos (<100 KB) */}
        {featuredTransactional.length > 0 && (
          <section className="mt-14" data-reveal>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B84A27]">
                  Hands-On Gear &amp; Yarn Comparisons
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#1C2430] sm:text-3xl">
                  Featured Yarn, Needle &amp; Winder Buying Guides
                </h2>
              </div>
              <Link
                href="/reviews/"
                className="text-sm font-semibold text-[#2F6B55] hover:underline"
              >
                View All {transactionalItems.length} Buying Guides →
              </Link>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredTransactional.map((item) => (
                <Link
                  key={item.slug}
                  href={articleUrl(item.cluster, item.slug)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm hover:border-[#B84A27] transition-all"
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
                      <span className="inline-block rounded-full bg-[#B84A27]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#B84A27]">
                        Buying Comparison
                      </span>
                      <h3 className="mt-2 font-display text-base font-bold leading-snug text-[#1C2430] group-hover:text-[#B84A27] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#526071]">
                        {item.metaDescription}
                      </p>
                    </div>
                    <span className="mt-4 inline-block text-xs font-semibold text-[#2F6B55]">
                      Compare Specs &amp; Prices →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 8 Topical Category Hubs (Direct Crawl Links -> <= 2-3 Clicks to All 1,550 URLs) */}
        <section className="mt-14" data-reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2F6B55]">
                Complete Fiber-Math Library
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#1C2430] sm:text-3xl">
                Explore All 8 Yarn &amp; Project Budget Hubs
              </h2>
            </div>
            <Link
              href="/guides/"
              className="text-sm font-semibold text-[#B84A27] hover:underline"
            >
              Browse Full Directory →
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}/`}
                className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-xs hover:border-[#B84A27] transition-all"
              >
                <div
                  className="h-1.5 w-10 rounded-full"
                  style={{ backgroundColor: c.accentHex }}
                />
                <h3 className="mt-3 font-display text-base font-bold text-[#1C2430] group-hover:text-[#B84A27]">
                  {c.shortName}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#526071]">{c.tagline}</p>
                <div className="mt-3 text-[11px] font-semibold text-[#2F6B55]">
                  Explore Hub →
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* How Gauge Swatch Calibration Works */}
        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2F6B55]">
                Zero Yarn Chicken Methodology
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#1C2430]">
                Why Blocked Gauge Swatches Change Your Skein Count
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#374151]">
                Two worsted-weight yarns labeled CYC #4 can differ by 25% in fiber density and
                post-blocking bloom. Knitting or crocheting a 4×4-inch swatch, wet-blocking it flat,
                and weighing it on a 0.1g digital scale gives you your true grams-per-square-inch
                consumption before you commit to a full dye lot.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/gauge-swatch-calibration/"
                  className="rounded-xl bg-[#2F6B55] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#245543]"
                >
                  Read Gauge Swatch Guides
                </Link>
                <Link
                  href="/about/"
                  className="rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-semibold text-[#1C2430] hover:border-[#B84A27]"
                >
                  Our Editorial Methodology
                </Link>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] p-5 text-xs lg:col-span-5">
              <div className="font-display text-sm font-bold text-[#1C2430]">
                Core Whole-Skein Formula
              </div>
              <ol className="mt-3 space-y-2.5 text-[#374151]">
                <li>
                  <strong>1. Convert to Yards:</strong> Multiply pattern meters by 1.09361 if
                  working from metric charts.
                </li>
                <li>
                  <strong>2. Apply Swatch &amp; Buffer:</strong> Adjust for tight/loose gauge and
                  add 10% for swatching, seaming, and dye-lot protection.
                </li>
                <li>
                  <strong>3. Ceiling Round Skeins:</strong> Divide adjusted yards by substitute
                  yards per skein and always round up to the next whole skein.
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Contextual Amazon Card on Home */}
        <AmazonProductCard
          cluster="yarn-substitution-conversion"
          heading="Top-Rated Yarns & Fiber Tools for Accurate Project Budgeting"
          limit={2}
        />

        {/* Latest Informational Technical Guides (Text-only lightweight cards) */}
        {featuredGuides.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-[#1C2430]">
              Popular Technical &amp; Yardage Reference Guides
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {featuredGuides.map((g) => (
                <Link
                  key={g.slug}
                  href={articleUrl(g.cluster, g.slug)}
                  className="rounded-xl border border-stone-200 bg-white p-4 hover:border-[#2F6B55] transition-colors"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#2F6B55]">
                    {g.cluster.replace(/-/g, " ")}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold text-[#1C2430]">{g.title}</h3>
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
