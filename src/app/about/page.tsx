import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  EDITORIAL_TEAM,
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us & Editorial Evaluation Methodology",
  description:
    "How YarnProjectBudget.com calculates whole-skein substitutions, blocked gauge swatch multipliers, and transparent yarn and tool comparisons.",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About & Methodology" }]} />

        <article className="article-prose rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <span className="rounded-full bg-[#E8F2EE] px-3 py-1 text-xs font-bold text-[#2F6B55]">
            Editorial Standards &amp; E-E-A-T
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#1C2430] sm:text-4xl">
            About {SITE_NAME} &amp; How We Research Products
          </h1>
          <p className="mt-4 text-[15px]">
            {SITE_NAME} was created to solve a practical frustration shared by knitters and
            crocheters everywhere: substituting a pattern&apos;s recommended yarn for a different
            brand sold in different skein lengths without miscalculating total whole skeins, blowing
            the project budget, or running out of a dye lot on the final sleeve.
          </p>

          <h2 className="mt-8 font-display text-2xl font-bold text-[#1C2430]">
            How We Research &amp; Evaluate Yarns, Needles &amp; Accessories
          </h2>
          <p className="mt-3 text-[15px]">
            Every calculation table, gauge swatch formula, and commercial comparison published by
            the {EDITORIAL_TEAM.name} follows four verifiable criteria:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-[#2A3441]">
            <li>
              <strong>Put-Up &amp; Whole-Skein Economics:</strong> We compare both cost per 100
              yards and true whole-skein checkout cost (using ceiling rounding) across 50g, 100g,
              198g, and 454g formats.
            </li>
            <li>
              <strong>Fiber Density &amp; CYC Weight Alignment:</strong> We account for real
              yardage-per-100g differences between dense plant fibers (cotton, linen, bamboo) and
              lofty animal or blown fibers (merino, alpaca, mohair blends).
            </li>
            <li>
              <strong>Gauge Swatch Calibration:</strong> Our formulas emphasize wet-blocking or
              steam-blocking a 4×4-inch swatch and weighing it on a 0.1g digital scale to verify
              grams-per-square-inch consumption before ordering a full dye lot.
            </li>
            <li>
              <strong>Independent Commercial Reviews:</strong> Product rankings in our buying guides
              weigh cable memory, needle join smoothness, yarn splitting resistance, winder gear
              durability, and dye-lot consistency. No brand pays for placement.
            </li>
          </ul>

          <h2 className="mt-8 font-display text-2xl font-bold text-[#1C2430]">
            Ownership &amp; Contact
          </h2>
          <p className="mt-3 text-[15px]">
            {SITE_NAME} is owned and operated by <strong>{OWNER_NAME}</strong>, domiciled in{" "}
            <strong>{OWNER_LOCATION}</strong>. For editorial corrections, yardage math feedback, or
            business inquiries, contact us at{" "}
            <a href={`mailto:${OWNER_EMAIL}`} className="font-semibold text-[#B84A27] underline">
              {OWNER_EMAIL}
            </a>
            .
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/#calculator"
              className="rounded-xl bg-[#B84A27] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#93381B]"
            >
              Use the Yarn Substitution Calculator
            </Link>
            <Link
              href="/affiliate-disclosure/"
              className="rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-semibold text-[#1C2430]"
            >
              Read Affiliate Disclosure
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
