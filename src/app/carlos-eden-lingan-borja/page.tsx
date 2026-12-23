import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { OWNER_LOCATION, SITE_NAME, SITE_URL } from "@/lib/constants";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Legal Owner of ${SITE_NAME}`,
  description: `Official ownership statement, entrepreneurial trajectory, and editorial responsibility profile of Carlos Eden Lingan Borja (Charlie Lingan) for ${SITE_NAME}.`,
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    type: "profile",
    url: CANONICAL_URL,
    siteName: SITE_NAME,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Legal Owner of ${SITE_NAME}`,
    description: `Meet Carlos Eden Lingan Borja (Charlie Lingan), the legal owner and editorial director behind the yarn substitution calculators and project cost guides at ${SITE_NAME}.`,
  },
};

const ownerProfileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${CANONICAL_URL}#profilepage`,
  url: CANONICAL_URL,
  name: `Carlos Eden Lingan Borja (Charlie Lingan) — Legal Owner of ${SITE_NAME}`,
  inLanguage: "en-US",
  mainEntity: {
    "@type": "Person",
    "@id": "https://charlielingan.com/#person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Founder, Legal Owner & Editorial Director",
    description: `Digital entrepreneur, brand builder, and legal owner of ${SITE_NAME}, an independent yarn substitution, gauge calibration, and fiber project budgeting resource.`,
  },
};

export default function OwnerProfilePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ownerProfileSchema) }}
      />
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Carlos Eden Lingan Borja" }]}
        />

        {/* Layout Variant 3: Warm Linen Masthead + Horizontal Credential Strip */}
        <section className="rounded-3xl border border-stone-200 bg-[#F2ECE1] p-7 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#2F6B55] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Verified Publisher Profile
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#526071] border border-stone-200">
              Google E-E-A-T · AdSense · Amazon Associates
            </span>
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#1C2430] sm:text-4xl lg:text-[2.5rem]">
            CARLOS EDEN LINGAN BORJA
          </h1>
          <p className="mt-2.5 text-base font-medium text-[#2F6B55]">
            Known professionally as Charlie Lingan — founder, legal proprietor, and editorial
            steward overseeing yarn math and budgeting guides on {SITE_NAME}.
          </p>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#2A3441]">
            {SITE_NAME} is wholly owned and directed by{" "}
            <strong className="font-semibold text-[#1C2430]">
              CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
            </strong>
            . This page documents clear publisher accountability for fiber-arts readers,
            yarn brands, and platform reviewers evaluating compliance with Google E-E-A-T
            standards, Google AdSense publisher rules, and the Amazon Associates Operating
            Agreement.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526071]">
                Legal Proprietor
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#1C2430]">
                CARLOS EDEN LINGAN BORJA
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526071]">
                Operating Base
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#1C2430]">
                {OWNER_LOCATION} · Digital Publisher
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526071]">
                Direct Publisher Email
              </p>
              <p className="mt-1 font-display text-sm font-bold">
                <a
                  href="mailto:info@charlielingan.com"
                  className="text-[#B84A27] underline decoration-[#B84A27]/50 underline-offset-4 hover:text-[#93381B]"
                >
                  info@charlielingan.com
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Business Trajectory 3-Column Credential Strip */}
        <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B84A27]">
                Entrepreneurial Credentials
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#1C2430]">
                Commercial Brand Trajectory Informing YarnProjectBudget.com
              </h2>
            </div>
            <span className="inline-flex w-fit rounded-full bg-[#E8F2EE] px-3 py-1 text-xs font-semibold text-[#2F6B55]">
              Digital Entrepreneur &amp; Brand Builder
            </span>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-[#526071]">
            Charlie Lingan brings real commercial operations experience to {SITE_NAME}. As a
            digital entrepreneur and builder of established brands across consumer markets and
            technical supply niches, he has led and grown ventures including{" "}
            <strong className="font-semibold text-[#1C2430]">You Minox</strong>,{" "}
            <strong className="font-semibold text-[#1C2430]">Venzzio</strong>, and{" "}
            <strong className="font-semibold text-[#1C2430]">Proflimsa</strong>—experience
            that anchors our focus on unit economics, honest product specs, and repeatable
            buyer value.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5">
              <div className="h-1.5 w-10 rounded-full bg-[#B84A27]" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#1C2430]">You Minox</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#526071]">
                Direct-to-consumer brand trajectory centered on customer education, honest
                usage expectations, and long-term buyer retention.
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5">
              <div className="h-1.5 w-10 rounded-full bg-[#2F6B55]" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#1C2430]">Venzzio</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#526071]">
                Retail and digital commerce experience built on transparent assortment
                comparisons and total-cost clarity for everyday shoppers.
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5">
              <div className="h-1.5 w-10 rounded-full bg-[#D99B26]" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#1C2430]">Proflimsa</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#526071]">
                Operational brand background emphasizing consistent material standards,
                specification verification, and dependable fulfillment.
              </p>
            </div>
          </div>
        </section>

        {/* Two-Column Deep Dive: Niche Purpose + Legal & Editorial Governance */}
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#1C2430]">
              Why YarnProjectBudget.com Was Built for Skein Math and Gauge Swatches
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-[#2A3441]">
              <p>
                Every knitter and crocheter knows how quickly yarn substitution goes sideways
                when a sweater or blanket pattern calls for 100g hanks of 220 yards, while
                your preferred local or online yarn comes in 50g balls of 135 yards—or when
                switching from airy merino wool to dense mercerized cotton shifts real
                yardage consumption per square inch.
              </p>
              <p>
                {SITE_NAME} was created to replace rough napkin math with dependable
                whole-skein conversions, blocked 4×4-inch gauge swatch calibration, dye-lot
                safety buffers, and brand-to-brand total project cost comparisons. Whether
                you are planning a cable-knit cardigan, a baby blanket, or comparing
                interchangeable needles and ball winders, our calculators and guides are
                built to save both yarn budget and frustrating dye-lot reorders.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#1C2430]">
              Legal Ownership and Editorial Standards at YarnProjectBudget.com
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-[#2A3441]">
              <p>
                Every yardage table, CYC yarn-weight reference, and gear review on{" "}
                {SITE_NAME} is published under the direct legal responsibility and editorial
                direction of{" "}
                <strong className="font-semibold text-[#1C2430]">
                  CARLOS EDEN LINGAN BORJA (Charlie Lingan)
                </strong>
                . Our methodology prioritizes real checkout costs—rounding up to full skeins
                and comparing price per 100 yards alongside fiber behavior.
              </p>
              <p>
                To keep every calculator and tutorial free to use, {SITE_NAME} participates
                in Google AdSense and the Amazon Associates Operating Agreement. Advertising
                and referral links never influence our substitution formulas or product
                rankings. You can inspect our{" "}
                <Link
                  href="/affiliate-disclosure/"
                  className="font-semibold text-[#B84A27] underline underline-offset-2 hover:text-[#93381B]"
                >
                  Amazon Affiliate Disclosure
                </Link>
                ,{" "}
                <Link
                  href="/about/"
                  className="font-semibold text-[#B84A27] underline underline-offset-2 hover:text-[#93381B]"
                >
                  Evaluation Methodology
                </Link>
                , and{" "}
                <Link
                  href="/legal-notice/"
                  className="font-semibold text-[#B84A27] underline underline-offset-2 hover:text-[#93381B]"
                >
                  Legal Notice
                </Link>{" "}
                at any time.
              </p>
            </div>
          </section>
        </div>

        {/* Bottom Dark-Slate Dual Panel: Founder Website Reference + Direct Contact */}
        <section className="mt-8 overflow-hidden rounded-3xl bg-[#1C2430] text-stone-200 shadow-sm">
          <div className="grid divide-y divide-stone-700/80 md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-7 sm:p-9">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D99B26]">
                Founder Hub
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Where to Explore More About the Creator of YarnProjectBudget.com
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-300">
                To learn more about Charlie Lingan&apos;s background as an independent
                publisher, review his broader portfolio of specialized digital projects, or
                verify his biographical credentials, visit the{" "}
                <a
                  href="https://charlielingan.com"
                  target="_blank"
                  rel="noopener"
                  className="font-semibold text-[#E07A5F] underline decoration-[#E07A5F] decoration-2 underline-offset-4 hover:text-white"
                >
                  official website of Charlie Lingan
                </a>
                .
              </p>
            </div>

            <div className="p-7 sm:p-9">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E07A5F]">
                Direct Communication
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Direct Inbox for YarnProjectBudget.com Questions and Corrections
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-300">
                Have a question about a yarn put-up update, want to request a new fiber
                weight comparison, or need to reach the publisher for editorial corrections
                or commercial inquiries? Send a message directly to:
              </p>
              <div className="mt-5">
                <a
                  href="mailto:info@charlielingan.com"
                  className="inline-flex items-center rounded-xl bg-[#B84A27] px-5 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-[#93381B]"
                >
                  info@charlielingan.com
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
