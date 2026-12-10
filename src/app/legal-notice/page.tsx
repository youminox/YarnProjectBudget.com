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
  title: "Legal Notice & Contact",
  description:
    "Official legal ownership details and contact information for YarnProjectBudget.com.",
  alternates: { canonical: `${SITE_URL}/legal-notice/` },
};

export default function LegalNoticePage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Legal Notice & Contact" }]} />

        <article className="article-prose rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <h1 className="font-display text-3xl font-extrabold text-[#1C2430]">
            Legal Notice &amp; Contact
          </h1>
          <p className="mt-4 text-[15px]">
            In compliance with international digital transparency standards, the ownership and
            editorial responsibility details for <strong>{SITE_NAME}</strong> are listed below:
          </p>

          <div className="mt-5 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5 text-sm">
            <ul className="space-y-2 text-[#1C2430]">
              <li>
                <strong>Website:</strong> {SITE_NAME} ({SITE_URL})
              </li>
              <li>
                <strong>Owner / Publisher:</strong> {OWNER_NAME}
              </li>
              <li>
                <strong>Domicile:</strong> {OWNER_LOCATION}
              </li>
              <li>
                <strong>Contact Email:</strong>{" "}
                <a href={`mailto:${OWNER_EMAIL}`} className="font-semibold text-[#B84A27] underline">
                  {OWNER_EMAIL}
                </a>
              </li>
            </ul>
          </div>

          <p className="mt-6 text-[15px]">
            For editorial corrections, partnership inquiries, copyright notices, or privacy requests,
            please write to{" "}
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
