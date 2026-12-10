"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type AmazonRegion,
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  saveUserAmazonRegion,
} from "@/lib/amazon";

interface CandidateYarn {
  id: string;
  label: string;
  skeinYards: number;
  skeinGrams: number;
  pricePerSkein: number;
  amazonQueryUS: string;
  amazonQueryES: string;
}

const DEFAULT_CANDIDATES: CandidateYarn[] = [
  {
    id: "brand-a",
    label: "Superwash Merino Worsted (100g Hank)",
    skeinYards: 218,
    skeinGrams: 100,
    pricePerSkein: 13.5,
    amazonQueryUS: "superwash merino wool worsted yarn 100g",
    amazonQueryES: "lana merino superwash 100g ovillo tejer",
  },
  {
    id: "brand-b",
    label: "Value Wool-Blend Worsted (198g Skein)",
    skeinYards: 364,
    skeinGrams: 198,
    pricePerSkein: 5.99,
    amazonQueryUS: "Red Heart Super Saver worsted yarn 364 yards",
    amazonQueryES: "ovillo lana acrilica 200g grosor medio tejer",
  },
  {
    id: "brand-c",
    label: "Jumbo 1-Pound Worsted (454g Ball)",
    skeinYards: 812,
    skeinGrams: 454,
    pricePerSkein: 12.99,
    amazonQueryUS: "Caron One Pound worsted yarn 812 yards",
    amazonQueryES: "ovillo lana gigante 450g tejer manta",
  },
];

const CYC_WEIGHTS = [
  { code: "0", label: "0 · Lace" },
  { code: "1", label: "1 · Super Fine / Fingering" },
  { code: "2", label: "2 · Fine / Sport" },
  { code: "3", label: "3 · Light / DK" },
  { code: "4", label: "4 · Medium / Worsted" },
  { code: "5", label: "5 · Bulky / Chunky" },
  { code: "6", label: "6 · Super Bulky" },
  { code: "7", label: "7 · Jumbo" },
];

export default function YarnBudgetCalculator() {
  const [unit, setUnit] = useState<"yards" | "meters">("yards");
  const [patternInputMode, setPatternInputMode] = useState<"total" | "skeins">("total");
  const [patternTotalLength, setPatternTotalLength] = useState(1450);
  const [patternSkeins, setPatternSkeins] = useState(7);
  const [patternLengthPerSkein, setPatternLengthPerSkein] = useState(210);
  const [cycWeight, setCycWeight] = useState("4");
  const [bufferPct, setBufferPct] = useState(10);

  // Gauge Swatch Calibration
  const [useGaugeSwatch, setUseGaugeSwatch] = useState(false);
  const [patternSts, setPatternSts] = useState(18);
  const [patternRows, setPatternRows] = useState(24);
  const [mySts, setMySts] = useState(19);
  const [myRows, setMyRows] = useState(25);

  const [candidates, setCandidates] = useState<CandidateYarn[]>(DEFAULT_CANDIDATES);
  const [region, setRegion] = useState<AmazonRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const toggleRegion = (next: AmazonRegion) => {
    setRegion(next);
    saveUserAmazonRegion(next);
  };

  const updateCandidate = (id: string, field: keyof CandidateYarn, val: string | number) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: val } : c))
    );
  };

  const results = useMemo(() => {
    const rawLength =
      patternInputMode === "total"
        ? Math.max(10, Number(patternTotalLength) || 0)
        : Math.max(1, Number(patternSkeins) || 0) * Math.max(10, Number(patternLengthPerSkein) || 0);

    const baseYards = unit === "meters" ? rawLength * 1.09361 : rawLength;

    let gaugeFactor = 1;
    if (useGaugeSwatch && patternSts > 0 && patternRows > 0 && mySts > 0 && myRows > 0) {
      // More stitches/rows per 4 inches increases fabric density and yarn consumed per square inch
      const stRatio = mySts / patternSts;
      const rowRatio = myRows / patternRows;
      gaugeFactor = Math.sqrt(stRatio * rowRatio);
    }

    const adjustedYards = Math.ceil(baseYards * gaugeFactor * (1 + bufferPct / 100));
    const adjustedMeters = Math.ceil(adjustedYards * 0.9144);

    const rows = candidates.map((c) => {
      const skeinYds = Math.max(10, Number(c.skeinYards) || 100);
      const price = Math.max(0, Number(c.pricePerSkein) || 0);
      const grams = Math.max(10, Number(c.skeinGrams) || 100);
      const exactSkeins = adjustedYards / skeinYds;
      const wholeSkeins = Math.ceil(exactSkeins);
      const purchasedYards = wholeSkeins * skeinYds;
      const leftoverYards = purchasedYards - adjustedYards;
      const totalCost = wholeSkeins * price;
      const costPer100Yds = (price / skeinYds) * 100;
      const totalGrams = wholeSkeins * grams;

      return {
        ...c,
        exactSkeins,
        wholeSkeins,
        purchasedYards,
        leftoverYards,
        totalCost,
        costPer100Yds,
        totalGrams,
      };
    });

    const minCost = Math.min(...rows.map((r) => r.totalCost));
    return {
      baseYards: Math.round(baseYards),
      gaugeFactor,
      adjustedYards,
      adjustedMeters,
      rows,
      minCost,
    };
  }, [
    unit,
    patternInputMode,
    patternTotalLength,
    patternSkeins,
    patternLengthPerSkein,
    bufferPct,
    useGaugeSwatch,
    patternSts,
    patternRows,
    mySts,
    myRows,
    candidates,
  ]);

  return (
    <section
      id="calculator"
      className="rounded-3xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F2EE] px-3 py-1 text-xs font-semibold text-[#2F6B55]">
            Interactive Substitution &amp; Cost Tool
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#1C2430] sm:text-3xl">
            Yarn Substitution, Whole-Skein &amp; Budget Calculator
          </h2>
          <p className="mt-1 text-sm text-[#526071]">
            Convert pattern yardage into exact whole skeins, calibrate with your blocked gauge
            swatch, and compare total brand cost side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-stone-200 bg-[#FAF7F2] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setUnit("yards")}
              className={`rounded-md px-3 py-1.5 font-semibold ${
                unit === "yards" ? "bg-[#1C2430] text-white" : "text-[#526071]"
              }`}
            >
              Yards (yd)
            </button>
            <button
              type="button"
              onClick={() => setUnit("meters")}
              className={`rounded-md px-3 py-1.5 font-semibold ${
                unit === "meters" ? "bg-[#1C2430] text-white" : "text-[#526071]"
              }`}
            >
              Meters (m)
            </button>
          </div>
          <div className="inline-flex rounded-lg border border-stone-200 bg-[#FAF7F2] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => toggleRegion("US")}
              className={`rounded-md px-2.5 py-1.5 font-semibold ${
                region === "US" ? "bg-[#B84A27] text-white" : "text-[#526071]"
              }`}
            >
              Amazon US
            </button>
            <button
              type="button"
              onClick={() => toggleRegion("ES")}
              className={`rounded-md px-2.5 py-1.5 font-semibold ${
                region === "ES" ? "bg-[#B84A27] text-white" : "text-[#526071]"
              }`}
            >
              Amazon ES
            </button>
          </div>
        </div>
      </div>

      {/* Step 1: Pattern Requirement Inputs */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-stone-200/80 bg-[#FAF7F2] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1C2430]">
              1. Pattern Yarn Requirement
            </h3>
            <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPatternInputMode("total")}
                className={`rounded px-2 py-1 font-semibold ${
                  patternInputMode === "total" ? "bg-[#2F6B55] text-white" : "text-[#526071]"
                }`}
              >
                Total {unit === "yards" ? "Yds" : "M"}
              </button>
              <button
                type="button"
                onClick={() => setPatternInputMode("skeins")}
                className={`rounded px-2 py-1 font-semibold ${
                  patternInputMode === "skeins" ? "bg-[#2F6B55] text-white" : "text-[#526071]"
                }`}
              >
                By Skeins
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            {patternInputMode === "total" ? (
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Total Pattern Requirement ({unit})
                </label>
                <input
                  type="number"
                  min={10}
                  max={50000}
                  value={patternTotalLength}
                  onChange={(e) => setPatternTotalLength(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1C2430] focus:border-[#B84A27] focus:outline-none"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Original Skeins
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={patternSkeins}
                    onChange={(e) => setPatternSkeins(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-[#1C2430]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {unit === "yards" ? "Yds" : "M"} / Original Skein
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={5000}
                    value={patternLengthPerSkein}
                    onChange={(e) => setPatternLengthPerSkein(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-[#1C2430]"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  CYC Yarn Weight
                </label>
                <select
                  value={cycWeight}
                  onChange={(e) => setCycWeight(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-[#1C2430]"
                >
                  {CYC_WEIGHTS.map((w) => (
                    <option key={w.code} value={w.code}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Safety Buffer ({bufferPct}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={5}
                  value={bufferPct}
                  onChange={(e) => setBufferPct(Number(e.target.value))}
                  className="mt-3 w-full accent-[#B84A27]"
                />
              </div>
            </div>

            {/* Gauge Swatch Calibration Toggle */}
            <div className="rounded-xl border border-stone-200 bg-white p-3.5">
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1C2430]">
                  Fine-Tune With Blocked Gauge Swatch
                </span>
                <input
                  type="checkbox"
                  checked={useGaugeSwatch}
                  onChange={(e) => setUseGaugeSwatch(e.target.checked)}
                  className="h-4 w-4 accent-[#2F6B55]"
                />
              </label>
              {useGaugeSwatch && (
                <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-stone-100 pt-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#526071]">
                      Pattern Sts / 4&quot;
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={50}
                      step={0.5}
                      value={patternSts}
                      onChange={(e) => setPatternSts(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#526071]">
                      Your Swatch Sts / 4&quot;
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={50}
                      step={0.5}
                      value={mySts}
                      onChange={(e) => setMySts(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#526071]">
                      Pattern Rows / 4&quot;
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={70}
                      step={0.5}
                      value={patternRows}
                      onChange={(e) => setPatternRows(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#526071]">
                      Your Swatch Rows / 4&quot;
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={70}
                      step={0.5}
                      value={myRows}
                      onChange={(e) => setMyRows(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[#1C2430] p-4 text-white">
              <div className="text-[11px] uppercase tracking-wider text-stone-300">
                Adjusted Total Yarn Needed (Incl. {bufferPct}% Buffer)
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-[#F4D35E]">
                  {results.adjustedYards.toLocaleString()} yds
                </span>
                <span className="text-xs text-stone-300">
                  ({results.adjustedMeters.toLocaleString()} m)
                </span>
              </div>
              {useGaugeSwatch && (
                <div className="mt-1 text-[11px] text-emerald-300">
                  Gauge calibration multiplier: {results.gaugeFactor.toFixed(2)}x vs. pattern spec
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 2: Multi-Brand Substitute Comparison */}
        <div className="lg:col-span-7">
          <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1C2430]">
            2. Compare Substitute Yarns &amp; Total Whole-Skein Budget
          </h3>
          <p className="mt-1 text-xs text-[#526071]">
            Edit skein length (yards) and price per skein below to compare brands with different
            put-ups. Skein counts always round up to whole skeins.
          </p>

          <div className="mt-4 space-y-3.5">
            {results.rows.map((row) => {
              const isCheapest = row.totalCost === results.minCost;
              const amazonUrl = buildAmazonSearchUrl(
                region === "ES" ? row.amazonQueryES : row.amazonQueryUS,
                region
              );
              return (
                <div
                  key={row.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isCheapest
                      ? "border-[#2F6B55] bg-[#E8F2EE]/40"
                      : "border-stone-200 bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) => updateCandidate(row.id, "label", e.target.value)}
                      aria-label="Substitute yarn name"
                      className="min-w-[210px] flex-1 bg-transparent font-display text-sm font-bold text-[#1C2430] focus:outline-none"
                    />
                    {isCheapest && (
                      <span className="rounded-full bg-[#2F6B55] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Lowest Project Cost
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#526071]">Yds / Skein</label>
                      <input
                        type="number"
                        min={10}
                        max={5000}
                        value={row.skeinYards}
                        onChange={(e) =>
                          updateCandidate(row.id, "skeinYards", Number(e.target.value))
                        }
                        className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526071]">Grams / Skein</label>
                      <input
                        type="number"
                        min={10}
                        max={2000}
                        value={row.skeinGrams}
                        onChange={(e) =>
                          updateCandidate(row.id, "skeinGrams", Number(e.target.value))
                        }
                        className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526071]">Price / Skein ($)</label>
                      <input
                        type="number"
                        min={0.5}
                        max={200}
                        step={0.25}
                        value={row.pricePerSkein}
                        onChange={(e) =>
                          updateCandidate(row.id, "pricePerSkein", Number(e.target.value))
                        }
                        className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 pt-3 text-xs">
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        <strong className="text-[#1C2430]">{row.wholeSkeins} skeins</strong>{" "}
                        <span className="text-[#526071]">({row.exactSkeins.toFixed(2)} exact)</span>
                      </span>
                      <span>
                        Total:{" "}
                        <strong className="text-[#B84A27]">${row.totalCost.toFixed(2)}</strong>
                      </span>
                      <span className="text-[#526071]">
                        ${row.costPer100Yds.toFixed(2)} / 100 yds
                      </span>
                      <span className="text-[#526071]">
                        +{row.leftoverYards} yds spare ({row.totalGrams}g)
                      </span>
                    </div>

                    <a
                      href={amazonUrl}
                      target="_blank"
                      rel="nofollow sponsored"
                      className="rounded-lg bg-[#1C2430] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B84A27] transition-colors"
                    >
                      Compare on {region === "ES" ? "Amazon.es" : "Amazon.com"} →
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
