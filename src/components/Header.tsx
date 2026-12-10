import Link from "next/link";
import { CLUSTERS } from "@/lib/clusters";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B84A27] text-white font-display font-bold text-base shadow-sm group-hover:bg-[#93381B] transition-colors">
            YB
          </span>
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight text-[#1C2430]">
              YarnProjectBudget
              <span className="text-[#B84A27]">.com</span>
            </span>
            <span className="block text-[11px] font-medium text-[#526071]">
              Yarn Swap, Skeins &amp; Cost Math
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-[#374151] lg:flex">
          <Link href="/#calculator" className="hover:text-[#B84A27] transition-colors">
            Calculator
          </Link>
          <Link href="/reviews/" className="hover:text-[#B84A27] transition-colors">
            Buying Guides
          </Link>
          <Link href="/guides/" className="hover:text-[#B84A27] transition-colors">
            All Guides
          </Link>
          <Link href={`/${CLUSTERS[0].slug}/`} className="hover:text-[#B84A27] transition-colors">
            Substitution
          </Link>
          <Link href={`/${CLUSTERS[1].slug}/`} className="hover:text-[#B84A27] transition-colors">
            Gauge Swatch
          </Link>
          <Link href="/about/" className="hover:text-[#B84A27] transition-colors">
            Methodology
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#calculator"
            className="rounded-lg bg-[#2F6B55] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#245543] transition-colors"
          >
            Calculate Skeins
          </Link>
        </div>
      </div>
    </header>
  );
}
