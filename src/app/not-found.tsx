import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <span className="rounded-full bg-[#B84A27]/10 px-3 py-1 text-xs font-bold text-[#B84A27]">
          404 · Page Not Found
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-[#1C2430]">
          We Couldn&apos;t Find That Yarn Guide
        </h1>
        <p className="mt-3 text-sm text-[#526071]">
          Return to our interactive Yarn Substitution &amp; Whole-Skein Calculator or browse all 8
          fiber-math topic hubs.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-[#B84A27] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#93381B]"
          >
            Open Yarn Calculator
          </Link>
          <Link
            href="/guides/"
            className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-semibold text-[#1C2430]"
          >
            Browse All Guides
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
