import Link from "next/link";
import { CLUSTERS } from "@/lib/clusters";
import { OWNER_EMAIL, SITE_NAME } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-[#1C2430] text-stone-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="font-display text-lg font-bold text-white">
              YarnProjectBudget<span className="text-[#E07A5F]">.com</span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-stone-400">
              Independent yarn substitution calculator, gauge swatch calibration library, and
              project cost guide for knitters and crocheters.
            </p>
            <p className="mt-3 text-[11px] leading-relaxed text-stone-400">
              As an Amazon Associate, {SITE_NAME} earns from qualifying purchases at no extra cost
              to you.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-stone-100">
              Yarn &amp; Fiber Topic Hubs
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              {CLUSTERS.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/${c.slug}/`}
                    className="text-stone-300 hover:text-white transition-colors"
                  >
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-stone-100">
              Trust &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/reviews/" className="hover:text-white transition-colors">
                  Gear &amp; Yarn Buying Guides
                </Link>
              </li>
              <li>
                <Link href="/guides/" className="hover:text-white transition-colors">
                  Complete Guide Directory
                </Link>
              </li>
              <li>
                <Link href="/about/" className="hover:text-white transition-colors">
                  About &amp; Evaluation Methodology
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure/" className="hover:text-white transition-colors">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy/" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service/" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal-notice/" className="hover:text-white transition-colors">
                  Legal Notice &amp; Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-stone-700/80 pt-6 text-[11px] text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME} · This website is owned by{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-[#E07A5F] underline-offset-4 hover:text-[#E07A5F] transition-colors"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p>
            Contact:{" "}
            <a href={`mailto:${OWNER_EMAIL}`} className="underline hover:text-white">
              {OWNER_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
