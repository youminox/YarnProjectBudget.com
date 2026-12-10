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
  title: "Privacy Policy",
  description:
    "Privacy Policy for YarnProjectBudget.com detailing cookies, Google AdSense, Amazon affiliate links, and AI chat data handling.",
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />

        <article className="article-prose rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <h1 className="font-display text-3xl font-extrabold text-[#1C2430]">Privacy Policy</h1>
          <p className="mt-3 text-xs text-[#526071]">Last updated: December 2026</p>

          <p className="mt-4 text-[15px]">
            This Privacy Policy explains how <strong>{SITE_NAME}</strong>, owned and operated by{" "}
            <strong>{OWNER_NAME}</strong> (domiciled in {OWNER_LOCATION}), collects, uses, and
            protects information when you visit {SITE_URL}.
          </p>

          <h2 className="mt-7 font-display text-xl font-bold text-[#1C2430]">
            1. Information We Collect
          </h2>
          <p className="mt-2 text-[15px]">
            You can use our Yarn Substitution Calculator and read all guides without creating an
            account. We store local browser preferences (such as your selected Amazon store region
            or chat history) in <code>localStorage</code>. If you use our online AI Yarn Assistant
            chat widget, your submitted yarn calculation questions and anonymous session identifier
            are stored securely in Supabase to provide replies and improve site accuracy.
          </p>

          <h2 className="mt-7 font-display text-xl font-bold text-[#1C2430]">
            2. Advertising &amp; Affiliate Cookies
          </h2>
          <p className="mt-2 text-[15px]">
            {SITE_NAME} displays ads through Google AdSense and links to Amazon.com and Amazon.es.
            Third-party vendors, including Google and Amazon, use cookies to serve relevant ads or
            attribute qualifying affiliate purchases. You may opt out of personalized Google
            advertising through Google Ads Settings.
          </p>

          <h2 className="mt-7 font-display text-xl font-bold text-[#1C2430]">
            3. Contact &amp; Data Requests
          </h2>
          <p className="mt-2 text-[15px]">
            To request deletion of chat session data or ask privacy questions, email{" "}
            <a href={`mailto:${OWNER_EMAIL}`} className="underline text-[#B84A27]">
              {OWNER_EMAIL}
            </a>{" "}
            addressed to {OWNER_NAME} ({OWNER_LOCATION}).
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
