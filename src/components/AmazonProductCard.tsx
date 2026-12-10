"use client";

import { useEffect, useState } from "react";
import {
  type AmazonProductPreset,
  type AmazonRegion,
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  getProductsForCluster,
  saveUserAmazonRegion,
} from "@/lib/amazon";

interface AmazonProductCardProps {
  cluster: string;
  focus?: string;
  heading?: string;
  limit?: number;
}

export default function AmazonProductCard({
  cluster,
  focus,
  heading = "Recommended Yarn & Tools on Amazon",
  limit = 2,
}: AmazonProductCardProps) {
  const [region, setRegion] = useState<AmazonRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const toggleRegion = (next: AmazonRegion) => {
    setRegion(next);
    saveUserAmazonRegion(next);
  };

  const products: AmazonProductPreset[] = getProductsForCluster(cluster, focus, limit);

  return (
    <aside
      aria-label="Amazon product recommendations"
      className="my-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
        <div>
          <span className="inline-block rounded-full bg-[#E8F2EE] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#2F6B55]">
            Matched to This Guide
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#1C2430]">{heading}</h3>
        </div>
        <div className="inline-flex rounded-lg border border-stone-200 bg-[#FAF7F2] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => toggleRegion("US")}
            className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
              region === "US"
                ? "bg-[#1C2430] text-white"
                : "text-[#526071] hover:text-[#1C2430]"
            }`}
          >
            Amazon.com (US)
          </button>
          <button
            type="button"
            onClick={() => toggleRegion("ES")}
            className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
              region === "ES"
                ? "bg-[#1C2430] text-white"
                : "text-[#526071] hover:text-[#1C2430]"
            }`}
          >
            Amazon.es (ES)
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {products.map((prod) => {
          const href = buildAmazonSearchUrl(
            region === "ES" ? prod.queryES : prod.queryUS,
            region
          );
          return (
            <div
              key={prod.id}
              className="flex flex-col justify-between rounded-xl border border-stone-200/90 bg-[#FAF7F2]/60 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#B84A27]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B84A27]">
                    {prod.badge}
                  </span>
                  <span className="text-xs font-semibold text-[#526071]">{prod.priceRange}</span>
                </div>
                <h4 className="mt-2 font-display text-sm font-bold text-[#1C2430]">
                  {prod.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#526071]">{prod.subtitle}</p>
                <p className="mt-2 text-[11px] font-medium text-[#2F6B55]">{prod.specs}</p>
              </div>
              <a
                href={href}
                target="_blank"
                rel="nofollow sponsored"
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#B84A27] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#93381B] transition-colors"
              >
                Check Price on {region === "ES" ? "Amazon.es" : "Amazon.com"} →
              </a>
            </div>
          );
        })}
      </div>

      <p className="mt-3.5 text-[11px] text-[#64748B]">
        Affiliate disclosure: Clicking these Amazon links supports YarnProjectBudget.com at no extra
        cost to you.
      </p>
    </aside>
  );
}
