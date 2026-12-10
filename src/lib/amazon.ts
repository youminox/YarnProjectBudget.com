import { AMAZON_TAG_ES, AMAZON_TAG_US } from "./constants";

export type AmazonRegion = "US" | "ES";

export interface AmazonProductPreset {
  id: string;
  cluster: string;
  badge: string;
  title: string;
  subtitle: string;
  specs: string;
  priceRange: string;
  queryUS: string;
  queryES: string;
}

export function detectUserAmazonRegion(): AmazonRegion {
  if (typeof window === "undefined") return "US";
  try {
    const saved = localStorage.getItem("ypb_amazon_region");
    if (saved === "ES" || saved === "US") return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Europe/Madrid" || tz === "Atlantic/Canary" || tz === "Africa/Ceuta") {
      return "ES";
    }
    const lang = (navigator.language || "").toLowerCase();
    if (lang === "es-es") return "ES";
  } catch {
    // ignore
  }
  return "US";
}

export function saveUserAmazonRegion(region: AmazonRegion): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ypb_amazon_region", region);
  } catch {
    // ignore
  }
}

export function getAmazonTag(region: AmazonRegion): string {
  return region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
}

export function getAmazonDomain(region: AmazonRegion): string {
  return region === "ES" ? "amazon.es" : "amazon.com";
}

export function buildAmazonSearchUrl(query: string, region: AmazonRegion = "US"): string {
  const domain = getAmazonDomain(region);
  const tag = getAmazonTag(region);
  return `https://www.${domain}/s?k=${encodeURIComponent(query)}&tag=${tag}`;
}

export const AMAZON_PRODUCT_CATALOG: AmazonProductPreset[] = [
  // Cluster 1: Yarn Substitution & Conversion
  {
    id: "lion-brand-wool-ease",
    cluster: "yarn-substitution-conversion",
    badge: "Best Wool-Blend Swap",
    title: "Lion Brand Wool-Ease Worsted Yarn (197 yds / 85g Multi-Pack)",
    subtitle: "80% acrylic / 20% wool worsted yarn with balanced elasticity for easy pattern swaps.",
    specs: "CYC #4 Worsted · 197 yds/skein · US 8 (5mm) · Machine washable",
    priceRange: "$14–$24 (3-pack)",
    queryUS: "Lion Brand Wool-Ease worsted weight yarn 3 pack",
    queryES: "Lion Brand Wool-Ease lana acrilica ovillos tejer",
  },
  {
    id: "caron-one-pound",
    cluster: "yarn-substitution-conversion",
    badge: "Lowest Cost / 100 Yds",
    title: "Caron One Pound Worsted Weight Yarn (812 yds / 454g)",
    subtitle: "Replaces four standard 200-yard skeins in one dye-lot-consistent jumbo put-up.",
    specs: "CYC #4 Worsted · 812 yds/skein · 100% Acrylic · Zero dye-lot joins",
    priceRange: "$11–$14",
    queryUS: "Caron One Pound worsted weight yarn 812 yards",
    queryES: "ovillo lana acrilica 450g gran formato tejer crochet",
  },
  // Cluster 2: Gauge Swatch Calibration
  {
    id: "digital-gram-scale-01g",
    cluster: "gauge-swatch-calibration",
    badge: "Swatch Weight Math",
    title: "0.1g Precision Digital Yarn & Fiber Gram Scale (500g–3000g)",
    subtitle: "Weigh blocked 4x4-inch swatches to calculate remaining skeins to the exact gram.",
    specs: "0.1g resolution · Grams/oz toggle · Tare function · Stainless platform",
    priceRange: "$12–$22",
    queryUS: "0.1g precision digital gram scale yarn knitting",
    queryES: "bascula digital precision 0.1g gramos costura lana",
  },
  {
    id: "blocking-mats-gauge-ruler",
    cluster: "gauge-swatch-calibration",
    badge: "Blocking & Gauge Kit",
    title: "Interlocking Foam Blocking Mats with Grid, T-Pins & Gauge Ruler",
    subtitle: "Pin swatches flat to 1-inch grid lines so stitch and row counts reflect blocked drape.",
    specs: "9 gridded 12x12\" mats · 100 rust-proof T-pins · Inch/cm swatch frame",
    priceRange: "$24–$38",
    queryUS: "knitting blocking mats with grid lines T-pins gauge ruler",
    queryES: "tapetes bloqueo punto espuma cuadricula alfileres T",
  },
  // Cluster 3: Garment Yardage Estimator
  {
    id: "superwash-merino-dk",
    cluster: "garment-yardage-estimator",
    badge: "Sweater Favorite",
    title: "100% Superwash Merino Wool DK / Worsted Yarn Bundles",
    subtitle: "Soft, next-to-skin wool with crisp stitch memory for raglans, cardigans, and hats.",
    specs: "CYC #3 DK / #4 Worsted · 218–245 yds/100g · Washable merino",
    priceRange: "$10–$16 / 100g",
    queryUS: "100% superwash merino wool DK worsted yarn 100g",
    queryES: "lana merino 100 superwash ovillos 100g tejer jerseis",
  },
  {
    id: "patons-kroy-sock",
    cluster: "garment-yardage-estimator",
    badge: "Durable Sock Yarn",
    title: "Patons Kroy Socks 75% Washable Wool / 25% Nylon Fingering Yarn",
    subtitle: "High-twist 4-ply sock yarn built to withstand heel wear without stretching out.",
    specs: "CYC #1 Super Fine · 166 yds/50g · 2 skeins per adult pair",
    priceRange: "$15–$22 (3-pack)",
    queryUS: "Patons Kroy Socks wool nylon fingering yarn",
    queryES: "lana calcetines 75 lana 25 poliamida ovillo 50g",
  },
  // Cluster 4: Blanket & Home Yardage
  {
    id: "bernat-blanket-chenille",
    cluster: "blanket-home-yardage",
    badge: "Chunky Blanket Pick",
    title: "Bernat Blanket Super Bulky Chenille Yarn (220 yds / 300g, 2-Pack)",
    subtitle: "Plush #6 super bulky put-up that finishes a 50x60-inch throw in 5 to 6 skeins.",
    specs: "CYC #6 Super Bulky · 220 yds/300g · US 11 (8mm) · OEKO-TEX certified",
    priceRange: "$21–$28 (2-pack)",
    queryUS: "Bernat Blanket yarn 300g 2 pack super bulky",
    queryES: "lana chenilla gruesa mantas 300g ovillo gigante",
  },
  {
    id: "lily-sugar-cream-cone",
    cluster: "blanket-home-yardage",
    badge: "Home Decor Cone",
    title: "Lily Sugar'n Cream 100% Cotton Yarn Cone (706 yds / 400g)",
    subtitle: "Absorbent worsted cotton cone eliminates constant joins on throws, rugs, and dishcloths.",
    specs: "CYC #4 Worsted Cotton · 706 yds/400g · Machine washable",
    priceRange: "$13–$18",
    queryUS: "Lily Sugar n Cream cotton yarn cone 14 oz 706 yards",
    queryES: "cono hilo algodon 100 grueso 400g crochet hogar",
  },
  // Cluster 5: Stitch Yarn Consumption
  {
    id: "lion-brand-24-7-cotton",
    cluster: "stitch-yarn-consumption",
    badge: "Crisp Stitch Definition",
    title: "Lion Brand 24/7 Mercerized Cotton Worsted Yarn (186 yds / 100g)",
    subtitle: "Chainette-style mercerized cotton prevents splitting on cables, bobbles, and crochet.",
    specs: "CYC #4 Worsted · 186 yds/100g · Zero halo · High stitch clarity",
    priceRange: "$18–$26 (3-pack)",
    queryUS: "Lion Brand 24/7 Cotton mercerized worsted yarn pack",
    queryES: "hilo algodon mercerizado crochet grosor medio 100g",
  },
  {
    id: "red-heart-super-saver",
    cluster: "stitch-yarn-consumption",
    badge: "Colorwork & Cables",
    title: "Red Heart Super Saver Worsted Acrylic Yarn (364 yds / 198g)",
    subtitle: "Structured worsted twist holds cable relief and waffle texture across 100+ colorways.",
    specs: "CYC #4 Worsted · 364 yds/198g · No-dye-lot solids · Budget staple",
    priceRange: "$12–$19 (3-pack)",
    queryUS: "Red Heart Super Saver worsted yarn 364 yards 3 pack",
    queryES: "ovillos lana acrilica 200g colores surtidos crochet",
  },
  // Cluster 6: Project Cost Budgeting
  {
    id: "bulk-acrylic-value-pack",
    cluster: "project-cost-budgeting",
    badge: "Bulk Project Saver",
    title: "Multi-Skein Value Yarn Bundles & 1-Pound Cone Packs",
    subtitle: "Cut per-100-yard project costs by 35–50% on blankets, charity knits, and market prep.",
    specs: "1,500–2,500+ total yards per bundle · Matched lots · Washable",
    priceRange: "$22–$39",
    queryUS: "bulk worsted weight yarn value pack skeins knitting crochet",
    queryES: "pack ahorro ovillos lana tejer crochet lote grande",
  },
  // Cluster 7: Needles & Hooks
  {
    id: "chiaogoo-twist-red-lace",
    cluster: "needles-hooks-sizing",
    badge: "Top Steel Interchangeables",
    title: "ChiaoGoo Twist Red Lace Stainless Steel Interchangeable Set",
    subtitle: "Kink-free multi-strand steel cables and smooth joins keep gauge consistent across projects.",
    specs: "US 2–15 tips · Memory-free red cables · Surgical stainless steel",
    priceRange: "$115–$185",
    queryUS: "ChiaoGoo Twist Red Lace interchangeable knitting needle set",
    queryES: "set agujas circulares intercambiables acero inoxidable tejer",
  },
  {
    id: "clover-amour-crochet-set",
    cluster: "needles-hooks-sizing",
    badge: "Top Ergonomic Hooks",
    title: "Clover Amour Ergonomic Crochet Hook Set (10 Sizes, 2.25–6.0mm)",
    subtitle: "Tapered matte-aluminum heads glide effortlessly through wool, acrylic, and cotton.",
    specs: "Sizes B/2.25mm to J/6.0mm · Soft elastomer grips · Color-coded",
    priceRange: "$45–$68",
    queryUS: "Clover Amour crochet hook set 10 sizes ergonomic",
    queryES: "Clover Amour set ganchillos ergonomicos crochet",
  },
  // Cluster 8: Winders & Swifts
  {
    id: "stanwood-10oz-winder",
    cluster: "winders-swifts-accessories",
    badge: "Heavy-Duty 10 oz Winder",
    title: "Stanwood Needlecraft Large Metal 10 oz Yarn Ball Winder",
    subtitle: "Winds full 100g–280g hanks into neat center-pull cakes without snapping plastic gears.",
    specs: "10 oz (283g) capacity · Reinforced metal frame · Table clamp",
    priceRange: "$72–$89",
    queryUS: "Stanwood Needlecraft large metal yarn ball winder 10 oz",
    queryES: "ovilladora lana metal gran capacidad bobinadora manual",
  },
  {
    id: "umbrella-yarn-swift",
    cluster: "winders-swifts-accessories",
    badge: "Tangle-Free Hank Winding",
    title: "Birch Wood Umbrella Yarn Swift & Center-Pull Winder Combo",
    subtitle: "Holds 1.5–2 meter hanks under light, even tension so yardage never stretches.",
    specs: "Solid wood ribs · 360° smooth rotation · Folds flat for storage",
    priceRange: "$34–$58",
    queryUS: "wooden umbrella yarn swift for winding hanks",
    queryES: "devanadora paraguas madera madejas lana ovilladora",
  },
];

export function getProductsForCluster(cluster: string, focus?: string, limit = 3): AmazonProductPreset[] {
  const exact = AMAZON_PRODUCT_CATALOG.filter((p) => p.cluster === cluster);
  if (exact.length >= limit) return exact.slice(0, limit);
  const rest = AMAZON_PRODUCT_CATALOG.filter((p) => p.cluster !== cluster);
  const combined = [...exact, ...rest];
  if (focus) {
    const f = focus.toLowerCase();
    combined.sort((a, b) => {
      const aHit = a.title.toLowerCase().includes(f) || a.subtitle.toLowerCase().includes(f) ? 1 : 0;
      const bHit = b.title.toLowerCase().includes(f) || b.subtitle.toLowerCase().includes(f) ? 1 : 0;
      return bHit - aHit;
    });
  }
  return combined.slice(0, limit);
}
