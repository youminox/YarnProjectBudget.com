import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service governing the use of YarnProjectBudget.com calculators, yardage guides, and product comparisons.",
  alternates: { canonical: `${SITE_URL}/terms-of-service/` },
};

export default function TermsOfServicePage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />

        <article className="article-prose rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <h1 className="font-display text-3xl font-extrabold text-[#1C2430]">Terms of Service</h1>
          <p className="mt-3 text-xs text-[#526071]">Last updated: December 2026</p>

          <p className="mt-4 text-[15px]">
            By accessing or using <strong>{SITE_NAME}</strong>, operated by{" "}
            <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}), you agree to the following terms.
          </p>

          <h2 className="mt-7 font-display text-xl font-bold text-[#1C2430]">
            1. Informational &amp; Estimation Purpose
          </h2>
          <p className="mt-2 text-[15px]">
            All yarn substitution calculators, whole-skein conversions, gauge swatch formulas, and
            project budget comparisons on {SITE_NAME} are provided for educational and planning
            purposes. Individual stitch tension, fiber mill variance, and blocking methods can
            affect real yarn consumption; always knit or crochet and block a gauge swatch before
            purchasing a full dye lot.
          </p>

          <h2 className="mt-7 font-display text-xl font-bold text-[#1C2430]">
            2. Third-Party Links &amp; Pricing
          </h2>
          <p className="mt-2 text-[15px]">
            {SITE_NAME} links to external retailers including Amazon.com and Amazon.es. We do not
            control third-party pricing, shipping, inventory, or warranty policies.
          </p>

          <h2 className="mt-7 font-display text-xl font-bold text-[#1C2430]">
            3. Intellectual Property &amp; Contact
          </h2>
          <p className="mt-2 text-[15px]">
            Original calculators, editorial copy, and comparison tables on {SITE_NAME} are the
            property of {OWNER_NAME}. For inquiries, contact{" "}
            <a href={`mailto:${OWNER_EMAIL}`} className="underline text-[#B84A27]">
              {OWNER_EMAIL}
            </a>
            .
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
