"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ReadingProgress from "./ReadingProgress";
import { getCluster } from "@/lib/clusters";
import type { ArticleData, SeoPlanItem } from "@/lib/content";
import {
  type AmazonRegion,
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  saveUserAmazonRegion,
} from "@/lib/amazon";
import { EDITORIAL_TEAM, ORGANIZATION_LD, SITE_URL } from "@/lib/constants";

interface Props {
  article: ArticleData;
  relatedItems: SeoPlanItem[];
}

export default function TransactionalArticleView({ article, relatedItems }: Props) {
  const [region, setRegion] = useState<AmazonRegion>("US");
  const cluster = getCluster(article.cluster);
  const canonical = `${SITE_URL}/${article.cluster}/${article.slug}/`;

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const toggleRegion = (next: AmazonRegion) => {
    setRegion(next);
    saveUserAmazonRegion(next);
  };

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    mainEntityOfPage: canonical,
    datePublished: article.updatedAt,
    dateModified: article.updatedAt,
    inLanguage: "en-US",
    ...(article.image ? { image: `${SITE_URL}${article.image.src}` } : {}),
    author: { "@type": "Organization", name: EDITORIAL_TEAM.name },
    publisher: ORGANIZATION_LD,
  };

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: article.title,
    itemListElement: (article.products || []).map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: p.name,
    })),
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd data={articleLd} />
      <JsonLd data={itemListLd} />
      <JsonLd data={faqLd} />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Buying Guides", href: "/reviews/" },
            { label: cluster?.shortName || article.cluster, href: `/${article.cluster}/` },
            { label: article.title },
          ]}
        />

        {/* Affiliate Disclosure & Region Switcher */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[11px] text-[#526071]">
          <p>
            Amazon Associate Disclosure: We earn a commission on qualifying purchases made through
            our Amazon links at no extra cost to you ({" "}
            <Link href="/affiliate-disclosure/" className="underline hover:text-[#B84A27]">
              Disclosure
            </Link>
            ).
          </p>
          <div className="inline-flex rounded-lg border border-stone-200 bg-[#FAF7F2] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => toggleRegion("US")}
              className={`rounded px-2.5 py-1 font-semibold ${
                region === "US" ? "bg-[#1C2430] text-white" : "text-[#526071]"
              }`}
            >
              Amazon.com (US)
            </button>
            <button
              type="button"
              onClick={() => toggleRegion("ES")}
              className={`rounded px-2.5 py-1 font-semibold ${
                region === "ES" ? "bg-[#1C2430] text-white" : "text-[#526071]"
              }`}
            >
              Amazon.es (ES)
            </button>
          </div>
        </div>

        {/* Hero Block with Realistic WebP Image (<100 KB, reserved dimensions for CLS=0) */}
        <header className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#B84A27]/10 px-3 py-1 font-bold text-[#B84A27]">
                  Buying Comparison
                </span>
                <Link
                  href={`/${article.cluster}/`}
                  className="font-semibold text-[#2F6B55] hover:underline"
                >
                  {cluster?.shortName || article.cluster}
                </Link>
                <span className="text-stone-400">·</span>
                <span className="text-[#526071]">Updated {article.updatedAt}</span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-[#1C2430] sm:text-4xl">
                {article.title}
              </h1>
              <p className="mt-3.5 text-sm leading-relaxed text-[#374151] sm:text-[15px]">
                {article.directAnswer}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
                <a
                  href="#quick-comparison"
                  className="rounded-lg bg-[#B84A27] px-4 py-2 text-white hover:bg-[#93381B] transition-colors"
                >
                  Jump to Comparison Table ↓
                </a>
                <Link
                  href="/#calculator"
                  className="rounded-lg border border-stone-300 bg-[#FAF7F2] px-4 py-2 text-[#1C2430] hover:border-[#2F6B55]"
                >
                  Estimate Skein Cost
                </Link>
              </div>
            </div>

            {article.image && (
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF7F2]">
                  <img
                    src={article.image.src}
                    alt={article.image.alt}
                    width={article.image.width}
                    height={article.image.height}
                    fetchPriority="high"
                    className="h-auto w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Above-the-Fold Quick Comparison Table */}
        {article.comparisonTable && (
          <section
            id="quick-comparison"
            className="mt-7 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2 className="font-display text-xl font-bold text-[#1C2430]">
              Quick Comparison Table
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead className="bg-[#1C2430] text-white">
                  <tr>
                    {article.comparisonTable.headers.map((h, i) => (
                      <th key={i} className="px-3.5 py-2.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {article.comparisonTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#FAF7F2]">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-2.5 ${
                            cIdx === 0 ? "font-bold text-[#1C2430]" : "text-[#374151]"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Table of Contents */}
        <nav
          aria-label="Table of contents"
          className="mt-6 rounded-2xl border border-stone-200 bg-white p-5"
        >
          <div className="font-display text-xs font-bold uppercase tracking-wider text-[#526071]">
            Jump to Section
          </div>
          <ol className="mt-2.5 grid gap-1.5 text-sm sm:grid-cols-2">
            <li>
              <a href="#quick-comparison" className="text-[#1C2430] hover:text-[#B84A27]">
                1. Quick Comparison Table
              </a>
            </li>
            <li>
              <a href="#product-reviews" className="text-[#1C2430] hover:text-[#B84A27]">
                2. In-Depth Product Reviews
              </a>
            </li>
            {article.buyersGuide && (
              <li>
                <a href={`#${article.buyersGuide.id}`} className="text-[#1C2430] hover:text-[#B84A27]">
                  3. {article.buyersGuide.heading}
                </a>
              </li>
            )}
            <li>
              <a href="#faqs" className="text-[#1C2430] hover:text-[#B84A27]">
                4. Buyer Frequently Asked Questions
              </a>
            </li>
          </ol>
        </nav>

        {/* Detailed Product Cards (4 to 6 Specific Products) */}
        {article.products && article.products.length > 0 && (
          <section id="product-reviews" className="mt-8 space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#1C2430]">
              In-Depth Product Reviews &amp; Project Value Analysis
            </h2>

            {article.products.map((prod, idx) => {
              const amazonHref = buildAmazonSearchUrl(
                region === "ES" ? prod.amazonQueryES : prod.amazonQueryUS,
                region
              );
              return (
                <article
                  key={prod.name}
                  className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <span className="inline-block rounded-full bg-[#E8F2EE] px-2.5 py-0.5 text-[11px] font-bold text-[#2F6B55]">
                        #{idx + 1} · {prod.badge}
                      </span>
                      <h3 className="mt-2 font-display text-xl font-bold text-[#1C2430]">
                        {prod.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#526071]">
                        Ideal for: <strong className="text-[#1C2430]">{prod.bestFor}</strong> ·
                        Typical price: <strong className="text-[#B84A27]">{prod.priceRange}</strong>
                      </p>
                    </div>
                    <a
                      href={amazonHref}
                      target="_blank"
                      rel="nofollow sponsored"
                      className="rounded-xl bg-[#B84A27] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#93381B] transition-colors"
                    >
                      Check Price on {region === "ES" ? "Amazon.es" : "Amazon.com"} →
                    </a>
                  </div>

                  <p className="mt-4 text-[15px] leading-relaxed text-[#2A3441]">{prod.analysis}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {prod.specs.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-lg border border-stone-200 bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#374151]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#E8F2EE]/50 p-4">
                      <div className="text-xs font-bold uppercase tracking-wide text-[#2F6B55]">
                        Strengths
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#1C2430]">
                        {prod.pros.map((pro) => (
                          <li key={pro}>{pro}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl bg-[#FAF7F2] p-4">
                      <div className="text-xs font-bold uppercase tracking-wide text-[#B84A27]">
                        Trade-Offs
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#1C2430]">
                        {prod.cons.map((con) => (
                          <li key={con}>{con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Supporting Editorial Sections (if any) */}
        {article.sections.length > 0 && (
          <div className="article-prose mt-8 space-y-6">
            {article.sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="rounded-2xl border border-stone-200 bg-white p-6"
              >
                <h2 className="font-display text-xl font-bold text-[#1C2430]">{sec.heading}</h2>
                <div className="mt-3 space-y-3 text-[15px]">
                  {sec.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Buyer's Guide (~250 words) */}
        {article.buyersGuide && (
          <section
            id={article.buyersGuide.id}
            className="article-prose mt-8 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7"
          >
            <h2 className="font-display text-2xl font-bold text-[#1C2430]">
              {article.buyersGuide.heading}
            </h2>
            <div className="mt-4 space-y-3.5 text-[15px]">
              {article.buyersGuide.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#2A3441]">
              {article.buyersGuide.bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQs */}
        <section id="faqs" className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#1C2430] sm:text-2xl">
            Buyer Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-stone-100">
            {article.faqs.map((faq, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <h3 className="font-display text-base font-bold text-[#1C2430]">{faq.question}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* E-E-A-T Methodology */}
        <section className="mt-8 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5 sm:p-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#2F6B55]">
            How We Research &amp; Evaluate Products
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#526071]">
            {EDITORIAL_TEAM.bio} We compare put-up yardage per 100g, whole-skein rounding waste,
            blocked swatch stability, and verified Amazon availability rather than relying on
            manufacturer marketing copy.{" "}
            <Link href="/about/" className="font-semibold text-[#B84A27] underline">
              Read full methodology →
            </Link>
          </p>
        </section>

        {/* Related Cluster Pages */}
        {relatedItems.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-lg font-bold text-[#1C2430]">
              Related Guides &amp; Comparisons
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.cluster}/${rel.slug}/`}
                  className="rounded-xl border border-stone-200 bg-white p-4 hover:border-[#B84A27] transition-colors"
                >
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      rel.type === "transactional"
                        ? "bg-[#B84A27]/10 text-[#B84A27]"
                        : "bg-[#E8F2EE] text-[#2F6B55]"
                    }`}
                  >
                    {rel.type === "transactional" ? "Buying Guide" : "Technical Guide"}
                  </span>
                  <div className="mt-1.5 font-display text-sm font-bold text-[#1C2430]">
                    {rel.title}
                  </div>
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
