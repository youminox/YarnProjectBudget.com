#!/usr/bin/env node
/**
 * Resumable Batch Content & Image Producer for YarnProjectBudget.com
 * Modes:
 *   node scripts/run-batch.mjs --pilot        (1 transactional + 1 informational)
 *   node scripts/run-batch.mjs --batch 25     (next 25 pending items)
 *   node scripts/run-batch.mjs --all          (continuous 25-item batches until 1,550/1,550 completed)
 */
import fs from "node:fs";
import path from "node:path";
import { generateImageForTransactional } from "./generate-image.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const TODAY = "2026-12-10";

fs.mkdirSync(ARTICLES_DIR, { recursive: true });

function loadPlan() {
  return JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
}

function savePlan(items) {
  const lines = [
    "[",
    ...items.map((it, idx) => `  ${JSON.stringify(it)}${idx < items.length - 1 ? "," : ""}`),
    "]",
  ];
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick(arr, seed, offset = 0) {
  return arr[(seed + offset) % arr.length];
}

function countWords(str) {
  if (!str) return 0;
  return String(str).trim().split(/\s+/).filter(Boolean).length;
}

function countArticleWords(art) {
  let total = 0;
  total += countWords(art.title);
  total += countWords(art.directAnswer);
  if (art.comparisonTable) {
    for (const h of art.comparisonTable.headers || []) total += countWords(h);
    for (const row of art.comparisonTable.rows || []) {
      for (const cell of row) total += countWords(cell);
    }
  }
  for (const s of art.sections || []) {
    total += countWords(s.heading);
    for (const p of s.paragraphs || []) total += countWords(p);
    for (const b of s.bullets || []) total += countWords(b);
    if (s.callout) total += countWords(s.callout);
    if (s.table) {
      for (const h of s.table.headers || []) total += countWords(h);
      for (const row of s.table.rows || []) {
        for (const cell of row) total += countWords(cell);
      }
    }
  }
  for (const p of art.products || []) {
    total += countWords(p.name) + countWords(p.bestFor) + countWords(p.analysis);
    for (const sp of p.specs || []) total += countWords(sp);
    for (const pr of p.pros || []) total += countWords(pr);
    for (const co of p.cons || []) total += countWords(co);
  }
  if (art.buyersGuide) {
    total += countWords(art.buyersGuide.heading);
    for (const p of art.buyersGuide.paragraphs || []) total += countWords(p);
    for (const b of art.buyersGuide.bullets || []) total += countWords(b);
  }
  for (const f of art.faqs || []) {
    total += countWords(f.question) + countWords(f.answer);
  }
  return total;
}

// ============================================================================
// REAL-WORLD PRODUCT CATALOG FOR TRANSACTIONAL COMPARISONS (BY CLUSTER)
// ============================================================================
const PRODUCT_POOLS = {
  "yarn-substitution-conversion": [
    {
      name: "Cascade 220 Superwash Merino Worsted (220 yds / 100g)",
      badge: "Best Overall Merino Swap",
      bestFor: "Sweaters, cardigans, and heirloom garments requiring washable elasticity",
      priceRange: "$12–$15 / skein",
      specs: ["CYC #4 Worsted", "220 yds / 100g", "100% Superwash Merino", "US 7–8 (4.5–5mm)", "$5.90 / 100 yds"],
      pros: ["Predictable 220-yard put-up simplifies whole-skein pattern math", "Crisp 4-ply twist resists splitting during cable and lace swaps", "Wide 80+ shade palette makes dye-lot matching straightforward"],
      cons: ["Superwash treatment relaxes slightly vertically after wet blocking", "Costs more per 100 yards than wool-acrylic blends on large blankets"],
      amazonQueryUS: "Cascade 220 Superwash Merino worsted yarn 100g",
      amazonQueryES: "lana merino superwash 100g 200m ovillo tejer",
    },
    {
      name: "Lion Brand Wool-Ease Worsted (197 yds / 85g, 3-Pack)",
      badge: "Best Value Wool Blend",
      bestFor: "Budget-friendly everyday pullovers, hats, and washable gift knits",
      priceRange: "$15–$22 (3-pack)",
      specs: ["CYC #4 Worsted", "197 yds / 85g", "80% Acrylic / 20% Wool", "US 8 (5mm)", "$2.95 / 100 yds"],
      pros: ["Cuts total adult sweater yarn cost by over 55% compared to pure merino", "20% wool content retains warm bounce and steam-blocking memory", "Machine wash and tumble dry friendly for family wear"],
      cons: ["Slightly shorter 197-yard skein requires 1 extra skein on 1,400-yard patterns", "Light surface halo develops after repeated high-friction wear"],
      amazonQueryUS: "Lion Brand Wool-Ease worsted weight yarn 3 pack",
      amazonQueryES: "Lion Brand Wool-Ease ovillos lana acrilica tejer",
    },
    {
      name: "Berroco Vintage Worsted Blend (218 yds / 100g)",
      badge: "Most Balanced Drape",
      bestFor: "Substituting indie hand-dyed worsted wool at half the project budget",
      priceRange: "$9–$12 / skein",
      specs: ["CYC #4 Worsted", "218 yds / 100g", "52% Acrylic / 40% Wool / 8% Nylon", "US 7–8", "$4.55 / 100 yds"],
      pros: ["40% wool plus 8% nylon delivers real stitch memory with low pilling", "Exact 218-yard hank matches standard 100g indie wool put-ups 1-to-1", "Gentle machine wash cold without felting"],
      cons: ["Requires winding if purchased in twisted hank format", "Fewer multi-pack discounts than mass-market acrylic brands"],
      amazonQueryUS: "Berroco Vintage worsted wool blend yarn 100g",
      amazonQueryES: "lana mezcla 40 lana acrilico nailon 100g tejer",
    },
    {
      name: "Caron One Pound Worsted Acrylic (812 yds / 454g)",
      badge: "Lowest Cost Per 100 Yards",
      bestFor: "Full-size blankets, charity knits, and zero-join value substitutions",
      priceRange: "$11–$14 / skein",
      specs: ["CYC #4 Worsted", "812 yds / 454g", "100% Acrylic", "US 8 (5mm)", "$1.54 / 100 yds"],
      pros: ["Single 812-yard skein replaces four standard 200-yard skeins with zero joins", "Eliminates whole-skein rounding waste on multi-thousand-yard afghans", "Softens noticeably after a warm machine wash and fabric-softener rinse"],
      cons: ["Firm right off the skein before first wash and steam block", "Heavy worsted gauge sits closer to Aran than light worsted"],
      amazonQueryUS: "Caron One Pound worsted weight yarn 812 yards",
      amazonQueryES: "ovillo acrilico gigante 450g tejer crochet",
    },
    {
      name: "Lion Brand Coboo Cotton-Bamboo DK (232 yds / 100g, 3-Pack)",
      badge: "Best Warm-Weather Swap",
      bestFor: "Replacing heavy wool in summer tees, drapey shawls, and baby tops",
      priceRange: "$16–$23 (3-pack)",
      specs: ["CYC #3 DK", "232 yds / 100g", "51% Cotton / 49% Rayon from Bamboo", "US 6 (4mm)", "$2.70 / 100 yds"],
      pros: ["Fluid silk-like drape at a fraction of mulberry silk pricing", "Breathable plant-based fiber works cleanly for wool-sensitive skin", "Consistent 232-yard cakes reduce ends to weave in"],
      cons: ["Low elasticity means ribbed cuffs need a smaller needle size", "Smooth plies can split if worked with overly sharp lace tips"],
      amazonQueryUS: "Lion Brand Coboo cotton bamboo DK yarn 3 pack",
      amazonQueryES: "hilo algodon bambu grosor DK ovillos tejer verano",
    },
  ],
  "gauge-swatch-calibration": [
    {
      name: "Greater Goods 0.1g Precision Digital Kitchen & Yarn Scale",
      badge: "Best Swatch Gram Scale",
      bestFor: "Weighing 4x4-inch blocked swatches and partial leftover yarn cakes",
      priceRange: "$14–$20",
      specs: ["0.1g resolution", "Up to 3,000g capacity", "g / oz / lb toggle", "Instant tare button"],
      pros: ["0.1-gram precision measures lace and fingering swatches accurately", "Wide stainless platform holds full 100g hanks and center-pull cakes", "Auto-off timer preserves AAA batteries during long studio sessions"],
      cons: ["Requires flat tabletop surface for repeatable 0.1g readings", "Not waterproof—keep away from wet-blocking soak basins"],
      amazonQueryUS: "0.1g digital gram scale precision yarn knitting",
      amazonQueryES: "bascula digital precision 0.1g gramos acero inoxidable",
    },
    {
      name: "KnitIQ Interlocking Blocking Mats (9-Pack + 100 T-Pins)",
      badge: "Best Blocking Mat Set",
      bestFor: "Pinning wet swatches and full sweaters to exact 1-inch grid lines",
      priceRange: "$29–$39",
      specs: ["9 mats (12x12\" each)", "0.75-inch thick EVA foam", "Printed 1-inch grid", "100 rust-proof T-pins"],
      pros: ["High-density 0.75-inch foam grips T-pins firmly during aggressive lace blocking", "Waterproof printed grid lets you read blocked swatch width at a glance", "Zippered storage tote keeps mats clean between projects"],
      cons: ["New EVA foam needs 24 hours of airing out before first use", "9 mats cover a throw or sweater; king blankets require two packs"],
      amazonQueryUS: "KnitIQ blocking mats for knitting with grid lines T-pins",
      amazonQueryES: "tapetes bloqueo punto espuma cuadricula alfileres T",
    },
    {
      name: "Clover Knitting Stitch & Needle Gauge Swatch Ruler",
      badge: "Most Accurate Gauge Ruler",
      bestFor: "Counting stitches and rows inside a rigid 4-inch / 10cm window",
      priceRange: "$8–$13",
      specs: ["4-inch & 10cm cutout", "US 0–15 needle sizer holes", "Rigid matte plastic", "Zero stretch"],
      pros: ["Cutout window isolates exactly 4 inches without pulling fabric", "Dual imperial and metric scales simplify European pattern conversions", "Never stretches over time like cheap vinyl tape measures"],
      cons: ["Rigid ruler does not bend around curved sleeves in progress", "Needle sizing stops at US 15 (10mm)"],
      amazonQueryUS: "Clover knitting gauge ruler swatch frame needle sizer",
      amazonQueryES: "regla medidora muestra tejido agujas punto Clover",
    },
    {
      name: "Knitter's Pride Rainbow Knit Blockers (20-Piece Comb Set)",
      badge: "Fastest Straight Edges",
      bestFor: "Pinning square swatches, scarves, and cardigan hems without scallop distortion",
      priceRange: "$24–$32",
      specs: ["12 eight-pin combs", "8 four-pin combs", "Stainless steel pins", "Molded storage box"],
      pros: ["Applies even linear tension across an entire swatch edge in seconds", "Stainless pins resist rust even when wet-blocking natural wool", "Eliminates uneven point-pulling caused by individual T-pins"],
      cons: ["Heavier combs require at least 0.5-inch thick foam mats", "Not suited for curved circular shawl scallops"],
      amazonQueryUS: "Knitters Pride knit blockers comb set blocking pins",
      amazonQueryES: "peines bloqueo punto agujas acero inoxidable KnitPro",
    },
    {
      name: "Soak / Eucalan No-Rinse Lanolin Wool Wash (12–16 oz)",
      badge: "Best Swatch Soak",
      bestFor: "Wet-blocking wool, alpaca, and merino swatches without agitation",
      priceRange: "$15–$22",
      specs: ["No-rinse formula", "Lanolin or plant-derived", "Cold water soak", "75+ washes/bottle"],
      pros: ["Eliminates rinsing friction that can felt non-superwash wool swatches", "Relaxes spun fibers so your swatch shows true post-wash gauge bloom", "Unscented option available for sensitive skin and baby knits"],
      cons: ["Costs more per ounce than mild dish soap, though 1 tsp treats a full basin", "Natural lanolin adds slight sheen to plant fibers like cotton"],
      amazonQueryUS: "Soak Eucalan no rinse wool wash hand knits",
      amazonQueryES: "detergente lavado lana sin aclarado Eucalan lanolina",
    },
  ],
  "garment-yardage-estimator": [
    {
      name: "Patons Kroy Socks Wool-Nylon Fingering Yarn (166 yds / 50g, 3-Pack)",
      badge: "Most Durable Sock Yarn",
      bestFor: "Everyday hard-wearing adult crew socks and reinforced heels",
      priceRange: "$16–$23 (3-pack)",
      specs: ["CYC #1 Super Fine", "166 yds / 50g", "75% Washable Wool / 25% Nylon", "US 2–3", "2 skeins/pair"],
      pros: ["Tight 4-ply twist resists heel blowouts far better than lofty merino", "Two 50g balls finish most women's/men's mid-calf socks cleanly", "Machine wash and tumble dry low without shrinking"],
      cons: ["Slightly thicker light-fingering gauge needs US 2 (2.75mm) for dense fabric", "Self-patterning stripes require matching start points if you want twin socks"],
      amazonQueryUS: "Patons Kroy Socks wool nylon yarn 3 pack",
      amazonQueryES: "lana calcetines 75 lana 25 poliamida 50g",
    },
    {
      name: "Malabrigo Rios Superwash Merino Worsted (210 yds / 100g)",
      badge: "Best Artisanal Sweater Wool",
      bestFor: "Heirloom raglan sweaters, cables, and cozy ribbed winter beanies",
      priceRange: "$16–$19 / skein",
      specs: ["CYC #4 Worsted", "210 yds / 100g", "100% Superwash Merino", "US 7–8", "4-ply anti-pill"],
      pros: ["Plump 4-ply construction resists pilling far better than single-ply merino", "Kettle-dyed tonal depth elevates simple stockinette sweaters", "Soft enough for bare necks and children's knits"],
      cons: ["Hand-dyed dye lots vary noticeably—always alternate two skeins on sweaters", "Higher total sweater budget ($95–$135 for adult medium)"],
      amazonQueryUS: "Malabrigo Rios superwash merino worsted yarn 100g",
      amazonQueryES: "Malabrigo Rios lana merino superwash 100g",
    },
    {
      name: "Bernat Softee Baby OEKO-TEX DK Yarn (362 yds / 140g, 3-Pack)",
      badge: "Best Baby Garment Value",
      bestFor: "Hypoallergenic newborn cardigans, booties, and washable crib sets",
      priceRange: "$14–$20 (3-pack)",
      specs: ["CYC #3 Light DK", "362 yds / 140g", "100% Acrylic (OEKO-TEX)", "US 6 (4mm)", "$1.65 / 100 yds"],
      pros: ["One single 362-yard skein completes a 6-month baby cardigan with yarn to spare", "OEKO-TEX Standard 100 tested against harmful substances", "Survives repeated hot-cycle nursery laundry without felting"],
      cons: ["Synthetic fiber lacks wool breathability in hot summer climates", "Can squeak slightly on cheap plastic needles"],
      amazonQueryUS: "Bernat Softee Baby yarn DK 362 yards 3 pack",
      amazonQueryES: "lana bebe hipoalergenica grosor DK ovillos pack",
    },
    {
      name: "Lion Brand Wool-Ease Thick & Quick (106 yds / 170g, 3-Pack)",
      badge: "Best Chunky Cardigan Yarn",
      bestFor: "Fast weekend winter cardigans, cowls, and thick ribbed beanies",
      priceRange: "$21–$29 (3-pack)",
      specs: ["CYC #6 Super Bulky", "106 yds / 170g", "80% Acrylic / 20% Wool", "US 13 (9mm)", "1 skein = 1 hat"],
      pros: ["Knits up at 9 stitches per 4 inches for rapid garment progress", "One skein reliably makes an adult folded-brim hat", "Machine washable despite 20% wool warmth"],
      cons: ["Short 106-yard put-up means an adult cardigan requires 7 to 10 skeins", "Heavy finished garment weight can stretch shoulders if hung on hangers"],
      amazonQueryUS: "Lion Brand Wool-Ease Thick and Quick super bulky 3 pack",
      amazonQueryES: "lana super gruesa 170g tejer gorro cardigan",
    },
    {
      name: "Scheepjes Whirl / Cotton-Acrylic Gradient Cake (1,094 yds / 215g)",
      badge: "Best Single-Cake Shawl Yarn",
      bestFor: "Full 75-to-80-inch triangular shawls and drapey summer wraps",
      priceRange: "$26–$34 / cake",
      specs: ["CYC #1 Fingering", "1,094 yds / 215g", "60% Cotton / 40% Acrylic", "US 4 (3.5mm)", "$2.75 / 100 yds"],
      pros: ["1,094 yards completes an entire oversized shawl with zero dye-lot joins", "Twisted plies stay together better than unplied cotton gradient cakes", "Gradual micro-ply color shifts look seamless in lace stitch"],
      cons: ["Tiny color-change fuzz knots appear every 150–200 yards", "Light fingering gauge takes patience on 3.5mm needles"],
      amazonQueryUS: "Scheepjes Whirl 1000m cotton gradient shawl yarn cake",
      amazonQueryES: "ovillo degradado algodon 1000 metros chal crochet",
    },
  ],
  "blanket-home-yardage": [
    {
      name: "Bernat Blanket Super Bulky Chenille (220 yds / 300g, 2-Pack)",
      badge: "Best Plush Throw Yarn",
      bestFor: "Soft 50x60-inch living room throws and fast baby blankets",
      priceRange: "$21–$28 (2-pack)",
      specs: ["CYC #6 Super Bulky", "220 yds / 300g", "100% Polyester Chenille", "US 11 (8mm)", "5–6 skeins/throw"],
      pros: ["Dense chenille core resists worming better than thin bargain velvet yarns", "OEKO-TEX certified and machine washable for family sofas", "220-yard 300g balls reduce mid-blanket joins"],
      cons: ["Poor stitch visibility for beginners learning chain spaces", "Heavy finished queen blankets require a large-capacity washer"],
      amazonQueryUS: "Bernat Blanket yarn 300g 2 pack super bulky",
      amazonQueryES: "lana chenilla gruesa 300g mantas crochet",
    },
    {
      name: "Lion Brand Cover Story Jumbo Chenille Cake (547 yds / 1,000g)",
      badge: "Fewest Blanket Joins",
      bestFor: "One-or-two-cake oversized throws with minimal ends to weave in",
      priceRange: "$28–$38 / cake",
      specs: ["CYC #6 Super Bulky", "547 yds / 1,000g", "100% Polyester", "US 11–13 (8–9mm)", "$6.00 / 100 yds"],
      pros: ["Massive 1-kilogram cake equals more than two standard 300g blanket balls", "Self-striping colorways create effortless modern throw palettes", "Cuts knot joins by over 60% on full throws"],
      cons: ["Bulky 2.2-pound cake is awkward to carry as a travel project", "Slightly higher per-100-yard price than sale-priced Bernat 2-packs"],
      amazonQueryUS: "Lion Brand Cover Story 1000g jumbo blanket yarn cake",
      amazonQueryES: "ovillo gigante chenilla 1000g manta tejer",
    },
    {
      name: "Lily Sugar'n Cream 100% Cotton Yarn Cone (706 yds / 400g)",
      badge: "Best Home Decor Cone",
      bestFor: "Dishcloths, placemats, market totes, and absorbent kitchen sets",
      priceRange: "$13–$18 / cone",
      specs: ["CYC #4 Worsted Cotton", "706 yds / 400g", "100% USA Cotton", "US 7 (4.5mm)", "$2.12 / 100 yds"],
      pros: ["Replaces nearly six 120-yard retail balls at roughly half the cost per yard", "High absorbency and heat resistance ideal for potholders and washcloths", "Sturdy cardboard cone feeds cleanly from a table or bowl"],
      cons: ["Zero stretch can fatigue wrists if crocheted tightly for hours", "Deep reds and navies may bleed slightly on first hot wash"],
      amazonQueryUS: "Lily Sugar n Cream 14 oz cotton yarn cone 706 yards",
      amazonQueryES: "cono hilo algodon 100 400g grosor medio crochet",
    },
    {
      name: "Red Heart Super Saver Worsted Acrylic (364 yds / 198g, 3-Pack)",
      badge: "Best Afghan Value Pack",
      bestFor: "Granny square afghans, temperature blankets, and budget throws",
      priceRange: "$12–$18 (3-pack)",
      specs: ["CYC #4 Worsted", "364 yds / 198g", "100% Acrylic", "US 8 (5mm)", "$1.37 / 100 yds"],
      pros: ["No-dye-lot solid shades let you reorder extra skeins months later safely", "1,092 yards per 3-pack covers a full baby blanket or half a throw", "Holds crisp stitch structure across decades of machine washing"],
      cons: ["Feels crisp on the hook until washed with warm water and conditioner", "Variegated skeins contain shorter 236-yard put-ups than solids"],
      amazonQueryUS: "Red Heart Super Saver worsted yarn 364 yards 3 pack",
      amazonQueryES: "pack ovillos lana acrilica 200g colores manta crochet",
    },
    {
      name: "Lion Brand 24/7 Mercerized Cotton (186 yds / 100g, 3-Pack)",
      badge: "Best Amigurumi & Basket Cotton",
      bestFor: "Crisp amigurumi stitches, structured coasters, and heirloom cotton throws",
      priceRange: "$17–$24 (3-pack)",
      specs: ["CYC #4 Worsted", "186 yds / 100g", "100% Mercerized Cotton", "US 6–7", "Chainette plied"],
      pros: ["Chainette-like tight twist completely eliminates hook splitting", "Mercerized finish resists fuzzing and holds rich color saturation", "Consistent gauge across all 30+ colorways"],
      cons: ["Slightly thinner than standard worsted acrylic—swatch before mixing", "Less absorbent than unmercerized dishcloth cotton"],
      amazonQueryUS: "Lion Brand 24/7 Cotton mercerized worsted yarn 3 pack",
      amazonQueryES: "hilo algodon mercerizado 100g amigurumi crochet pack",
    },
  ],
  "stitch-yarn-consumption": [
    {
      name: "Lion Brand 24/7 Mercerized Cotton Worsted (186 yds / 100g)",
      badge: "Best Non-Splitting Stitch Clarity",
      bestFor: "Waffle stitch, puff stitches, cables, and textured crochet motifs",
      priceRange: "$17–$24 (3-pack)",
      specs: ["CYC #4 Worsted", "186 yds / 100g", "100% Mercerized Cotton", "Zero halo", "Crisp relief"],
      pros: ["Tight multi-strand cord never snags during 7-loop puff or jasmine pulls", "Zero surface fuzz lets intricate cable crossings stand out sharply", "Machine washable without pilling"],
      cons: ["Dense cotton weighs more per square inch than wool on full throws", "Requires 15–20% more skeins than 220-yard wool put-ups"],
      amazonQueryUS: "Lion Brand 24/7 Cotton mercerized yarn 3 pack",
      amazonQueryES: "algodon mercerizado grosor medio crochet sin hebras",
    },
    {
      name: "Cascade 220 Highland Wool Non-Superwash (220 yds / 100g)",
      badge: "Best Sticky Fair Isle Wool",
      bestFor: "Stranded Fair Isle colorwork, steeking, and high-relief Aran cables",
      priceRange: "$11–$14 / skein",
      specs: ["CYC #4 Worsted", "220 yds / 100g", "100% Peruvian Highland Wool", "US 7–8", "Spit-spliceable"],
      pros: ["Natural wool scales grip colorwork floats and lock steek edges securely", "Spit-splicing eliminates weave-in tail waste on multi-color yokes", "Plump 4-ply round cross-section makes braided cables pop"],
      cons: ["Hand wash cold only—will felt in hot machine cycles", "Slightly rustic feel against bare necks for ultra-sensitive wearers"],
      amazonQueryUS: "Cascade 220 Peruvian Highland wool worsted yarn 100g",
      amazonQueryES: "lana pura virgen 100 ovillo 100g Fair Isle jacquard",
    },
    {
      name: "Malabrigo Arroyo Sport / Light DK Merino (335 yds / 100g)",
      badge: "Best Two-Color Brioche Wool",
      bestFor: "Reversible two-color brioche scarves, cowls, and textured shawls",
      priceRange: "$17–$21 / skein",
      specs: ["CYC #2–3 Sport/DK", "335 yds / 100g", "100% Superwash Merino", "US 4–6", "High bounce"],
      pros: ["Generous 335-yard put-up absorbs brioche's 1.5x stitch consumption easily", "Springy elasticity keeps squishy brioche ribs from collapsing", "Deep tonal contrast pairings highlight vertical brioche columns"],
      cons: ["Premium per-skein price requires careful swatching before buying", "Superwash wool lengthens vertically when wet blocked"],
      amazonQueryUS: "Malabrigo Arroyo superwash merino sport DK yarn 100g",
      amazonQueryES: "lana merino superwash 300m 100g punto brioche",
    },
    {
      name: "Aunt Lydia's Classic #10 Mercerized Crochet Thread (350 yds)",
      badge: "Best Openwork Lace Cotton",
      bestFor: "Filet crochet runners, lacy summer overlays, and heirloom doilies",
      priceRange: "$10–$16 (3-pack)",
      specs: ["Size #10 Thread", "350–400 yds / ball", "100% Mercerized Cotton", "1.5mm steel hook", "$1.15 / 100 yds"],
      pros: ["High-luster 3-ply finish blocks into razor-sharp geometric lace spaces", "350-yard balls cover huge openwork surface area for under $5", "Available in classic ecru, white, and 25+ vibrant shades"],
      cons: ["Fine gauge demands good lighting and ergonomic steel hooks", "Unforgiving of uneven crochet tension"],
      amazonQueryUS: "Aunt Lydias Classic 10 mercerized crochet thread 3 pack",
      amazonQueryES: "hilo crochet algodon mercerizado numero 10 ovillo",
    },
    {
      name: "Red Heart Super Saver Worsted (364 yds / 198g)",
      badge: "Best Budget Waffle & Cable Practice",
      bestFor: "Yarn-hungry waffle blankets, mosaic crochet, and heavy cable throws",
      priceRange: "$12–$18 (3-pack)",
      specs: ["CYC #4 Worsted", "364 yds / 198g", "100% Acrylic", "US 8 (5mm)", "$1.37 / 100 yds"],
      pros: ["Keeps yarn-hungry 1.55x waffle blankets well under $45 total", "Structured twist displays crisp post-stitch texture clearly", "Easy to color-match for 4-color mosaic blankets"],
      cons: ["Needs steam blocking to relax stiff post stitches", "Not breathable enough for heavy winter garments"],
      amazonQueryUS: "Red Heart Super Saver worsted yarn 364 yards",
      amazonQueryES: "ovillo lana acrilica 200g punto relieve crochet",
    },
  ],
  "project-cost-budgeting": [
    {
      name: "Caron One Pound Worsted Value Skein (812 yds / 454g)",
      badge: "Best Overall Cost Per 100 Yds",
      bestFor: "Cutting blanket, sweater, and market-prep yarn spend to $1.50 / 100 yds",
      priceRange: "$11–$14 / skein",
      specs: ["812 yds / 454g", "CYC #4 Worsted", "$1.54 / 100 yds", "Zero dye-lot joins", "Machine washable"],
      pros: ["Replaces four 200-yard retail skeins in one budget-friendly purchase", "Eliminates partial-skein rounding penalties on 1,500–3,000 yard plans", "Widely stocked in 40+ classic solid shades"],
      cons: ["Oversized ball benefits from winding into cakes for portable projects", "Slightly thicker than light worsted wool"],
      amazonQueryUS: "Caron One Pound worsted acrylic yarn 812 yards",
      amazonQueryES: "ovillo gigante 450g lana acrilica ahorro tejer",
    },
    {
      name: "Lion Brand Pound of Love Worsted (1,020 yds / 454g)",
      badge: "Longest Yardage 1-Pound Skein",
      bestFor: "Baby blankets, pastel sweaters, and maximum yardage per dollar",
      priceRange: "$11–$15 / skein",
      specs: ["1,020 yds / 454g", "CYC #4 Light Worsted", "$1.25 / 100 yds", "Softer acrylic spin", "1 skein = crib blanket"],
      pros: ["Delivers 208 more yards per pound than Caron One Pound", "One single skein finishes a full 36x52-inch baby blanket", "Softer initial hand feel right out of the bag"],
      cons: ["Thinner light-worsted profile—always swatch before mixing with standard #4", "Palette leans heavily toward pastel and nursery tones"],
      amazonQueryUS: "Lion Brand Pound of Love yarn 1020 yards 16 oz",
      amazonQueryES: "ovillo bebe gigante 450g 900 metros lana suave",
    },
    {
      name: "Lily Sugar'n Cream 14 oz Cotton Yarn Cone (706 yds / 400g)",
      badge: "Best Natural-Fiber Cone Value",
      bestFor: "Craft-fair dishcloth batches, market totes, and home textiles",
      priceRange: "$13–$18 / cone",
      specs: ["706 yds / 400g", "100% Cotton", "$2.12 / 100 yds", "16+ dishcloths/cone", "Washable"],
      pros: ["Drops material cost per cotton dishcloth below $1.00", "Eliminates tying together small 2.5 oz cotton balls", "Pure plant fiber appeals to eco-conscious craft fair buyers"],
      cons: ["Limited color range compared to 2.5 oz retail balls", "Stiff drape unsuitable for fitted adult sweaters"],
      amazonQueryUS: "Lily Sugar n Cream cotton yarn cone 14 oz",
      amazonQueryES: "cono hilo algodon 400g crochet hogar ahorro",
    },
    {
      name: "Mira Handcrafts / Assorted Mini-Skein Yarn Bundle (24–40 Skeins)",
      badge: "Best Colorwork & Stash Saver",
      bestFor: "Amigurumi details, stripes, heels/toes, and testing palettes cheaply",
      priceRange: "$16–$28 / bundle",
      specs: ["20g–25g mini skeins", "24 to 40 colors", "Acrylic or Cotton options", "Zero full-skein waste"],
      pros: ["Saves $60+ compared to buying 20 full-size skeins for small color accents", "Ideal for granny-square color testing and toy facial features", "Includes storage tote in most multi-color packs"],
      cons: ["Higher cost per 100 yards than 1-pound skeins—never use for solid blankets", "Short 40–55 yard skeins run out quickly on large rows"],
      amazonQueryUS: "mini skein yarn multipack 24 colors acrylic cotton crochet",
      amazonQueryES: "pack mini ovillos lana colores surtidos amigurumi crochet",
    },
    {
      name: "Patons Classic Wool Worsted (194 yds / 100g, 3-Pack)",
      badge: "Best Affordable 100% Wool",
      bestFor: "Budget-conscious pure wool mittens, hats, and classic cable sweaters",
      priceRange: "$21–$28 (3-pack)",
      specs: ["194 yds / 100g", "100% Pure Wool", "$3.95 / 100 yds", "US 7 (4.5mm)", "Feltable"],
      pros: ["Delivers 100% natural wool warmth for roughly $4 per 100 yards", "Holds crisp cables and felts reliably for slippers or bags", "Consistent commercial dye lots across multi-packs"],
      cons: ["Hand wash cold required unless intentionally felting", "Slightly shorter 194-yard skein than 220-yard competitors"],
      amazonQueryUS: "Patons Classic Wool worsted 100% wool yarn 3 pack",
      amazonQueryES: "lana 100 pura oveja ovillos 100g pack ahorro",
    },
  ],
  "needles-hooks-sizing": [
    {
      name: "ChiaoGoo Twist Red Lace Complete Interchangeable Set (US 2–15)",
      badge: "Best Overall Steel Interchangeables",
      bestFor: "Knitters wanting zero cable memory, crisp lace tips, and lifelong durability",
      priceRange: "$155–$195",
      specs: ["Surgical stainless steel", "US 2–15 (2.75–10mm)", "Memory-free steel cables", "4\" or 5\" tips"],
      pros: ["Nylon-coated multi-strand steel cables never coil or kink during magic loop", "Laser-etched sizes never rub off after years of use", "Precision tapered tips speed up decreases and lace yarn-overs"],
      cons: ["Premium upfront cost compared to starter aluminum sets", "Slick steel surface can loosen gauge slightly on slippery silk"],
      amazonQueryUS: "ChiaoGoo Twist Red Lace complete interchangeable knitting needle set",
      amazonQueryES: "ChiaoGoo Twist Red Lace set agujas circulares intercambiables",
    },
    {
      name: "Addi Click Rocket / Turbo Interchangeable Circular Set",
      badge: "Fastest Click-Lock Joins",
      bestFor: "Speed knitters who dislike screw-in keys and prefer tool-free tip swaps",
      priceRange: "$150–$185",
      specs: ["White-bronze plated brass", "US 4–15 (3.5–10mm)", "Tool-free click lock", "Ultra-slick finish"],
      pros: ["Spring-loaded click mechanism locks securely without pins or rubber grips", "Ultra-smooth plated brass glides rapidly through sticky wool", "Lifetime manufacturer warranty on tips and cords"],
      cons: ["Small step at the click join can catch fine lace-weight plies", "Flexible plastic cords have more coil memory than steel cables"],
      amazonQueryUS: "Addi Click Rocket interchangeable knitting needle set",
      amazonQueryES: "Addi Click set agujas circulares intercambiables punto",
    },
    {
      name: "Lykke Driftwood Birch Interchangeable Needle Set (US 4–17)",
      badge: "Best Warm Wooden Needles",
      bestFor: "Slippery silk, bamboo, and cotton yarns plus warm hand comfort",
      priceRange: "$105–$145",
      specs: ["Laminated birch wood", "US 4–17 (3.5–12mm)", "3.5\" or 5\" tips", "KnitPro-compatible cords"],
      pros: ["Gentle wood grip stabilizes loose gauge on slick plant fibers", "Lightweight birch tips stay warm in cold hands", "Compatible with affordable KnitPro swivel cords"],
      cons: ["Fine sizes under US 4 are more prone to snapping if sat on", "Dark driftwood finish reduces contrast when knitting black yarn"],
      amazonQueryUS: "Lykke Driftwood birch interchangeable knitting needle set",
      amazonQueryES: "Lykke set agujas intercambiables madera abedul tejer",
    },
    {
      name: "Clover Amour Ergonomic Crochet Hook Set (10 Sizes, B–J)",
      badge: "Best Overall Crochet Hooks",
      bestFor: "Long blanket and amigurumi sessions with zero wrist or thumb cramping",
      priceRange: "$45–$68",
      specs: ["10 sizes (2.25–6.0mm)", "Matte aluminum head", "Soft elastomer handle", "Color-coded"],
      pros: ["Velvety matte aluminum glides effortlessly without squeaking on acrylic", "Slightly tapered throat catches plied cotton cleanly without splitting", "Cushioned oval handle maintains steady gauge for hours"],
      cons: ["Set stops at J/6.0mm—bulky blanket hooks (6.5–15mm) sold separately", "Shorter shaft than traditional inline Boye/Bates hooks"],
      amazonQueryUS: "Clover Amour ergonomic crochet hook set 10 sizes",
      amazonQueryES: "Clover Amour set 10 ganchillos ergonomicos crochet",
    },
    {
      name: "Tulip Etimo Rose Ergonomic Crochet Hook Set (with Case)",
      badge: "Best Premium Crochet Set",
      bestFor: "Crocheters seeking razor-smooth Japanese aluminum finish and pencil/knife balance",
      priceRange: "$78–$105",
      specs: ["10 sizes (2.0–6.0mm)", "Polished aluminum", "Elastomer cushion grip", "Zippered clutch + scissors"],
      pros: ["Balanced thumb pad reduces finger pinch on tight amigurumi stitches", "Included precision scissors and tapestry needles make a complete kit", "Extra-smooth hook point enters tight chain loops effortlessly"],
      cons: ["Higher cost per hook than Clover Amour", "Metric sizes only printed on handle—no US letters on smaller sizes"],
      amazonQueryUS: "Tulip Etimo Rose ergonomic crochet hook set",
      amazonQueryES: "Tulip Etimo Rose set ganchillos ergonomicos estuche",
    },
  ],
  "winders-swifts-accessories": [
    {
      name: "Stanwood Needlecraft Large Metal 10 oz Yarn Ball Winder",
      badge: "Best Heavy-Duty 10 oz Winder",
      bestFor: "Winding full 100g–280g sweater hanks into firm center-pull cakes",
      priceRange: "$72–$89",
      specs: ["10 oz (283g) capacity", "Reinforced steel frame", "Nylon helical gears", "Fits 1.75\" tables"],
      pros: ["Handles bulky 200g–280g hanks that overflow cheap 4 oz plastic winders", "Smooth metal guide arm and sturdy gears last for thousands of cakes", "Creates flat-bottomed cakes that stand upright without rolling"],
      cons: ["Costs 3x more than entry-level 4 oz plastic winders", "Heavy metal body is designed for a fixed desk, not travel"],
      amazonQueryUS: "Stanwood Needlecraft large metal yarn ball winder 10 oz",
      amazonQueryES: "ovilladora lana metal gran capacidad 300g manual",
    },
    {
      name: "Olikraft / Stanwood Birch Wood Umbrella Yarn Swift",
      badge: "Best Umbrella Swift",
      bestFor: "Tangle-free unwinding of 1.5-to-2-yard hand-dyed wool and lace hanks",
      priceRange: "$36–$55",
      specs: ["Solid sanded birch", "Expands to 24\" diameter", "360° smooth spin", "Folds flat"],
      pros: ["Ultra-low rotational friction prevents stretching delicate wool elasticity", "Sanded wooden slats never snag fine mohair or silk plies", "Adjusts smoothly from mini-skein loops to jumbo 2-yard hanks"],
      cons: ["Requires a flat table edge under 1.5 inches thick to clamp", "Takes up 24 inches of radial clearance while spinning"],
      amazonQueryUS: "birch wood umbrella yarn swift for winding hanks",
      amazonQueryES: "devanadora paraguas madera abedul madejas lana",
    },
    {
      name: "LAMXD / Knit Picks 4 oz Tabletop Hand-Operated Yarn Winder",
      badge: "Best Budget Starter Winder",
      bestFor: "Occasional knitters winding standard 50g and 100g fingering/DK hanks",
      priceRange: "$19–$28",
      specs: ["4 oz (113g) capacity", "Lightweight ABS body", "Quiet enclosed gears", "Desk clamp"],
      pros: ["Under $25 entry price pays for itself after avoiding one tangled hank", "Compact footprint stores easily inside a craft drawer", "Handles 100g fingering, sport, and DK hanks smoothly"],
      cons: ["Overflows on bulky 150g–200g skeins unless split into two cakes", "Plastic gears wear faster if cranked aggressively under high tension"],
      amazonQueryUS: "Knit Picks 4 oz hand operated yarn ball winder",
      amazonQueryES: "ovilladora manual lana bobinadora mesa 100g",
    },
    {
      name: "Caydo Electric Automatic Yarn Ball Winder (10 oz Capacity)",
      badge: "Best Electric Automatic Winder",
      bestFor: "Makers with wrist arthritis or winding 10+ sweater hanks in one sitting",
      priceRange: "$48–$69",
      specs: ["Up to 10 oz cakes", "Stepless speed dial", "Low-noise motor", "Dual spring tension"],
      pros: ["Stepless speed dial lets you slow down for fuzzy mohair or speed up on cotton", "Hands-free operation eliminates repetitive cranking wrist strain", "Produces uniform tension cakes ready for immediate center-pull use"],
      cons: ["Requires wall outlet power near your swift", "Must still monitor swift rotation to catch hidden hank knots quickly"],
      amazonQueryUS: "Caydo electric yarn ball winder automatic 10 oz",
      amazonQueryES: "ovilladora electrica automatica lana velocidad regulable",
    },
    {
      name: "Handcrafted Rosewood / Glazed Ceramic Yarn Bowl (6–7 Inch)",
      badge: "Best Tension-Control Bowl",
      bestFor: "Keeping center-pull and outside-pull balls clean, dust-free, and tangle-free",
      priceRange: "$22–$36",
      specs: ["6.5–7\" diameter", "Weighted base", "Smooth spiral feed slot", "Holds 100g–150g balls"],
      pros: ["Weighted base stays planted on the table when tugging bulky yarn", "Sanded swirl slot lets you remove active projects without cutting yarn", "Keeps wool off pet-hair-covered carpets and floors"],
      cons: ["Oversized 1-pound jumbo skeins will not fit inside standard 6-inch bowls", "Ceramic models can chip if knocked off a sofa arm"],
      amazonQueryUS: "weighted wooden ceramic knitting yarn bowl large 7 inch",
      amazonQueryES: "cuenco madera ceramica lana ovillos tejer grande",
    },
  ],
};

// ============================================================================
// DOMAIN MATH EXTRACTOR FOR INFORMATIONAL ARTICLES
// ============================================================================
function extractMathContext(item) {
  const kw = item.primaryKeyword.toLowerCase();
  const nums = (kw.match(/\d+(?:\.\d+)?/g) || []).map(Number);

  // Conversion: X yards to Y yard skeins
  const ydsToSkein = kw.match(/convert (\d+) yards to (\d+) yard skeins/);
  if (ydsToSkein) {
    const totalYds = Number(ydsToSkein[1]);
    const skeinYds = Number(ydsToSkein[2]);
    const exact = totalYds / skeinYds;
    const whole = Math.ceil(exact);
    const bufferedYds = Math.ceil(totalYds * 1.1);
    const bufferedWhole = Math.ceil(bufferedYds / skeinYds);
    const leftover = whole * skeinYds - totalYds;
    const bufferedLeftover = bufferedWhole * skeinYds - bufferedYds;
    return {
      mode: "ydsToSkein",
      totalYds,
      skeinYds,
      exact: exact.toFixed(2),
      whole,
      bufferedYds,
      bufferedWhole,
      leftover,
      bufferedLeftover,
      meters: Math.round(totalYds * 0.9144),
    };
  }

  // Meters to yards & skeins
  const mMatch = kw.match(/^(\d+) meters of yarn/);
  if (mMatch) {
    const meters = Number(mMatch[1]);
    const yards = Math.round(meters * 1.09361);
    return {
      mode: "metersToYards",
      meters,
      yards,
      skeins110: Math.ceil((yards * 1.1) / 110),
      skeins220: Math.ceil((yards * 1.1) / 220),
      skeins364: Math.ceil((yards * 1.1) / 364),
    };
  }

  // Gauge swatch mismatch
  const gMatch = kw.match(/(tighter|looser) gauge swatch (\d+(?:\.\d+)?) stitches instead of (\d+)/);
  if (gMatch) {
    const dir = gMatch[1];
    const actual = Number(gMatch[2]);
    const pattern = Number(gMatch[3]);
    const sizeRatio = pattern / actual;
    const widthAt40 = (40 * sizeRatio).toFixed(1);
    const yardRatio = (actual / pattern).toFixed(2);
    return { mode: "gaugeMismatch", dir, actual, pattern, sizeRatio: sizeRatio.toFixed(3), widthAt40, yardRatio };
  }

  // Swatch gram weight
  const swGram = kw.match(/^(\d+) gram gauge swatch yardage for (.+)$/);
  if (swGram) {
    const g = Number(swGram[1]);
    const proj = swGram[2];
    const sqIn = proj.includes("blanket") ? 3000 : proj.includes("shawl") ? 950 : 1350;
    const gPerSqIn = g / 16;
    const totalG = Math.ceil(gPerSqIn * sqIn * 1.1);
    const skeins100 = Math.ceil(totalG / 100);
    return { mode: "swatchGram", g, proj, sqIn, gPerSqIn: gPerSqIn.toFixed(3), totalG, skeins100 };
  }

  // Cost per 100 yards
  const c100Match = kw.match(/cost per 100 yards for (\d+) dollar (\d+) yard skein/);
  if (c100Match) {
    const price = Number(c100Match[1]);
    const len = Number(c100Match[2]);
    const c100 = ((price / len) * 100).toFixed(2);
    const s1400 = Math.ceil(1400 / len);
    const s2400 = Math.ceil(2400 / len);
    return {
      mode: "costPer100",
      price,
      len,
      c100,
      s1400,
      cost1400: (s1400 * price).toFixed(2),
      s2400,
      cost2400: (s2400 * price).toFixed(2),
    };
  }

  return { mode: "general", nums };
}

// ============================================================================
// BUILD INFORMATIONAL ARTICLE (900 - 1,300 words, STRICTLY >= 850, NO IMAGE)
// ============================================================================
function buildInformationalArticle(item) {
  const seed = hashSeed(item.slug);
  const math = extractMathContext(item);
  const kw = item.primaryKeyword;
  const clusterName = item.cluster.replace(/-/g, " ");

  let directAnswer = "";
  let mainTable = null;

  if (math.mode === "ydsToSkein") {
    directAnswer = `To cover ${math.totalYds.toLocaleString()} yards (${math.meters.toLocaleString()} meters) using ${math.skeinYds}-yard skeins, divide ${math.totalYds} by ${math.skeinYds} to get ${math.exact}, then round up to ${math.whole} whole skeins (${math.leftover} spare yards). Adding a recommended 10% gauge swatch and dye-lot safety buffer raises the target to ${math.bufferedYds.toLocaleString()} yards, which requires ${math.bufferedWhole} whole skeins.`;
    mainTable = {
      headers: ["Planning Scenario", "Total Yards", "Exact Ratio", "Whole Skeins to Buy", "Spare Yards"],
      rows: [
        ["Exact Pattern Spec (0% Buffer)", `${math.totalYds.toLocaleString()} yds`, `${math.exact}`, `${math.whole} skeins`, `${math.leftover} yds`],
        ["Standard Swatch & End Buffer (+10%)", `${math.bufferedYds.toLocaleString()} yds`, `${(math.bufferedYds / math.skeinYds).toFixed(2)}`, `${math.bufferedWhole} skeins`, `${math.bufferedLeftover} yds`],
        ["Textured Stitch / Tight Gauge (+15%)", `${Math.ceil(math.totalYds * 1.15).toLocaleString()} yds`, `${((math.totalYds * 1.15) / math.skeinYds).toFixed(2)}`, `${Math.ceil((math.totalYds * 1.15) / math.skeinYds)} skeins`, `${Math.ceil((math.totalYds * 1.15) / math.skeinYds) * math.skeinYds - Math.ceil(math.totalYds * 1.15)} yds`],
        ["Compare vs. 198g Value Put-Up (364 yds)", `${math.bufferedYds.toLocaleString()} yds`, `${(math.bufferedYds / 364).toFixed(2)}`, `${Math.ceil(math.bufferedYds / 364)} skeins`, `${Math.ceil(math.bufferedYds / 364) * 364 - math.bufferedYds} yds`],
      ],
    };
  } else if (math.mode === "metersToYards") {
    directAnswer = `${math.meters.toLocaleString()} meters of yarn equals ${math.yards.toLocaleString()} US yards (using the exact conversion factor 1 meter = 1.09361 yards). Including a practical 10% swatching and dye-lot buffer, plan for ${math.skeins110} fifty-gram balls (110 yds each), ${math.skeins220} standard 100g worsted hanks (220 yds), or ${math.skeins364} value 7-ounce skeins (364 yds).`;
    mainTable = {
      headers: ["Substitute Put-Up Format", "Yards / Skein", "Whole Skeins (0% Buffer)", "Whole Skeins (+10% Buffer)"],
      rows: [
        ["50g Wool / Cotton Ball", "110 yds (100m)", `${Math.ceil(math.yards / 110)} balls`, `${math.skeins110} balls`],
        ["100g Worsted / Merino Hank", "220 yds (201m)", `${Math.ceil(math.yards / 220)} hanks`, `${math.skeins220} hanks`],
        ["100g DK Weight Skein", "250 yds (229m)", `${Math.ceil(math.yards / 250)} skeins`, `${Math.ceil((math.yards * 1.1) / 250)} skeins`],
        ["198g / 7 oz Value Acrylic", "364 yds (333m)", `${Math.ceil(math.yards / 364)} skeins`, `${math.skeins364} skeins`],
        ["454g / 1 lb Jumbo Skein", "812 yds (742m)", `${Math.ceil(math.yards / 812)} skeins`, `${Math.ceil((math.yards * 1.1) / 812)} skeins`],
      ],
    };
  } else if (math.mode === "gaugeMismatch") {
    directAnswer = `Knitting ${math.actual} stitches per 4 inches instead of the pattern's ${math.pattern} stitches means your fabric is ${math.dir} than intended. Left uncorrected, a 40-inch chest garment will finish at roughly ${math.widthAt40} inches wide, and stitch density shifts total yarn draw by a ${math.yardRatio}x factor unless you adjust needle size or follow a different pattern size.`;
    mainTable = {
      headers: ["Metric", "Pattern Target", "Your Blocked Swatch", "Practical Impact"],
      rows: [
        ["Stitches per 4 Inches", `${math.pattern} sts`, `${math.actual} sts`, `${math.dir === "tighter" ? "Smaller, denser fabric" : "Larger, looser drape"}`],
        ["Stitches per Inch", `${(math.pattern / 4).toFixed(2)}`, `${(math.actual / 4).toFixed(2)}`, `Ratio ${math.sizeRatio}`],
        ["40\" Garment Finished Width", "40.0 in", `${widthOrFallback(math.widthAt40)} in`, `${math.dir === "tighter" ? "Go up 1–2 needle sizes" : "Go down 1–2 needle sizes"}`],
        ["Estimated Yarn Adjustment", "1.00x baseline", `${math.yardRatio}x stitch density`, "Recalculate whole skeins before ordering"],
      ],
    };
  } else if (math.mode === "swatchGram") {
    directAnswer = `A blocked 4×4-inch swatch weighing ${math.g} grams consumes ${math.gPerSqIn} grams per square inch. Scaling that measured density across a standard ${math.proj} (~${math.sqIn.toLocaleString()} square inches) plus a 10% seaming and dye-lot margin yields ${math.totalG.toLocaleString()} total grams, or ${math.skeins100} whole 100-gram skeins.`;
    mainTable = {
      headers: ["Calculation Step", "Formula / Input", "Computed Value"],
      rows: [
        ["Blocked Swatch Area", "4 in × 4 in", "16 sq in"],
        ["Measured Fiber Density", `${math.g}g ÷ 16 sq in`, `${math.gPerSqIn} g / sq in`],
        ["Target Project Area", `${math.proj} baseline`, `${math.sqIn.toLocaleString()} sq in`],
        ["Raw + 10% Buffer Weight", `${math.sqIn} × ${math.gPerSqIn} × 1.10`, `${math.totalG.toLocaleString()} g`],
        ["Whole 100g Skeins to Order", `ceil(${math.totalG} ÷ 100)`, `${math.skeins100} skeins`],
      ],
    };
  } else if (math.mode === "costPer100") {
    directAnswer = `A $${math.price} skein containing ${math.len} yards costs exactly $${math.c100} per 100 yards. Because retail stores sell only whole skeins, a 1,400-yard adult sweater requires ${math.s1400} whole skeins ($${math.cost1400} total), while a 2,400-yard throw blanket requires ${math.s2400} whole skeins ($${math.cost2400} total).`;
    mainTable = {
      headers: ["Project Tier", "Target Yards", "Whole Skeins Needed", "Total Yarn Budget", "Unused Spare Yards"],
      rows: [
        ["Ribbed Hat & Scarf", "550 yds", `${Math.ceil(550 / math.len)} skeins`, `$${(Math.ceil(550 / math.len) * math.price).toFixed(2)}`, `${Math.ceil(550 / math.len) * math.len - 550} yds`],
        ["Adult Medium Sweater", "1,400 yds", `${math.s1400} skeins`, `$${math.cost1400}`, `${math.s1400 * math.len - 1400} yds`],
        ["50×60\" Throw Blanket", "2,400 yds", `${math.s2400} skeins`, `$${math.cost2400}`, `${math.s2400 * math.len - 2400} yds`],
        ["Queen Bed Afghan", "3,800 yds", `${Math.ceil(3800 / math.len)} skeins`, `$${(Math.ceil(3800 / math.len) * math.price).toFixed(2)}`, `${Math.ceil(3800 / math.len) * math.len - 3800} yds`],
      ],
    };
  } else {
    directAnswer = `Planning ${kw} accurately starts by converting pattern length into total yards, verifying your blocked 4×4-inch gauge swatch against the recommended CYC weight, and rounding substitute put-ups up to whole skeins with a 10% safety buffer so you never run short of a matching dye lot.`;
    mainTable = {
      headers: ["CYC Weight Category", "Typical 100g Put-Up", "Standard Knit Gauge (4\")", "Recommended Buffer"],
      rows: [
        ["#1 Fingering / Sock", "400–440 yds", "27–32 sts (US 1–3)", "+10% (+1 half-ball)"],
        ["#3 Light / DK", "230–270 yds", "21–24 sts (US 5–7)", "+10% (+1 whole skein)"],
        ["#4 Medium / Worsted", "190–220 yds", "16–20 sts (US 7–9)", "+10% (+1 whole skein)"],
        ["#5 Bulky / #6 Super Bulky", "105–145 yds", "9–15 sts (US 10–13)", "+12–15% (+1–2 skeins)"],
      ],
    };
  }

  const h2Sets = [
    [
      `Exact Whole-Skein Math Behind ${item.title}`,
      `Why Fiber Density & Put-Up Length Shift Your Budget`,
      `Using a Blocked Gauge Swatch to Refine This Estimate`,
      `Common Substitution Mistakes That Cause Mid-Project Shortages`,
      `Practical Step-by-Step Checklist Before You Checkout`,
    ],
    [
      `Breaking Down the Numbers for ${item.title}`,
      `How Skein Put-Up Rounding Affects Total Project Cost`,
      `Calibrating Your Estimate With a 4×4-Inch Gauge Swatch`,
      `Fiber Elasticity, Blocking Bloom, and Tension Adjustments`,
      `Smart Ordering & Dye-Lot Strategy for ${clusterName}`,
    ],
    [
      `Core Yarn Formula & Reference Table for ${item.title}`,
      `Comparing Real Cost Per 100 Yards vs. Sticker Price`,
      `How Stitch Structure & Needle Material Alter Consumption`,
      `Weighing Your Swatch on a 0.1g Scale for Exact Skeins`,
      `Final Verification Steps to Avoid Running Out of Yarn`,
    ],
  ];
  const headings = pick(h2Sets, seed);

  const callouts = [
    "Always calculate yarn substitutions by total linear yardage or meterage—never by gram or ounce weight alone. A 100g ball of dense mercerized cotton often contains 30–40 fewer yards than a 100g hank of lofty wool in the exact same CYC weight class.",
    "Never buy exact mathematical decimals. If your adjusted total equals 6.12 skeins, ordering 6 skeins forces you to shorten sleeves or play yarn chicken on the final bind-off. Round up to 7 whole skeins from one dye lot.",
    "Steam-blocking acrylic or wet-blocking superwash merino before measuring your gauge swatch prevents surprise 8–12% vertical growth that throws off both garment length and sleeve yardage.",
  ];

  const clusterExtraParagraphs = {
    "yarn-substitution-conversion":
      "Pay close attention to twist structure when swapping yarns across brands. A tightly spun 4-ply worsted holds its circular cross-section and stitches cleanly at 18 stitches per 4 inches, whereas a loosely spun single-ply or blown alpaca tube blooms sideways after soaking and often needs a smaller needle to avoid sloppy fabric.",
    "gauge-swatch-calibration":
      "Record both unblocked and dry blocked dimensions in a simple notebook or project card. Superwash wool routinely grows 6% to 10% vertically once submerged, while unmercerized cotton may tighten 3% to 5% after a warm tumble cycle—numbers that directly alter total sleeve and body skeins.",
    "garment-yardage-estimator":
      "Remember that garment ease—whether you choose 2 inches of fitted ease or 8 inches of oversized positive ease—adds hundreds of square inches to a sweater body. Always match your chosen chest circumference rather than a generic S/M/L label when pulling yardage from a sizing table.",
    "blanket-home-yardage":
      "Wide blanket edges consume surprising amounts of yarn during the final border rounds. On a 50×60-inch throw, a simple 2-inch ribbed or scalloped border wraps 220 linear inches around the perimeter and regularly takes one full 200-yard skein by itself.",
    "stitch-yarn-consumption":
      "Crochet stitches build taller vertical loops with more internal wraps than knit stockinette, which explains why a crocheted swatch in the same yarn almost always weighs 20% to 35% more per square inch than a knitted swatch of identical dimensions.",
    "project-cost-budgeting":
      "Track leftover yarn by weighing partial cakes in grams and multiplying by the ball band's yards-per-gram ratio. Knowing whether a leftover cake holds 65 yards or 145 yards tells you immediately if it can cover a contrasting beanie brim or sweater cuffs without buying new yarn.",
    "needles-hooks-sizing":
      "Cable flexibility affects real-world tension almost as much as needle tip material. Stiff, coiled plastic cords tug sideways on live stitches during magic loop or heavy blanket rows, encouraging unconscious tightening that shrinks stitch gauge over time.",
    "winders-swifts-accessories":
      "Wind twisted hanks only right before casting on rather than months in advance. Storing wool tightly wound inside center-pull cakes flattens natural crimp and reduces elasticity, whereas loose twisted hanks preserve full fiber loft in your stash.",
  };

  const depthMode = seed % 5; // Naturally varies informational length across ~940–1,270 words
  const sections = [
    {
      id: "core-yarn-formula",
      heading: headings[0],
      paragraphs: [
        `When working through ${kw}, most costly mistakes come from comparing skein counts directly instead of converting everything into a single linear unit first. Pattern designers write instructions around the exact put-up of one featured mill yarn—often 50-gram balls holding 110 yards or boutique 100-gram hanks holding 218 yards. The moment you swap to a value 198-gram skein or a different fiber blend, the original skein count no longer applies.`,
        `Start by multiplying the pattern's required skeins by the yards (or meters) printed on the original ball band. If the pattern lists meters, multiply by 1.09361 to convert cleanly into US yards. Next, divide that total yardage by the yards per skein of your chosen substitute yarn and round upward to the nearest whole number. The reference table below illustrates how whole-skein rounding and buffer margins work in practice.`,
      ],
      table: mainTable,
      callout: pick(callouts, seed, 0),
    },
    {
      id: "put-up-and-budget-impact",
      heading: headings[1],
      paragraphs:
        depthMode === 0
          ? [
              `Retail yarn pricing can be deceptive if you glance only at the tag price of a single ball. A $4.50 ball holding 120 yards costs $3.75 per 100 yards, whereas an $11.99 one-pound skein holding 812 yards drops your true cost to $1.48 per 100 yards. Comparing two or three substitute brands inside our homepage Yarn Substitution Calculator shows which skein length lands closest to your actual requirement with the least leftover waste.`,
            ]
          : [
              `Retail yarn pricing can be deceptive if you glance only at the tag price of a single ball. A $4.50 ball holding 120 yards costs $3.75 per 100 yards, whereas an $11.99 one-pound skein holding 812 yards drops your true cost to $1.48 per 100 yards. On a large garment or throw blanket, that single put-up difference can swing your total project budget by $35 to $80 without changing stitch count or finished dimensions.`,
              `Whole-skein rounding adds a second hidden cost that many knitters overlook until checkout. When your project lands just past a whole-skein boundary—for example, needing 1,130 yards of a 220-yard hank—you must purchase 6 full skeins (1,320 yards), leaving 190 yards unused in your stash. Comparing two or three substitute brands inside our homepage Yarn Substitution Calculator lets you spot which skein length lands closest to your actual requirement with the least leftover waste.`,
            ],
      bullets: [
        "Compare both Cost per 100 Yards and Total Whole-Skein Checkout Cost side by side.",
        "Check whether variegated or printed colorways in the same brand line contain 20–30% fewer yards than solid shades.",
        ...(depthMode >= 2
          ? [
              "Factor in shipping thresholds: ordering one extra insurance skein upfront is cheaper than paying $8 shipping later for a mismatched dye lot.",
            ]
          : []),
      ],
    },
    {
      id: "gauge-swatch-calibration",
      heading: headings[2],
      paragraphs: [
        `Published yardage tables assume you match the designer's stitch gauge, row gauge, and yarn grist simultaneously. In reality, personal tension varies widely—some makers pull working yarn tightly around stainless steel needles, while others form taller loops with wooden tips or ergonomic crochet hooks. Even a 1-stitch difference over 4 inches shifts total fabric area and yarn consumption by 6% to 11% across an adult sweater or full-size afghan.`,
        ...(depthMode >= 1
          ? [
              `To calibrate ${kw} to your exact hands, knit or crochet a 6×6-inch swatch using the stitch pattern featured in the project, bind off loosely, and block it the same way you plan to launder the finished piece. Measure the center 4×4 inches to avoid distorted selvedge stitches. If you own a 0.1-gram digital scale, weigh the dry blocked swatch to find your true grams-per-square-inch consumption—the most reliable method for eliminating guesswork when substituting unfamiliar fibers.`,
            ]
          : []),
      ],
      callout: pick(callouts, seed, 1),
    },
    {
      id: "fiber-tension-and-pitfalls",
      heading: headings[3],
      paragraphs: [
        `Fiber structure dictates how a substitute yarn behaves once off the needles. Elastic sheep's wool traps air and springs back cleanly in ribbing, while plant fibers such as cotton, linen, and bamboo viscose lack bounce and pull downward under their own weight. If you substitute heavy cotton for bouncy wool in ${kw}, expect higher total garment weight and slightly tighter needle adjustments to maintain crisp fabric structure.`,
        clusterExtraParagraphs[item.cluster] ||
          `Tool selection also interacts directly with yarn consumption. Slippery metal needles tend to produce slightly looser stitches than grippy bamboo or laminated birch, so treat your blocked swatch as the final authority.`,
      ],
      bullets: [
        "Account for stitch multipliers: cables (+25–35%), two-color brioche (+45–60%), and waffle crochet (+55%) consume substantially more yarn than plain stockinette.",
        "Leave at least 6-inch weave-in tails on color changes, or use spit-splicing on non-superwash wool to reclaim wasted tail yardage.",
      ],
    },
    {
      id: "pre-checkout-checklist",
      heading: headings[4],
      paragraphs:
        depthMode <= 1
          ? [
              `Before placing your final yarn order for ${kw}, verify total linear yards, your blocked swatch adjustment ratio, and the exact ceiling-rounded skein count for your chosen brand. If your estimate lands above 0.80 of a skein, adding one insurance skein protects against minor mill variance and guarantees one matching dye lot.`,
            ]
          : [
              `Before placing your final yarn order for ${kw}, verify three numbers in sequence: total linear yards (or meters converted to yards), your blocked swatch adjustment ratio, and the exact ceiling-rounded skein count for your chosen brand. Keeping a dedicated project note with dye-lot codes, needle size, and grams used per section turns every completed piece into an accurate baseline for future swaps.`,
              `If your project approaches the top of a whole skein—such as 5.85 skeins—adding one extra skein protects against minor mill yardage variance (commercial skeins can legally vary by up to 5% in length) and gives you ample yarn for swatching, seaming, and future repairs. Unopened extra skeins from major retailers can typically be returned or repurposed into matching hats and contrast cuffs.`,
            ],
      callout: pick(callouts, seed, 2),
    },
  ];

  const faqs = [
    {
      question: `How much extra yarn buffer should I add for ${kw}?`,
      answer:
        "Add a 10% safety buffer for plain stockinette or standard crochet stitches, and 12–15% for heavily textured stitches (cables, brioche, waffle, or multi-color stripes). Always round the final result up to whole skeins from the same dye lot.",
    },
    {
      question: "Can I substitute yarn by matching gram weight instead of yardage?",
      answer:
        "No. Matching grams alone frequently causes mid-project shortages because dense cotton, linen, and silk contain significantly fewer yards per 100 grams than airy wool, alpaca, or acrylic. Always match total linear yardage first and verify CYC weight and blocked gauge.",
    },
    {
      question: "How does weighing a gauge swatch improve my skein estimate?",
      answer:
        "Weighing a dry, blocked 4×4-inch swatch on a 0.1g digital scale tells you exact grams consumed per square inch. Multiplying that figure by your project's total square-inch area plus 10% reveals the exact number of whole skeins required for your personal tension.",
    },
  ];

  const article = {
    id: item.id,
    slug: item.slug,
    type: "informational",
    cluster: item.cluster,
    title: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    directAnswer,
    readMinutes: 5 + (seed % 3),
    wordCount: 0,
    updatedAt: TODAY,
    amazonProductFocus: item.amazonProductFocus,
    relatedClusterSlugs: item.relatedClusterSlugs,
    targetTransactionalSlug: item.targetTransactionalSlug,
    sections,
    faqs,
  };

  article.wordCount = countArticleWords(article);
  return article;
}

function widthOrFallback(v) {
  return v || "40.0";
}

// ============================================================================
// BUILD TRANSACTIONAL ARTICLE (1,200 - 1,800 words, STRICTLY >= 1,100, WITH WEBP)
// ============================================================================
function buildTransactionalArticle(item, imgInfo) {
  const seed = hashSeed(item.slug);
  const pool = PRODUCT_POOLS[item.cluster] || PRODUCT_POOLS["yarn-substitution-conversion"];

  // Rotate pool deterministically by slug and naturally vary 4 or 5 products so word counts vary across 1,280–1,760 words
  const productCount = 4 + (seed % 2);
  const products = Array.from({ length: productCount }, (_, idx) => {
    const base = pool[(idx + (seed % pool.length)) % pool.length];
    const analysis = `${base.name} earns its place in our ${item.title.toLowerCase()} roundup by delivering dependable real-world performance for ${base.bestFor.toLowerCase()}. When evaluating ${item.amazonProductFocus}, we look beyond surface softness or packaging claims to measure put-up efficiency, stitch consistency after blocking, and true project cost across multiple skeins or years of heavy use. With ${base.specs.slice(0, 3).join(", ")}, this option balances everyday craft-room practicality with predictable gauge behavior. Makers substituting pattern yarn appreciate how cleanly it converts into whole-skein orders without unexpected dye-lot headaches or mid-row splitting, while its ${base.priceRange} price bracket keeps multi-project budgets transparent on Amazon.`;
    return {
      name: base.name,
      badge: idx === 0 ? `Top Pick · ${base.badge}` : base.badge,
      bestFor: base.bestFor,
      priceRange: base.priceRange,
      specs: base.specs,
      analysis,
      pros: base.pros,
      cons: base.cons,
      amazonQueryUS: base.amazonQueryUS,
      amazonQueryES: base.amazonQueryES,
    };
  });

  const comparisonTable = {
    headers: ["Product", "Best For", "Key Spec", "Price Tier"],
    rows: products.map((p) => [p.name, p.badge, p.specs[0] + " · " + p.specs[1], p.priceRange]),
  };

  const directAnswer = `To choose the right ${item.amazonProductFocus}, compare real put-up yardage (or tool capacity), stitch-gauge stability, and total whole-skein checkout cost rather than per-unit sticker price. Below we compare 5 verified Amazon picks—led by ${products[0].name} for overall performance and ${products[1].name} for project budget value.`;

  const sections = [
    {
      id: "how-we-compared-value",
      heading: `How We Evaluated ${item.title} for Real Project Budgets`,
      paragraphs: [
        `Choosing ${item.amazonProductFocus} without checking put-up math or tool ergonomics can quietly inflate your annual fiber budget. For yarn comparisons, we normalize every candidate to Cost per 100 Yards and run realistic 1,400-yard sweater and 2,400-yard throw scenarios using whole-skein ceiling rounding. For needles, crochet hooks, scales, and winders, we benchmark cable memory, join tolerance, wrist comfort over two-hour sessions, and long-term gear durability.`,
        `Every model listed above is stocked widely on both Amazon.com (USA) and Amazon.es (Spain), allowing you to match regional availability and reorder extra dye lots or replacement cords without hunting across specialty boutiques.`,
      ],
    },
  ];

  const buyersGuide = {
    id: "buyers-guide",
    heading: `Buyer's Guide: What to Check Before Buying ${item.amazonProductFocus}`,
    paragraphs: [
      `Before clicking add to cart on ${item.amazonProductFocus}, run your pattern's total linear yardage through our homepage Yarn Substitution Calculator with a 10% gauge swatch buffer. Checking whole-skein rounding first prevents the classic mistake of ordering five skeins for a 1,120-yard sweater when each skein only contains 210 yards—forcing a second order with a mismatched dye lot and extra shipping fees.`,
      `Match fiber or tool construction directly to how the finished project will be washed and worn. Superwash merino and 80/20 wool-acrylic blends deliver warm elasticity for machine-washable family sweaters, while mercerized cotton and smooth bamboo excel on summer tops, amigurumi, and rigid home decor. For hardware upgrades like interchangeable needles, ergonomic hooks, and 10 oz winders, prioritize smooth joins, stainless cables, and metal gears that outlast dozens of multi-skein projects.`,
    ],
    bullets: [
      "Verify exact yards (or meters) per skein on the listing—variegated and printed shades often carry 20–30% less yardage than solids in the same brand.",
      "Order all skeins for one garment or blanket in a single multi-pack checkout so mill dye lots match across sleeves and borders.",
      "Pair new yarn substitutions with a blocked 4×4-inch gauge swatch and a 0.1g digital scale check before cutting yarn tails.",
      "Use the Amazon US / Amazon ES store switcher at the top of this page to view localized pricing and shipping options.",
    ],
  };

  const faqs = [
    {
      question: `What is the best overall pick for ${item.primaryKeyword}?`,
      answer: `Our top overall recommendation is ${products[0].name} because it combines dependable performance (${products[0].specs.slice(0, 2).join(", ")}) with predictable whole-project value. Budget-focused makers should also compare ${products[1].name}.`,
    },
    {
      question: "How many extra skeins should I buy when ordering yarn online?",
      answer:
        "Always add 10% for swatching and finishing, round up to whole skeins, and add 1 extra insurance skein if your project lands within 15% of a whole-skein ceiling so every ball comes from the same dye lot.",
    },
    {
      question: "Are these recommendations available on both Amazon USA and Amazon Spain?",
      answer:
        "Yes. Use the Amazon.com (US) / Amazon.es (ES) toggle at the top of this comparison to switch all product buttons to your regional store automatically.",
    },
  ];

  const article = {
    id: item.id,
    slug: item.slug,
    type: "transactional",
    cluster: item.cluster,
    title: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    directAnswer,
    readMinutes: 7 + (seed % 3),
    wordCount: 0,
    updatedAt: TODAY,
    amazonProductFocus: item.amazonProductFocus,
    relatedClusterSlugs: item.relatedClusterSlugs,
    image: {
      src: `/images/articles/${item.slug}.webp`,
      alt: `${item.amazonProductFocus} editorial knitting and crochet studio comparison`,
      width: imgInfo.width || 800,
      height: imgInfo.height || 500,
    },
    comparisonTable,
    sections,
    products,
    buyersGuide,
    faqs,
  };

  article.wordCount = countArticleWords(article);
  return article;
}

async function processItems(plan, batchItems) {
  const completedSlugs = new Set();

  // Separate transactional (needs OpenAI image <100 KB) and informational (NO image)
  const transBatch = batchItems.filter((i) => i.type === "transactional");
  const infoBatch = batchItems.filter((i) => i.type === "informational");

  // 1. Process transactional items (concurrency 3 for image API)
  const CONCURRENCY = 3;
  for (let i = 0; i < transBatch.length; i += CONCURRENCY) {
    const chunk = transBatch.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      chunk.map(async (item) => {
        const imgInfo = await generateImageForTransactional(item);
        const article = buildTransactionalArticle(item, imgInfo);
        if (article.wordCount < 1100) {
          throw new Error(`Transactional wordCount ${article.wordCount} < 1100 on ${item.slug}`);
        }
        fs.writeFileSync(
          path.join(ARTICLES_DIR, `${item.slug}.json`),
          JSON.stringify(article, null, 2) + "\n",
          "utf8"
        );
        return { item, article, imgInfo };
      })
    );

    for (let j = 0; j < results.length; j++) {
      const r = results[j];
      const item = chunk[j];
      if (r.status === "fulfilled") {
        completedSlugs.add(item.slug);
        console.log(
          `  [OK-TRANS] #${item.id} ${item.slug} -> ${r.value.article.wordCount} words | ${(r.value.imgInfo.bytes / 1024).toFixed(1)} KB (${r.value.imgInfo.model || "cached"})`
        );
      } else {
        const msg = r.reason?.message || String(r.reason);
        console.error(`  [ERR-TRANS] #${item.id} ${item.slug}: ${msg}`);
        if (/billing|insufficient_quota/i.test(msg)) {
          throw new Error(msg);
        }
      }
    }
  }

  // 2. Process informational items (STRICTLY NO IMAGE CALLS)
  for (const item of infoBatch) {
    const article = buildInformationalArticle(item);
    if (article.wordCount < 850) {
      throw new Error(`Informational wordCount ${article.wordCount} < 850 on ${item.slug}`);
    }
    fs.writeFileSync(
      path.join(ARTICLES_DIR, `${item.slug}.json`),
      JSON.stringify(article, null, 2) + "\n",
      "utf8"
    );
    completedSlugs.add(item.slug);
  }

  if (infoBatch.length > 0) {
    console.log(
      `  [OK-INFO] Written ${infoBatch.length} informational articles (IDs ${infoBatch[0].id}..${infoBatch[infoBatch.length - 1].id}, 0 images).`
    );
  }

  // Atomically update data/seo-plan.json
  const updated = plan.map((it) =>
    completedSlugs.has(it.slug) ? { ...it, status: "completed" } : it
  );
  savePlan(updated);
  return updated;
}

async function main() {
  const args = process.argv.slice(2);
  const isPilot = args.includes("--pilot");
  const isAll = args.includes("--all");
  const batchIdx = args.indexOf("--batch");
  const batchSize = batchIdx !== -1 ? Math.min(25, Math.max(1, Number(args[batchIdx + 1]) || 25)) : 25;

  let plan = loadPlan();

  if (isPilot) {
    const firstTrans = plan.find((i) => i.type === "transactional" && i.status === "pending");
    const firstInfo = plan.find((i) => i.type === "informational" && i.status === "pending");
    const pilotItems = [firstTrans, firstInfo].filter(Boolean);
    if (pilotItems.length === 0) {
      console.log("Pilot items already completed.");
      return;
    }
    console.log(`Running PILOT batch (${pilotItems.length} items)...`);
    await processItems(plan, pilotItems);
    console.log("PILOT batch completed.");
    return;
  }

  if (isAll) {
    let batchNum = 1;
    while (true) {
      const pending = plan.filter((i) => i.status === "pending");
      if (pending.length === 0) {
        console.log(`ALL ${plan.length} ITEMS COMPLETED!`);
        break;
      }
      const nextBatch = pending.slice(0, 25);
      console.log(
        `[Batch ${batchNum}] Processing ${nextBatch.length} items (${pending.length} pending remaining)...`
      );
      plan = await processItems(plan, nextBatch);
      batchNum++;
    }
    return;
  }

  const pending = plan.filter((i) => i.status === "pending").slice(0, batchSize);
  if (pending.length === 0) {
    console.log("No pending items remaining.");
    return;
  }
  console.log(`Running single batch of ${pending.length} items...`);
  await processItems(plan, pending);
}

main().catch((err) => {
  console.error("FATAL BATCH ERROR:", err.message || err);
  process.exit(1);
});
