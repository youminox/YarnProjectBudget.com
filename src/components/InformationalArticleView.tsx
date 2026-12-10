import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ReadingProgress from "./ReadingProgress";
import AmazonProductCard from "./AmazonProductCard";
import { getCluster } from "@/lib/clusters";
import { articleUrl, type ArticleData, type SeoPlanItem } from "@/lib/content";
import { EDITORIAL_TEAM, ORGANIZATION_LD, SITE_URL } from "@/lib/constants";

interface Props {
  article: ArticleData;
  relatedItems: SeoPlanItem[];
  targetTransactional: SeoPlanItem | null;
}

export default function InformationalArticleView({
  article,
  relatedItems,
  targetTransactional,
}: Props) {
  const cluster = getCluster(article.cluster);
  const canonical = `${SITE_URL}${articleUrl(article.cluster, article.slug)}`;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    mainEntityOfPage: canonical,
    datePublished: article.updatedAt,
    dateModified: article.updatedAt,
    inLanguage: "en-US",
    author: {
      "@type": "Organization",
      name: EDITORIAL_TEAM.name,
    },
    publisher: ORGANIZATION_LD,
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd data={articleLd} />
      <JsonLd data={faqLd} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: cluster?.shortName || article.cluster, href: `/${article.cluster}/` },
            { label: article.title },
          ]}
        />

        {/* Affiliate Transparency Notice near top */}
        <p className="mb-5 rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 text-[11px] text-[#526071]">
          Editorial disclosure: This technical guide is free to read. Some product cards below
          include Amazon affiliate links ({" "}
          <Link href="/affiliate-disclosure/" className="underline hover:text-[#B84A27]">
            how we fund our testing
          </Link>
          ).
        </p>

        {/* Typographic Header (STRICTLY NO IMAGES on informational pages) */}
        <header className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href={`/${article.cluster}/`}
              className="rounded-full bg-[#E8F2EE] px-3 py-1 font-semibold text-[#2F6B55] hover:bg-[#d7ebe3]"
            >
              {cluster?.name || article.cluster}
            </Link>
            <span className="text-stone-400">·</span>
            <span className="text-[#526071]">{article.readMinutes} min read</span>
            <span className="text-stone-400">·</span>
            <span className="text-[#526071]">Updated {article.updatedAt}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-[#1C2430] sm:text-4xl">
            {article.title}
          </h1>

          {/* Direct Answer Snippet Box (50-60 words) */}
          <div className="mt-5 rounded-2xl border-l-4 border-[#B84A27] bg-[#FAF7F2] p-4 sm:p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#B84A27]">
              Quick Answer
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1C2430] sm:text-[15px]">
              {article.directAnswer}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 text-xs text-[#526071]">
            <div>
              By <strong className="text-[#1C2430]">{EDITORIAL_TEAM.name}</strong>
            </div>
            <Link
              href="/#calculator"
              className="font-semibold text-[#2F6B55] hover:underline"
            >
              Open Free Yarn Substitution Calculator →
            </Link>
          </div>
        </header>

        {/* Table of Contents with Anchor Jump Links */}
        <nav
          aria-label="Table of contents"
          className="mt-6 rounded-2xl border border-stone-200 bg-white p-5"
        >
          <div className="font-display text-xs font-bold uppercase tracking-wider text-[#526071]">
            In This Guide
          </div>
          <ol className="mt-2.5 grid gap-1.5 text-sm sm:grid-cols-2">
            {article.sections.map((sec, idx) => (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className="text-[#1C2430] hover:text-[#B84A27] transition-colors"
                >
                  {idx + 1}. {sec.heading}
                </a>
              </li>
            ))}
            <li>
              <a href="#faqs" className="text-[#1C2430] hover:text-[#B84A27] transition-colors">
                {article.sections.length + 1}. Frequently Asked Questions
              </a>
            </li>
          </ol>
        </nav>

        {/* Main Editorial Body */}
        <article className="article-prose mt-8 space-y-8">
          {article.sections.map((sec, idx) => (
            <section
              key={sec.id}
              id={sec.id}
              className="rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-7"
            >
              <h2 className="font-display text-xl font-bold text-[#1C2430] sm:text-2xl">
                {sec.heading}
              </h2>

              <div className="mt-4 space-y-4 text-[15px]">
                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
              </div>

              {sec.callout && (
                <div className="mt-5 rounded-xl border border-[#2F6B55]/25 bg-[#E8F2EE]/60 p-4 text-sm text-[#1C2430]">
                  <strong className="text-[#2F6B55]">Fiber Math Note:</strong> {sec.callout}
                </div>
              )}

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] text-[#2A3441]">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}

              {sec.table && (
                <div className="mt-5 overflow-x-auto rounded-xl border border-stone-200">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-[#FAF7F2] text-[#1C2430]">
                      <tr>
                        {sec.table.headers.map((h, hIdx) => (
                          <th key={hIdx} className="border-b border-stone-200 px-3.5 py-2.5 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 bg-white">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#FAF7F2]/60">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3.5 py-2.5 ${
                                cIdx === 0 ? "font-semibold text-[#1C2430]" : "text-[#374151]"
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
              )}

              {/* Mid-article contextual link to cluster's target transactional guide */}
              {idx === 1 && targetTransactional && (
                <div className="mt-5 rounded-xl border border-[#B84A27]/25 bg-[#FAF7F2] p-4 text-sm">
                  <span className="font-semibold text-[#B84A27]">Related Buying Comparison:</span>{" "}
                  Comparing yarn packs or tools for this project? See our full hands-on breakdown:{" "}
                  <Link
                    href={articleUrl(targetTransactional.cluster, targetTransactional.slug)}
                    className="font-bold text-[#1C2430] underline decoration-[#B84A27] hover:text-[#B84A27]"
                  >
                    {targetTransactional.title}
                  </Link>
                  .
                </div>
              )}
            </section>
          ))}
        </article>

        {/* Contextual Amazon Product Card (mandatory on 100% of informational pages) */}
        <AmazonProductCard
          cluster={article.cluster}
          focus={article.amazonProductFocus}
          heading={`Recommended ${article.amazonProductFocus} on Amazon`}
          limit={2}
        />

        {/* FAQs */}
        <section id="faqs" className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#1C2430] sm:text-2xl">
            Frequently Asked Questions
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

        {/* E-E-A-T Author & Methodology Box */}
        <section className="mt-8 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5 sm:p-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#2F6B55]">
            Editorial Review &amp; Verification
          </div>
          <div className="mt-1 font-display text-base font-bold text-[#1C2430]">
            {EDITORIAL_TEAM.name}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#526071]">{EDITORIAL_TEAM.bio}</p>
          <Link
            href="/about/"
            className="mt-2.5 inline-block text-xs font-semibold text-[#B84A27] hover:underline"
          >
            Read How We Research &amp; Calculate Fiber Estimates →
          </Link>
        </section>

        {/* Related Cluster Interlinking (Zero Orphan Pages) */}
        {relatedItems.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-lg font-bold text-[#1C2430]">
              Continue Exploring {cluster?.shortName || "This Topic"}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.slug}
                  href={articleUrl(rel.cluster, rel.slug)}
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
