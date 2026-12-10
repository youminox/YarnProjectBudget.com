import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description:
    "Affiliate transparency statement for YarnProjectBudget.com in compliance with FTC guidelines and the Amazon Associates Operating Agreement.",
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Affiliate Disclosure" }]} />

        <article className="article-prose rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <h1 className="font-display text-3xl font-extrabold text-[#1C2430]">
            Amazon Affiliate Disclosure
          </h1>
          <p className="mt-4 text-[15px]">
            <strong>As an Amazon Associate, {SITE_NAME} earns from qualifying purchases.</strong>
          </p>
          <p className="mt-4 text-[15px]">
            {SITE_NAME} participates in the Amazon Services LLC Associates Program (United States,
            tracking ID <code>{AMAZON_TAG_US}</code>) and the Amazon EU Associates Programme (Spain,
            tracking ID <code>{AMAZON_TAG_ES}</code>), affiliate advertising programs designed to
            provide a means for independent editorial sites to earn advertising fees by linking to
            Amazon.com and Amazon.es.
          </p>
          <p className="mt-4 text-[15px]">
            When you click an Amazon link on {SITE_NAME} and make a qualifying purchase, we may
            receive a small commission at <strong>no additional cost to you</strong>. All outbound
            affiliate links are clearly marked with <code>rel=&quot;nofollow sponsored&quot;</code>{" "}
            attributes in compliance with Google Search Essentials and FTC disclosure guidelines.
          </p>
          <p className="mt-4 text-[15px]">
            Affiliate commissions fund our free Yarn Substitution Calculator, technical yardage
            reference tables, and independent product research. Prices and availability on Amazon
            are subject to change at any time.
          </p>
          <p className="mt-6 text-sm text-[#526071]">
            Operated by <strong>{OWNER_NAME}</strong>, {OWNER_LOCATION}. Questions:{" "}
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
