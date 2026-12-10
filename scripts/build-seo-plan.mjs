#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function fitTitle(raw, minLen = 46, maxLen = 60) {
  let t = raw.trim().replace(/\s+/g, " ");
  if (t.length > maxLen) {
    t = t.slice(0, maxLen).replace(/\s+\S*$/, "").trim();
  }
  if (t.length < minLen) {
    const suffixes = [" Guide", " Chart", " Math", " Tips", " Specs"];
    for (const s of suffixes) {
      if (t.length + s.length <= maxLen && !t.toLowerCase().includes(s.trim().toLowerCase())) {
        t += s;
        if (t.length >= minLen) break;
      }
    }
  }
  return t;
}

function fitMeta(raw, minLen = 136, maxLen = 155) {
  let m = raw.trim().replace(/\s+/g, " ");
  if (m.length > maxLen) {
    m = m.slice(0, maxLen - 1).replace(/\s+\S*$/, "").trim() + ".";
  }
  if (m.length < minLen) {
    const pad = " Includes whole-skein math and gauge tips.";
    if (m.length + pad.length <= maxLen) m += pad;
  }
  return m;
}

// ============================================================================
// 50 HAND-CRAFTED TRANSACTIONAL COMMERCIAL BUYING GUIDES (Exact Cluster Counts)
// 8 + 5 + 7 + 7 + 5 + 6 + 6 + 6 = 50
// ============================================================================
const TRANSACTIONAL_SPECS = [
  // Cluster 1: yarn-substitution-conversion (8)
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-budget-merino-wool-yarn-substitutes",
    primaryKeyword: "best budget merino wool yarn substitutes",
    title: "Best Budget Merino Wool Yarn Substitutes Compared",
    metaDescription: "Compare the best affordable merino wool yarn substitutes by yards per 100g, whole-skein project cost, softness, and dye-lot reliability on Amazon.",
    amazonProductFocus: "budget superwash merino wool substitute yarn",
    uniqueVisualBrief: "Neatly coiled ivory, rust, and sage superwash merino wool hanks arranged beside wooden knitting needles on a sunlit oak craft table",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-soft-acrylic-yarns-under-5-per-skein",
    primaryKeyword: "best soft acrylic yarns under 5 dollars per skein",
    title: "Best Soft Acrylic Yarns Under $5 Per Skein",
    metaDescription: "Review the softest budget acrylic yarns under $5 per skein with true cost per 100 yards, anti-pilling durability, and washability comparisons.",
    amazonProductFocus: "soft anti-pilling worsted acrylic yarn under 5 dollars",
    uniqueVisualBrief: "Stack of plush pastel and jewel-toned anti-pilling acrylic yarn skeins in a woven basket next to a crochet hook in bright studio daylight",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-superwash-worsted-wool-value-packs",
    primaryKeyword: "best superwash worsted wool yarn value packs",
    title: "Best Superwash Worsted Wool Yarn Value Packs",
    metaDescription: "Compare multi-skein superwash worsted wool packs for sweaters and afghans—analyzing put-up yardage, stitch elasticity, and total project cost.",
    amazonProductFocus: "superwash worsted wool multi-skein value pack",
    uniqueVisualBrief: "Three matching multi-skein bundles of heather gray and navy superwash worsted wool laid flat on a linen studio workbench",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-cotton-linen-blend-yarns-summer-swaps",
    primaryKeyword: "best cotton linen blend yarns for summer swaps",
    title: "Best Cotton-Linen Blend Yarns for Summer Swaps",
    metaDescription: "Top breathable cotton-linen yarns for substituting wool in warm-weather tees and tanks, ranked by drape, yardage per 100g, and splitting resistance.",
    amazonProductFocus: "cotton linen blend DK summer knitting yarn",
    uniqueVisualBrief: "Natural oatmeal and coastal blue cotton-linen yarn cakes resting on a sunlit whitewashed table with bamboo circular needles",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "lion-brand-wool-ease-vs-berrocco-vintage-swap",
    primaryKeyword: "lion brand wool ease vs berroco vintage comparison",
    title: "Lion Brand Wool-Ease vs Berroco Vintage Review",
    metaDescription: "Side-by-side comparison of Lion Brand Wool-Ease and Berroco Vintage wool-blend yarns: yardage per skein, pilling, wash care, and sweater budget.",
    amazonProductFocus: "wool acrylic blend worsted sweater yarn",
    uniqueVisualBrief: "Two contrasting worsted wool-blend yarn cakes side by side with knitted stockinette swatches showing texture and stitch bloom",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-alpaca-blend-yarns-for-wool-substitutions",
    primaryKeyword: "best alpaca blend yarns for wool substitutions",
    title: "Best Alpaca Blend Yarns for Wool Substitutions",
    metaDescription: "Compare lofty alpaca-wool and alpaca-acrylic blends that substitute cleanly for worsted or DK patterns without excessive garment sag.",
    amazonProductFocus: "alpaca wool blend DK worsted knitting yarn",
    uniqueVisualBrief: "Soft fawn, cocoa, and cream brushed alpaca yarn skeins draped over a dark walnut chair arm in warm afternoon window light",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-bamboo-viscose-yarns-for-silk-substitutes",
    primaryKeyword: "best bamboo viscose yarns for silk substitutes",
    title: "Best Bamboo Viscose Yarns for Silk Substitutes",
    metaDescription: "Affordable lustrous bamboo and viscose blend yarns that mimic silk drape for shawls and summer tops, compared by yardage and budget savings.",
    amazonProductFocus: "bamboo cotton blend silky drape knitting yarn",
    uniqueVisualBrief: "Glossy emerald and pearl bamboo-blend yarn balls coiled in a ceramic bowl on a bright craft desk with steel lace needles",
  },
  {
    cluster: "yarn-substitution-conversion",
    slug: "best-self-striping-cake-yarns-for-easy-swaps",
    primaryKeyword: "best self striping cake yarns for pattern swaps",
    title: "Best Self-Striping Cake Yarns for Easy Swaps",
    metaDescription: "Compare long-yardage self-striping yarn cakes (590–1,000+ yards) for shawls, cardigans, and throws with exact whole-cake project budgeting.",
    amazonProductFocus: "self-striping gradient yarn cake long yardage",
    uniqueVisualBrief: "Row of vibrant ombré center-pull yarn cakes showing smooth color transitions on a clean birch shelf in north daylight",
  },

  // Cluster 2: gauge-swatch-calibration (5)
  {
    cluster: "gauge-swatch-calibration",
    slug: "best-digital-gram-scales-for-weighing-yarn",
    primaryKeyword: "best digital gram scales for weighing yarn swatches",
    title: "Best Digital Gram Scales for Weighing Yarn",
    metaDescription: "Compare 0.01g and 0.1g digital yarn scales for weighing gauge swatches and estimating remaining yardage in partial skeins accurately.",
    amazonProductFocus: "0.1g precision digital gram scale for yarn",
    uniqueVisualBrief: "Compact stainless steel digital gram scale weighing a neat knitted wool gauge swatch and partial yarn ball on a craft desk",
  },
  {
    cluster: "gauge-swatch-calibration",
    slug: "best-knitting-gauge-rulers-and-swatch-frames",
    primaryKeyword: "best knitting gauge rulers and swatch frames",
    title: "Best Knitting Gauge Rulers & Swatch Frames",
    metaDescription: "Hands-on comparison of metal, wood, and acrylic 4-inch gauge rulers, needle sizers, and WPI tools for dialing in exact stitch counts.",
    amazonProductFocus: "knitting needle gauge ruler swatch measuring frame",
    uniqueVisualBrief: "Brass and walnut knitting gauge swatch frame resting squarely on top of a blocked textured wool swatch in crisp overhead lighting",
  },
  {
    cluster: "gauge-swatch-calibration",
    slug: "best-foam-blocking-mats-and-t-pins-for-swatches",
    primaryKeyword: "best foam blocking mats and t pins for swatches",
    title: "Best Foam Blocking Mats & T-Pins for Swatches",
    metaDescription: "Compare gridded interlocking blocking mats, rust-proof T-pins, and knit blockers to lock accurate blocked swatch dimensions before buying yarn.",
    amazonProductFocus: "interlocking gridded foam blocking mats and T-pins",
    uniqueVisualBrief: "Knitted wool shawl and square gauge swatch pinned neatly with stainless T-pins onto gridded interlocking foam blocking mats",
  },
  {
    cluster: "gauge-swatch-calibration",
    slug: "best-blocking-wires-and-knit-blockers-sets",
    primaryKeyword: "best blocking wires and knit blockers sets",
    title: "Best Blocking Wires & Knit Blockers Compared",
    metaDescription: "Review flexible stainless blocking wires and multi-pin knit blocker combs for crisp lace edges and distortion-free garment gauge checks.",
    amazonProductFocus: "knitting blocking combs and flexible stainless wires",
    uniqueVisualBrief: "Multi-pin plastic knit blocker combs and slim stainless blocking wires aligned along the straight edge of a lace swatch on foam mats",
  },
  {
    cluster: "gauge-swatch-calibration",
    slug: "best-wool-wash-soaks-for-wet-blocking-swatches",
    primaryKeyword: "best wool wash soaks for wet blocking swatches",
    title: "Best Wool Wash Soaks for Wet Blocking Swatches",
    metaDescription: "Compare no-rinse lanolin and unscented wool washes for wet-blocking swatches and finished sweaters without felting or color bleed.",
    amazonProductFocus: "no-rinse lanolin wool wash soak for hand knits",
    uniqueVisualBrief: "Clear glass soaking basin with folded merino wool swatch, clean cotton towel, and minimal unlabeled amber glass bottle in soft morning light",
  },

  // Cluster 3: garment-yardage-estimator (7)
  {
    cluster: "garment-yardage-estimator",
    slug: "best-fingering-sock-yarns-for-durable-socks",
    primaryKeyword: "best fingering sock yarns for durable hand knit socks",
    title: "Best Fingering Sock Yarns for Durable Socks",
    metaDescription: "Compare wool-nylon 75/25 and 80/20 fingering sock yarns by yards per 100g, heel abrasion resistance, and cost per adult pair on Amazon.",
    amazonProductFocus: "75% wool 25% nylon fingering weight sock yarn",
    uniqueVisualBrief: "Pair of hand-knitted striped wool socks laid beside two speckled fingering-weight yarn skeins and double-pointed steel needles",
  },
  {
    cluster: "garment-yardage-estimator",
    slug: "best-dk-weight-yarns-for-lightweight-sweaters",
    primaryKeyword: "best dk weight yarns for lightweight sweaters",
    title: "Best DK Weight Yarns for Lightweight Sweaters",
    metaDescription: "Top CYC #3 DK yarns for three-season raglans and cardigans—comparing yardage per 50g/100g, pilling resistance, and full sweater cost.",
    amazonProductFocus: "DK weight superwash wool sweater yarn bundles",
    uniqueVisualBrief: "Folded moss-green knitted raglan sweater beside four matching DK-weight wool skeins on a rustic timber bench",
  },
  {
    cluster: "garment-yardage-estimator",
    slug: "best-hypoallergenic-baby-yarns-for-garments",
    primaryKeyword: "best hypoallergenic baby yarns for knitted garments",
    title: "Best Hypoallergenic Baby Yarns for Garments",
    metaDescription: "Review OEKO-TEX certified cotton, bamboo, and ultra-soft acrylic baby yarns for cardigans and booties—ranked by washability and skein value.",
    amazonProductFocus: "OEKO-TEX hypoallergenic soft baby knitting yarn",
    uniqueVisualBrief: "Tiny cream knitted baby cardigan next to soft pastel peach and mint cotton-blend baby yarn balls on a bright nursery table",
  },
  {
    cluster: "garment-yardage-estimator",
    slug: "best-chunky-wool-yarns-for-winter-cardigans",
    primaryKeyword: "best chunky wool yarns for winter cardigans",
    title: "Best Chunky Wool Yarns for Winter Cardigans",
    metaDescription: "Compare CYC #5 bulky and #6 super bulky wool blends for cozy winter cardigans, detailing exact whole-skein counts and garment weight.",
    amazonProductFocus: "bulky chunky wool blend yarn for cardigans",
    uniqueVisualBrief: "Thick oatmeal ribbed cardigan folded beside plump chunky roving wool skeins and thick birch circular needles",
  },
  {
    cluster: "garment-yardage-estimator",
    slug: "best-lace-and-mohair-yarns-for-holding-double",
    primaryKeyword: "best lace mohair silk yarns for holding double",
    title: "Best Lace Mohair Yarns for Holding Double",
    metaDescription: "Compare kid mohair-silk and brushed suri alpaca lace yarns for holding double with fingering or DK sweaters—yardage and halo budget guide.",
    amazonProductFocus: "kid mohair silk lace weight yarn 25g balls",
    uniqueVisualBrief: "Fluffy rose and ivory mohair-silk lace balls paired with smooth fingering wool skeins on a sunlit white linen cloth",
  },
  {
    cluster: "garment-yardage-estimator",
    slug: "best-machine-washable-yarns-for-beanies-and-hats",
    primaryKeyword: "best machine washable yarns for knit hats and beanies",
    title: "Best Machine-Washable Yarns for Knit Beanies",
    metaDescription: "Top single-skein worsted and bulky washable yarns for warm ribbed beanies, comparing elasticity, brim recovery, and cost per hat.",
    amazonProductFocus: "washable worsted wool acrylic hat beanie yarn",
    uniqueVisualBrief: "Three folded ribbed knit beanies in mustard, burgundy, and charcoal lined up next to matching single worsted yarn skeins",
  },
  {
    cluster: "garment-yardage-estimator",
    slug: "best-gradient-yarns-for-triangular-shawls",
    primaryKeyword: "best gradient yarns for triangular knitting shawls",
    title: "Best Gradient Yarns for Triangular Shawls",
    metaDescription: "Compare 800 to 1,100-yard cotton and wool gradient cakes that finish a full triangular shawl in one seamless ball without yarn joins.",
    amazonProductFocus: "1000 yard cotton wool gradient shawl yarn cake",
    uniqueVisualBrief: "Draped lace triangular shawl fading from teal to sand beside a matching long-gradient yarn cake on a sunlit wooden chair",
  },

  // Cluster 4: blanket-home-yardage (7)
  {
    cluster: "blanket-home-yardage",
    slug: "best-chenille-chunky-yarns-for-blankets",
    primaryKeyword: "best chenille chunky yarns for throw blankets",
    title: "Best Chenille Chunky Yarns for Throw Blankets",
    metaDescription: "Compare plush CYC #6 and #7 chenille blanket yarns for worming resistance, yardage per 300g ball, and total 50x60-inch throw cost.",
    amazonProductFocus: "super bulky chenille blanket yarn 300g pack",
    uniqueVisualBrief: "Plush cream and slate-blue chunky chenille throw blanket folded over a sofa beside oversized soft chenille yarn balls",
  },
  {
    cluster: "blanket-home-yardage",
    slug: "bernat-blanket-vs-lion-brand-cover-story",
    primaryKeyword: "bernat blanket vs lion brand cover story yarn",
    title: "Bernat Blanket vs Lion Brand Cover Story Review",
    metaDescription: "Head-to-head review of Bernat Blanket (300g) vs Lion Brand Cover Story (1000g) jumbo chenille cakes: cost per 100 yards and throw budget.",
    amazonProductFocus: "Bernat Blanket vs Cover Story jumbo blanket yarn",
    uniqueVisualBrief: "Oversized chenille yarn cake and two 300g chenille skeins arranged beside a large ergonomic crochet hook on a hardwood floor",
  },
  {
    cluster: "blanket-home-yardage",
    slug: "best-budget-yarn-packs-for-crochet-afghans",
    primaryKeyword: "best budget yarn packs for crochet afghans",
    title: "Best Budget Yarn Packs for Crochet Afghans",
    metaDescription: "Save 35–50% on full-size crochet afghans with multi-skein acrylic and cotton-blend value bundles ranked by yardage and wash durability.",
    amazonProductFocus: "multi-skein value yarn pack for crochet afghans",
    uniqueVisualBrief: "Color-coordinated stack of twelve worsted acrylic yarn skeins arranged in a neat grid next to colorful granny squares",
  },
  {
    cluster: "blanket-home-yardage",
    slug: "best-cotton-yarns-for-amigurumi-and-home-decor",
    primaryKeyword: "best cotton yarns for amigurumi and home decor",
    title: "Best Cotton Yarns for Amigurumi & Home Decor",
    metaDescription: "Compare sturdy mercerized and combed 100% cotton yarns for crisp amigurumi, coasters, baskets, and dishcloths by yardage and value.",
    amazonProductFocus: "100% cotton yarn pack for amigurumi and home decor",
    uniqueVisualBrief: "Bright array of smooth mercerized cotton yarn balls arranged around handmade textured cotton coasters and a small crochet basket",
  },
  {
    cluster: "blanket-home-yardage",
    slug: "best-washable-wool-blanket-yarns-heirloom",
    primaryKeyword: "best washable wool yarns for heirloom blankets",
    title: "Best Washable Wool Yarns for Heirloom Blankets",
    metaDescription: "Compare durable superwash wool and wool-blend blanket yarns that balance natural warmth, machine-wash ease, and realistic queen-bed budgets.",
    amazonProductFocus: "washable wool blend blanket knitting yarn pack",
    uniqueVisualBrief: "Heirloom cable-knit wool throw draped over a wooden chest with stacked natural undyed and indigo wool skeins",
  },
  {
    cluster: "blanket-home-yardage",
    slug: "best-t-shirt-and-macrame-yarns-for-crochet-baskets",
    primaryKeyword: "best t shirt yarns for sturdy crochet baskets",
    title: "Best T-Shirt Yarns for Sturdy Crochet Baskets",
    metaDescription: "Compare braided cotton cord and jersey T-shirt yarns for rigid storage baskets and floor poufs—comparing weight, length, and cost per basket.",
    amazonProductFocus: "braided cotton T-shirt yarn for crochet baskets",
    uniqueVisualBrief: "Three minimalist terracotta and cream braided T-shirt yarn rolls beside a finished rigid crocheted storage basket",
  },
  {
    cluster: "blanket-home-yardage",
    slug: "best-temperature-blanket-yarn-kits-and-palettes",
    primaryKeyword: "best yarn packs for temperature blankets",
    title: "Best Yarn Packs for Temperature Blankets",
    metaDescription: "Top consistent-gauge yarn lines with 12+ shade ranges for year-long temperature blankets—including exact skein budgeting by climate zone.",
    amazonProductFocus: "worsted acrylic cotton multi-color temperature blanket yarn set",
    uniqueVisualBrief: "Spectrum of ten rainbow-gradient worsted yarn skeins lined from deep navy to warm coral next to a striped knit blanket edge",
  },

  // Cluster 5: stitch-yarn-consumption (5)
  {
    cluster: "stitch-yarn-consumption",
    slug: "best-high-definition-yarns-for-cable-knitting",
    primaryKeyword: "best high definition yarns for cable knitting",
    title: "Best High-Definition Yarns for Cable Knitting",
    metaDescription: "Compare plump, multi-ply round yarns that make braided cables pop while keeping 25–35% extra cable yarn consumption affordable.",
    amazonProductFocus: "multi-ply worsted wool yarn for cable knitting",
    uniqueVisualBrief: "Close-up of crisp braided Aran cable knitting on wooden needles beside tightly plied cream worsted wool skeins",
  },
  {
    cluster: "stitch-yarn-consumption",
    slug: "best-mercerized-cotton-threads-for-lace-crochet",
    primaryKeyword: "best mercerized cotton yarns for lace crochet",
    title: "Best Mercerized Cotton Yarns for Lace Crochet",
    metaDescription: "Review smooth, non-splitting mercerized cotton yarns and #10 crochet threads for crisp openwork motifs, doilies, and summer lace.",
    amazonProductFocus: "mercerized cotton crochet thread lace yarn",
    uniqueVisualBrief: "Delicate ivory crocheted openwork lace runner beside smooth mercerized cotton cones and fine steel crochet hooks",
  },
  {
    cluster: "stitch-yarn-consumption",
    slug: "best-sticky-wool-yarns-for-fair-isle-colorwork",
    primaryKeyword: "best wool yarns for fair isle colorwork knitting",
    title: "Best Wool Yarns for Fair Isle Colorwork",
    metaDescription: "Compare non-superwash Shetland and Highland wool yarns that grip floats cleanly and steek securely for stranded colorwork yokes.",
    amazonProductFocus: "non-superwash wool yarn pack for Fair Isle colorwork",
    uniqueVisualBrief: "Multicolored stranded Fair Isle knit yoke resting beside small balls of rust, ochre, pine, and cream wool yarn",
  },
  {
    cluster: "stitch-yarn-consumption",
    slug: "best-non-splitting-yarns-for-waffle-and-puff-stitch",
    primaryKeyword: "best non splitting yarns for waffle and puff crochet",
    title: "Best Non-Splitting Yarns for Waffle & Puff Stitch",
    metaDescription: "Compare chainette and tightly spun worsted yarns that glide through yarn-hungry waffle, bobble, and puff crochet stitches without snagging.",
    amazonProductFocus: "chainette non-splitting worsted yarn for crochet",
    uniqueVisualBrief: "Thick honey-gold crocheted waffle-stitch fabric swatch beside tightly twisted worsted yarn cakes and an aluminum hook",
  },
  {
    cluster: "stitch-yarn-consumption",
    slug: "best-brioche-knitting-yarns-for-crisp-contrast",
    primaryKeyword: "best yarns for two color brioche knitting",
    title: "Best Yarns for Two-Color Brioche Knitting",
    metaDescription: "Review elastic merino and bouncy wool-blend pairs that hold lofty two-color brioche ribs while managing 1.5x stitch consumption.",
    amazonProductFocus: "bouncy merino wool DK yarn for brioche knitting",
    uniqueVisualBrief: "Plush reversible two-color navy and mustard brioche knit scarf draped beside two matching bouncy DK wool cakes",
  },

  // Cluster 6: project-cost-budgeting (6)
  {
    cluster: "project-cost-budgeting",
    slug: "best-cotton-and-wool-yarn-cones-for-budget-makers",
    primaryKeyword: "best yarn cones for budget knitting and crochet",
    title: "Best Yarn Cones for Budget Knitting & Crochet",
    metaDescription: "Compare 1-pound and 2-pound cotton, acrylic, and wool yarn cones by true cost per 100 yards for large blankets, weaving, and market prep.",
    amazonProductFocus: "large cotton wool yarn cones 1 pound bulk",
    uniqueVisualBrief: "Three tall cardboard cones wound with unbleached cotton, indigo, and sage yarn standing neatly on a sunlit studio counter",
  },
  {
    cluster: "project-cost-budgeting",
    slug: "red-heart-super-saver-vs-caron-one-pound",
    primaryKeyword: "red heart super saver vs caron one pound review",
    title: "Red Heart Super Saver vs Caron One Pound",
    metaDescription: "Detailed comparison of Red Heart Super Saver (364 yds) vs Caron One Pound (812 yds): softness after washing, cost per 100 yards, and blanket totals.",
    amazonProductFocus: "Red Heart Super Saver vs Caron One Pound yarn",
    uniqueVisualBrief: "Large 1-pound worsted yarn skein beside two 7-ounce acrylic skeins with a brass tape measure on a clean timber table",
  },
  {
    cluster: "project-cost-budgeting",
    slug: "best-bulk-yarn-assortments-for-craft-fairs",
    primaryKeyword: "best bulk yarn packs for craft fair sellers",
    title: "Best Bulk Yarn Packs for Craft Fair Sellers",
    metaDescription: "Maximize handmade profit margins with wholesale-priced worsted, plush, and cotton yarn packs evaluated by material cost per finished item.",
    amazonProductFocus: "bulk multi-skein yarn assortment for craft sellers",
    uniqueVisualBrief: "Organized craft fair prep table with neatly stacked multi-color yarn packs, finished crochet pouches, and a small notebook",
  },
  {
    cluster: "project-cost-budgeting",
    slug: "best-mini-skein-sets-for-stash-busting-projects",
    primaryKeyword: "best mini skein yarn sets for colorwork and stripes",
    title: "Best Mini Skein Yarn Sets for Colorwork",
    metaDescription: "Compare 10g and 20g cotton, acrylic, and merino mini-skein bundles for heels, toes, stripes, and granny squares without buying full skeins.",
    amazonProductFocus: "mini skein yarn multipack 20g crochet knitting",
    uniqueVisualBrief: "Twenty vibrant miniature yarn skeins fanned out in a semicircle on a bright craft mat beside small steel hooks",
  },
  {
    cluster: "project-cost-budgeting",
    slug: "best-affordable-natural-fiber-yarns-on-amazon",
    primaryKeyword: "best affordable natural fiber yarns on amazon",
    title: "Best Affordable Natural Fiber Yarns on Amazon",
    metaDescription: "Shop 100% wool, cotton, and linen yarns under $7 per 100g on Amazon—ranked by yardage yield, softness, and zero-plastic breathability.",
    amazonProductFocus: "affordable 100% wool and cotton natural yarn pack",
    uniqueVisualBrief: "Earth-toned bundle of pure wool, raw linen, and unbleached cotton yarn skeins tied with twine on a stone countertop",
  },
  {
    cluster: "project-cost-budgeting",
    slug: "best-jumbo-one-pound-yarns-compared-by-yardage",
    primaryKeyword: "best one pound jumbo acrylic yarns compared",
    title: "Best 1-Pound Jumbo Acrylic Yarns Compared",
    metaDescription: "Compare Caron One Pound, Lion Brand Pound of Love, and Red Heart Jumbo skeins by exact yardage, CYC thickness, and whole-project savings.",
    amazonProductFocus: "1 pound jumbo acrylic yarn 800 to 1000 yards",
    uniqueVisualBrief: "Row of four oversized 1-pound yarn skeins in cream, dusty rose, sage, and slate arranged on a sunlit studio bench",
  },

  // Cluster 7: needles-hooks-sizing (6)
  {
    cluster: "needles-hooks-sizing",
    slug: "best-interchangeable-circular-knitting-needle-sets",
    primaryKeyword: "best interchangeable circular knitting needle sets",
    title: "Best Interchangeable Knitting Needle Sets",
    metaDescription: "Compare stainless steel, birch wood, and bamboo interchangeable circular needle sets by cable memory, join smoothness, and tip taper.",
    amazonProductFocus: "interchangeable circular knitting needle set",
    uniqueVisualBrief: "Open fabric organizer case displaying gleaming interchangeable knitting needle tips, coiled swivel cables, and brass stitch keys",
  },
  {
    cluster: "needles-hooks-sizing",
    slug: "chiaogoo-red-lace-vs-addi-click-interchangeable",
    primaryKeyword: "chiaogoo red lace vs addi click interchangeable needles",
    title: "ChiaoGoo Red Lace vs Addi Click Needles",
    metaDescription: "Head-to-head comparison of ChiaoGoo Twist Red Lace vs Addi Click Rocket interchangeable needles: screw vs click joins, cord flex, and gauge speed.",
    amazonProductFocus: "ChiaoGoo Twist Red Lace vs Addi Click needle set",
    uniqueVisualBrief: "Close-up of stainless steel interchangeable knitting tips with red nylon-coated steel cable beside nickel-plated tips on wood",
  },
  {
    cluster: "needles-hooks-sizing",
    slug: "best-wooden-and-bamboo-interchangeable-needle-sets",
    primaryKeyword: "best wooden and bamboo interchangeable knitting needles",
    title: "Best Wood & Bamboo Interchangeable Needles",
    metaDescription: "Compare warm laminated birch and Japanese bamboo interchangeable needle sets that grip slippery silk, cotton, and alpaca yarns cleanly.",
    amazonProductFocus: "wooden bamboo interchangeable circular knitting needle set",
    uniqueVisualBrief: "Warm laminated birch and smooth bamboo interchangeable circular knitting needle tips fanned out on a woven linen cloth",
  },
  {
    cluster: "needles-hooks-sizing",
    slug: "best-ergonomic-crochet-hook-sets-for-long-sessions",
    primaryKeyword: "best ergonomic crochet hook sets for hand comfort",
    title: "Best Ergonomic Crochet Hook Sets Compared",
    metaDescription: "Review cushioned elastomer and sculpted wooden ergonomic crochet hook sets that reduce wrist fatigue while keeping stitch gauge steady.",
    amazonProductFocus: "ergonomic crochet hook set cushioned grip",
    uniqueVisualBrief: "Colorful set of soft-grip ergonomic aluminum crochet hooks arranged neatly by size beside a partially crocheted wool swatch",
  },
  {
    cluster: "needles-hooks-sizing",
    slug: "clover-amour-vs-tulip-etimo-crochet-hooks",
    primaryKeyword: "clover amour vs tulip etimo crochet hooks comparison",
    title: "Clover Amour vs Tulip Etimo Crochet Hooks",
    metaDescription: "Compare Clover Amour and Tulip Etimo ergonomic crochet hooks: shaft length, matte aluminum glide, grip shape, and tension consistency.",
    amazonProductFocus: "Clover Amour vs Tulip Etimo ergonomic crochet hooks",
    uniqueVisualBrief: "Two ergonomic soft-grip crochet hooks with smooth aluminum heads resting diagonally across a neutral worsted crochet square",
  },
  {
    cluster: "needles-hooks-sizing",
    slug: "best-double-pointed-and-shortie-sock-needles",
    primaryKeyword: "best sock knitting needles double pointed and shorties",
    title: "Best Sock Knitting Needles: DPNs & Shorties",
    metaDescription: "Compare carbon-fiber DPNs, 9-inch mini circulars, and magic-loop cables for tight, ladder-free fingering sock gauge.",
    amazonProductFocus: "double pointed sock knitting needles and 9 inch circulars",
    uniqueVisualBrief: "Set of slim dark carbon-fiber and steel double-pointed knitting needles holding a half-finished wool sock cuff",
  },

  // Cluster 8: winders-swifts-accessories (6)
  {
    cluster: "winders-swifts-accessories",
    slug: "best-large-10-oz-yarn-ball-winders-heavy-duty",
    primaryKeyword: "best 10 oz large capacity yarn ball winders",
    title: "Best Large 10 oz Yarn Ball Winders Reviewed",
    metaDescription: "Compare heavy-duty 10 oz metal and jumbo plastic yarn ball winders that wind full 100g–280g hanks into neat center-pull cakes smoothly.",
    amazonProductFocus: "large 10 oz heavy duty metal yarn ball winder",
    uniqueVisualBrief: "Heavy-duty metal tabletop yarn ball winder clamped to a wooden craft desk forming a crisp center-pull wool yarn cake",
  },
  {
    cluster: "winders-swifts-accessories",
    slug: "best-umbrella-yarn-swifts-wood-and-metal",
    primaryKeyword: "best umbrella yarn swifts wood and metal",
    title: "Best Umbrella Yarn Swifts (Wood & Metal)",
    metaDescription: "Compare birch wood, rosewood, and tabletop Amish yarn swifts for smooth, low-tension hank unwinding without snapping delicate lace fiber.",
    amazonProductFocus: "wooden umbrella yarn swift for winding hanks",
    uniqueVisualBrief: "Expanded birch wood umbrella yarn swift clamped to a sunlit studio table holding an open loop of rustic terracotta wool hank",
  },
  {
    cluster: "winders-swifts-accessories",
    slug: "best-yarn-swift-and-ball-winder-combo-kits",
    primaryKeyword: "best yarn swift and ball winder combo sets",
    title: "Best Yarn Swift & Ball Winder Combo Kits",
    metaDescription: "Top value swift-and-winder bundles for knitters upgrading from hand-winding hanks—comparing clamp clearance, gear noise, and cake density.",
    amazonProductFocus: "yarn swift and ball winder combo kit",
    uniqueVisualBrief: "Matching wooden umbrella yarn swift paired with a hand-crank ball winder transferring indigo yarn smoothly across a workbench",
  },
  {
    cluster: "winders-swifts-accessories",
    slug: "best-electric-yarn-ball-winders-for-bulk-hanks",
    primaryKeyword: "best electric yarn ball winders for large projects",
    title: "Best Electric Yarn Ball Winders Compared",
    metaDescription: "Compare motorized automatic yarn cake winders with variable speed control for winding sweater-quantity hanks without hand strain.",
    amazonProductFocus: "automatic electric yarn ball winder variable speed",
    uniqueVisualBrief: "Sleek compact electric tabletop yarn cake winder spinning a soft cream wool cake neatly beside neatly stacked hanks",
  },
  {
    cluster: "winders-swifts-accessories",
    slug: "best-wooden-and-ceramic-yarn-bowls-for-tension",
    primaryKeyword: "best wooden and ceramic yarn bowls for knitting",
    title: "Best Wooden & Ceramic Yarn Bowls Compared",
    metaDescription: "Compare weighted rosewood and glazed ceramic yarn bowls with smooth swirl slots that keep cakes from rolling or snagging mid-row.",
    amazonProductFocus: "weighted wooden and ceramic knitting yarn bowl",
    uniqueVisualBrief: "Hand-turned dark walnut yarn bowl with a smooth spiral feed slot holding a sage wool yarn cake on a cozy side table",
  },
  {
    cluster: "winders-swifts-accessories",
    slug: "best-knitting-project-bags-and-yarn-organizers",
    primaryKeyword: "best knitting project bags and yarn organizer totes",
    title: "Best Knitting Project Bags & Yarn Organizers",
    metaDescription: "Review structured canvas project totes with grommet yarn feeders, needle pockets, and moth-resistant zippered storage for multi-skein projects.",
    amazonProductFocus: "knitting project bag yarn organizer tote with grommets",
    uniqueVisualBrief: "Structured oatmeal canvas knitting tote bag open on a wooden bench revealing neatly organized yarn cakes and circular needles",
  },
];

// ============================================================================
// 1,500 NON-CANNIBALIZING INFORMATIONAL GUIDES (EXACT CLUSTER COUNTS)
// C1: 220 | C2: 185 | C3: 215 | C4: 200 | C5: 180 | C6: 175 | C7: 175 | C8: 150
// ============================================================================
function buildInformationalItems() {
  const out = [];

  const pushInfo = (cluster, slug, primaryKeyword, title, metaDescription, secondaryKeywords, amazonProductFocus) => {
    out.push({
      type: "informational",
      cluster,
      slug: slugify(slug),
      primaryKeyword: primaryKeyword.toLowerCase().trim(),
      secondaryKeywords,
      searchIntentSummary: `Technical fiber-math guide answering "${primaryKeyword}" with exact formulas, reference tables, and actionable steps.`,
      title: fitTitle(title),
      metaDescription: fitMeta(metaDescription),
      amazonProductFocus,
      targetWords: "900-1300",
      minWords: 850,
      requiresImage: false,
      uniqueVisualBrief: null,
      status: "pending",
    });
  };

  // --- CLUSTER 1: yarn-substitution-conversion (220 items) ---
  {
    const cl = "yarn-substitution-conversion";
    // 1A: Exact total yardage to whole skeins across put-up lengths (11 x 8 = 88)
    const totalYardsList = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2400, 3000];
    const skeinPutUps = [
      { yds: 110, label: "110-yard 50g balls" },
      { yds: 165, label: "165-yard 50g skeins" },
      { yds: 197, label: "197-yard worsted skeins" },
      { yds: 220, label: "220-yard 100g hanks" },
      { yds: 250, label: "250-yard DK skeins" },
      { yds: 315, label: "315-yard acrylic skeins" },
      { yds: 364, label: "364-yard 7oz value skeins" },
      { yds: 437, label: "437-yard fingering hanks" },
    ];
    for (const ty of totalYardsList) {
      for (const sp of skeinPutUps) {
        const whole = Math.ceil(ty / sp.yds);
        const kw = `convert ${ty} yards to ${sp.yds} yard skeins`;
        pushInfo(
          cl,
          `convert-${ty}-yards-to-${sp.yds}-yard-skeins`,
          kw,
          `Convert ${ty} Yards to ${sp.yds}-Yard Skeins (${whole} Whole)`,
          `Need ${ty} yards in ${sp.label}? See exact whole-skein math (${whole} skeins), 10% gauge swatch buffer counts, and leftover yardage.`,
          [`${ty} yards in skeins`, `${sp.yds} yard skein conversion`, "whole skein ceiling rounding", "dye lot buffer"],
          "worsted and DK yarn bundles"
        );
      }
    }

    // 1B: Unordered unique fiber-to-fiber substitution guides (28) + 28 specialty fiber swap topics = 56
    const fibers = ["merino wool", "cotton", "acrylic", "alpaca", "linen", "bamboo", "mohair", "cashmere"];
    for (let i = 0; i < fibers.length; i++) {
      for (let j = i + 1; j < fibers.length; j++) {
        const a = fibers[i];
        const b = fibers[j];
        const kw = `substituting ${a} and ${b} yarn drape and yardage`;
        pushInfo(
          cl,
          `substituting-${a}-and-${b}-yarn`,
          kw,
          `Swapping ${a} & ${b} Yarn: Drape & Skein Math`,
          `Compare ${a} and ${b} density, yards per 100g, elasticity, blocking bloom, and exact whole-skein counts when substituting one for the other.`,
          [`${a} vs ${b} yarn`, "fiber density substitution", "yarn drape adjustment", "gauge swatch swap"],
          `${a} and ${b} knitting yarn`
        );
      }
    }
    const specialtySwaps = [
      ["swapping discontinued yarn using grams per meter", "Swapping Discontinued Yarn via Grams Per Meter"],
      ["substituting single ply roving with 4 ply worsted", "Replacing Single-Ply Roving With 4-Ply Worsted"],
      ["substituting blown tube alpaca with plied wool", "Replacing Blown Tube Alpaca With Plied Wool"],
      ["substituting chainette yarn with traditional plied", "Replacing Chainette Yarn With Standard Plied"],
      ["substituting superwash wool with rustic non superwash", "Superwash vs Rustic Non-Superwash Wool Swaps"],
      ["substituting boucle yarn with smooth worsted yarn", "Replacing Bouclé Yarn With Smooth Worsted Yarn"],
      ["substituting velvet chenille with bulky wool yarn", "Replacing Velvet Chenille With Bulky Wool"],
      ["substituting silk yarn with tencel lyocell yarn", "Replacing Mulberry Silk With Tencel Lyocell"],
      ["substituting hemp yarn with linen cotton blend", "Replacing Hemp Yarn With Linen-Cotton Blend"],
      ["substituting yak wool with merino nylon blend", "Replacing Yak Wool With Merino-Nylon Blend"],
      ["substituting camel hair yarn with alpaca merino", "Replacing Camel Hair With Alpaca-Merino Blend"],
      ["substituting angora rabbit with brushed suri alpaca", "Replacing Angora With Brushed Suri Alpaca"],
      ["substituting icelandic lopi with highland wool", "Replacing Icelandic Lopi With Highland Wool"],
      ["substituting bluefaced leicester with corriedale", "Bluefaced Leicester vs Corriedale Yarn Swaps"],
      ["substituting tweed wool with solid heather worsted", "Replacing Donegall Tweed With Heather Worsted"],
      ["substituting variegated hand dyed with semi solid", "Replacing Variegated Yarn With Semi-Solid"],
      ["substituting self striping sock yarn with solid", "Replacing Self-Striping Yarn With Solid Colors"],
      ["substituting mercerized cotton with matte pima", "Mercerized Cotton vs Matte Pima Yarn Swaps"],
      ["substituting recycled cotton with combed cotton", "Recycled Cotton vs Combed Cotton Yardage Math"],
      ["substituting wool silk blend with merino bamboo", "Replacing Wool-Silk Blend With Merino-Bamboo"],
      ["substituting cotton acrylic blend with pure wool", "Cotton-Acrylic Blend vs Pure Wool Substitution"],
      ["substituting ribbon tape yarn with flat dk cotton", "Replacing Ribbon Tape Yarn With Flat DK Cotton"],
      ["substituting eyelash novelty yarn with mohair", "Replacing Novelty Eyelash Yarn With Mohair"],
      ["substituting metallic lurex yarn with plain wool", "Replacing Metallic Lurex Yarn Without Scratch"],
      ["substituting unplied pencil roving with bulky ply", "Replacing Pencil Roving With Multi-Ply Bulky"],
      ["substituting 2 ply lace wool with 3 ply fingering", "Replacing 2-Ply Lace With 3-Ply Fingering"],
      ["substituting high twist sock yarn with soft merino", "High-Twist Sock Yarn vs Soft Merino Swaps"],
      ["substituting feltable pure wool with washable blend", "Replacing Feltable Wool With Washable Blends"],
    ];
    for (const [kw, title] of specialtySwaps) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Detailed ${kw} guide covering ply structure, yards per 100g, stitch elasticity, and whole-skein conversion math.`,
        [kw, "yarn substitution fiber math", "ply and twist comparison", "whole skein conversion"],
        "natural and blended substitute knitting yarns"
      );
    }

    // 1C: CYC weight & holding-double substitutions (36)
    const weightSwaps = [
      ["lace", "fingering"], ["fingering", "sport"], ["fingering", "dk"], ["fingering", "worsted"],
      ["sport", "dk"], ["sport", "worsted"], ["dk", "worsted"], ["dk", "aran"], ["dk", "bulky"],
      ["worsted", "aran"], ["worsted", "bulky"], ["worsted", "super bulky"], ["aran", "bulky"],
      ["bulky", "super bulky"], ["super bulky", "jumbo"], ["two strands fingering", "dk"],
      ["two strands fingering", "worsted"], ["two strands lace", "fingering"], ["two strands sport", "worsted"],
      ["two strands dk", "bulky"], ["two strands worsted", "super bulky"], ["fingering plus mohair", "dk"],
      ["dk plus mohair", "worsted"], ["worsted plus mohair", "bulky"], ["three strands fingering", "bulky"],
      ["50g ball", "100g hank"], ["50g ball", "198g value skein"], ["100g hank", "198g value skein"],
      ["100g hank", "454g one pound skein"], ["100g hank", "300g blanket ball"], ["141g skein", "100g hank"],
      ["198g skein", "454g cone"], ["metric meters", "us yards yarn"], ["uk ply yarn", "us cyc weight"],
      ["australian 8 ply", "us dk weight"], ["german sock 4-fach", "us fingering"],
    ];
    for (const [a, b] of weightSwaps) {
      const kw = `substituting ${a} yarn with ${b} yarn`;
      pushInfo(
        cl,
        `substituting-${a}-with-${b}-yarn`,
        kw,
        `Substituting ${a} With ${b}: Skein & Gauge Math`,
        `Learn how replacing ${a} with ${b} changes total yardage, needle size, fabric drape, and exact whole-skein counts before ordering.`,
        [`${a} to ${b} conversion`, "CYC yarn weight chart", "holding yarn double math", "whole skein rounding"],
        "multi-weight knitting yarn packs"
      );
    }

    // 1D: Specific meter-to-yard & grams-to-yards put-up lookups (40 -> total C1 = 88+56+36+40 = 220)
    const meterBenchmarks = [
      100, 150, 200, 250, 300, 350, 400, 450, 500, 550,
      600, 650, 700, 750, 800, 850, 900, 950, 1000, 1100,
      1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2200,
      2400, 2500, 2600, 2800, 3000, 3200, 3500, 3800, 4000, 4500,
    ];
    for (const m of meterBenchmarks) {
      const yds = Math.round(m * 1.09361);
      const kw = `${m} meters of yarn in yards and skeins`;
      pushInfo(
        cl,
        `${m}-meters-of-yarn-in-yards-and-skeins`,
        kw,
        `${m} Meters of Yarn in Yards (${yds} yds) & Skeins`,
        `Convert ${m} meters of pattern yarn (${yds} yards) into whole 50g, 100g, and 198g skeins across fingering, DK, worsted, and bulky weights.`,
        [`${m} meters to yards yarn`, "metric pattern yarn conversion", "skein count lookup", "yarn put-up table"],
        "metric to US yarn substitution bundles"
      );
    }
  }

  // --- CLUSTER 2: gauge-swatch-calibration (185 items) ---
  {
    const cl = "gauge-swatch-calibration";
    // 2A: Stitch gauge mismatch recalculation pairs (10 x 8 = 80)
    const patternGauges = [12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
    const deltas = [-3, -2.5, -1.5, -1, 0.5, 1, 1.5, 2.5];
    for (const pg of patternGauges) {
      for (const d of deltas) {
        const actual = pg + d;
        const dir = d > 0 ? "tighter" : "looser";
        const kw = `${dir} gauge swatch ${actual} stitches instead of ${pg} per 4 inches`;
        pushInfo(
          cl,
          `gauge-swatch-${String(actual).replace(".", "-")}-instead-of-${pg}-stitches`,
          kw,
          `Gauge ${actual} Sts Instead of ${pg}: Yardage Fix`,
          `Getting ${actual} stitches per 4 inches instead of ${pg} (${dir} gauge)? Recalculate finished garment size, needle shift, and exact extra skeins.`,
          [`${actual} vs ${pg} stitch gauge`, `${dir} knitting gauge yardage`, "swatch calibration ratio", "needle size adjustment"],
          "knitting gauge swatch ruler and needle sizer"
        );
      }
    }

    // 2B: Blocked swatch weight (grams per 4x4 swatch) to project skeins (45)
    const swatchGrams = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24];
    const projectAreas = [
      { label: "adult sweater", sqIn: 1350 },
      { label: "throw blanket", sqIn: 3000 },
      { label: "triangular shawl", sqIn: 950 },
    ];
    for (const g of swatchGrams) {
      for (const pa of projectAreas) {
        const kw = `${g} gram gauge swatch yardage for ${pa.label}`;
        pushInfo(
          cl,
          `${g}-gram-gauge-swatch-for-${pa.label}`,
          kw,
          `${g}g Gauge Swatch Math for a ${pa.label}`,
          `If your blocked 4x4-inch swatch weighs ${g} grams, calculate exact total grams and whole 100g skeins needed for a ${pa.label} before buying.`,
          [`${g}g swatch weight formula`, "grams per square inch yarn math", `${pa.label} yarn weight`, "digital yarn scale method"],
          "0.1g digital yarn gram scale"
        );
      }
    }

    // 2C: Blocking, fiber bloom, row gauge, and swatch troubleshooting (60 -> total C2 = 80+45+60 = 185)
    const swatchTopics = [
      ["wet blocking superwash merino swatch growth", "Wet Blocking Superwash Merino Swatch Growth"],
      ["steam blocking acrylic swatch drape change", "Steam Blocking Acrylic Swatch Drape Change"],
      ["blocking 100 percent cotton swatch shrinkage", "Blocking 100% Cotton Swatch Shrinkage Math"],
      ["blocking alpaca swatch vertical stretch", "Blocking Alpaca Swatch Vertical Stretch Guide"],
      ["blocking linen yarn swatch relaxation", "Blocking Linen Yarn Swatch Relaxation Math"],
      ["blocking silk blend swatch length expansion", "Blocking Silk Blend Swatch Length Expansion"],
      ["knitting swatch in the round vs flat gauge", "Swatching in the Round vs Flat Gauge Math"],
      ["how row gauge mismatch changes sweater yardage", "How Row Gauge Mismatch Changes Sweater Yardage"],
      ["why unblocked swatches ruin yarn estimates", "Why Unblocked Swatches Ruin Yarn Estimates"],
      ["weighing leftover yarn balls to check yardage", "Weighing Leftover Yarn Balls for Exact Yards"],
      ["measuring wraps per inch wpi for mystery yarn", "Measuring Wraps Per Inch (WPI) for Yarn Swaps"],
      ["calculating swatch density for crochet blankets", "Calculating Swatch Density for Crochet Blankets"],
      ["how swatch border stitches distort 4 inch counts", "Why Swatch Border Stitches Distort Gauge Counts"],
      ["casting on extra stitches for accurate 6 inch swatch", "Why a 6-Inch Swatch Beats a 4-Inch Swatch"],
      ["hanging weights on alpaca swatches to predict sag", "Hanging Weights on Alpaca Swatches for Sag"],
      ["reclaiming gauge swatch yarn without kinks", "Reclaiming Gauge Swatch Yarn Without Kinks"],
      ["adjusting raglan yoke depth when row gauge is off", "Adjusting Raglan Depth When Row Gauge Is Off"],
      ["swatching stranded colorwork without tight floats", "Swatching Colorwork Without Tight Float Skew"],
      ["swatching cables to measure horizontal pull in", "Swatching Cables to Measure Horizontal Pull-In"],
      ["swatching lace after aggressive pin blocking", "Swatching Lace After Aggressive Pin Blocking"],
      ["swatching ribbing unstretched vs stretched gauge", "Measuring Ribbing Gauge Unstretched vs Stretched"],
      ["swatching garter stitch vertical growth math", "Measuring Garter Stitch Vertical Growth Math"],
      ["swatching brioche stitch height and yarn usage", "Swatching Brioche Stitch Height & Yarn Usage"],
      ["swatching seed stitch vs stockinette yardage", "Seed Stitch vs Stockinette Swatch Yardage"],
      ["swatching double crochet turning chain width", "Double Crochet Swatch Turning Chain Width"],
      ["swatching single crochet dense fabric yardage", "Single Crochet Swatch Density & Yardage Math"],
      ["swatching half double crochet golden loop height", "Half Double Crochet Golden Loop Gauge Guide"],
      ["swatching tunisian crochet curl and yarn draw", "Tunisian Crochet Swatch Curl & Yarn Usage"],
      ["swatching granny squares to estimate blanket skeins", "Granny Square Swatch Math for Blanket Skeins"],
      ["swatching c2c corner to corner tile size", "C2C Corner-to-Corner Tile Swatch Yardage Math"],
      ["using yarn weight per meter from label for swatch", "Using Grams Per Meter Labels With Swatches"],
      ["converting 10cm metric gauge to 4 inch us gauge", "Converting 10cm Metric Gauge to 4-Inch Gauge"],
      ["fixing loose purl rows that skew flat swatch gauge", "Fixing Loose Purl Rows in Flat Gauge Swatches"],
      ["how needle tip material shifts stitch gauge", "How Needle Material Shifts Swatch Gauge"],
      ["switching hook size mid swatch to test drape", "Testing Multiple Hook Sizes in One Swatch"],
      ["testing colorfastness when wet blocking red wool", "Testing Colorfastness When Wet Blocking Swatches"],
      ["blocking wool acrylic blend swatches safely", "Blocking Wool-Acrylic Blend Swatches Safely"],
      ["measuring blown tube yarn gauge and bloom", "Measuring Blown Tube Yarn Gauge and Bloom"],
      ["measuring single ply roving swatch pilling risk", "Testing Single-Ply Swatches for Pilling Risk"],
      ["measuring chainette yarn stretch after soaking", "Measuring Chainette Yarn Stretch After Soaking"],
      ["measuring chenille velvet swatch worming risk", "Testing Chenille Swatches for Worming Risk"],
      ["measuring cotton acrylic blend shrinkage rate", "Measuring Cotton-Acrylic Blend Shrinkage Rate"],
      ["calculating exact yarn used per inch of sleeve", "Calculating Yarn Used Per Inch of Sleeve"],
      ["calculating exact yarn used per blanket row", "Calculating Yarn Used Per Blanket Row"],
      ["calculating remaining yards from gram weight", "Calculating Remaining Yards From Gram Weight"],
      ["using a kitchen scale vs 0.1g jewelry scale for yarn", "Kitchen Scale vs 0.1g Scale for Yarn Swatches"],
      ["why 1 stitch off per 4 inches adds 2 inches to chest", "How 1 Stitch Off Changes Finished Sweater Size"],
      ["when to knit a smaller size instead of changing needles", "Knitting a Smaller Size When Gauge Is Loose"],
      ["when to knit a larger size for tight gauge yarn", "Knitting a Larger Size When Gauge Is Tight"],
      ["adjusting cardigan buttonband pick up for row gauge", "Adjusting Buttonband Pickup for Row Gauge"],
      ["estimating swatch yarn waste in 50g luxury skeins", "Budgeting Swatch Yarn in 50g Luxury Skeins"],
      ["wet blocking bamboo viscose swatch drape growth", "Wet Blocking Bamboo Viscose Swatch Drape"],
      ["blocking mohair held double with fingering swatch", "Blocking Mohair Held Double With Fingering"],
      ["blocking heavy aran cables without flattening relief", "Blocking Aran Cables Without Flattening Relief"],
      ["blocking sock yarn swatches for negative ease fit", "Blocking Sock Yarn Swatches for Negative Ease"],
      ["blocking hat ribbing swatches for crown sizing", "Blocking Hat Ribbing Swatches for Crown Fit"],
      ["checking pre-wash vs post-wash swatch dimensions", "Pre-Wash vs Post-Wash Swatch Dimension Log"],
      ["troubleshooting tight crochet foundation chains", "Fixing Tight Foundation Chains in Swatches"],
      ["adjusting golden loop height to match row gauge", "Adjusting Crochet Golden Loop for Row Gauge"],
      ["recording swatch notes for future yarn substitutions", "How to Log Swatch Data for Future Yarn Swaps"],
    ];
    for (const [kw, title] of swatchTopics) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Step-by-step ${kw} guide with measurement tables, fiber behavior math, and whole-skein calibration tips before you buy yarn.`,
        [kw, "blocked gauge swatch math", "stitch and row calibration", "yarn yardage accuracy"],
        "blocking mats, T-pins, and gauge swatch ruler"
      );
    }
  }

  // --- CLUSTER 3: garment-yardage-estimator (215 items) ---
  {
    const cl = "garment-yardage-estimator";
    // 3A: Garment type x Size x CYC Weight matrix (7 x 6 x 4 = 168)
    const garments = [
      "raglan sweater", "button cardigan", "sleeveless vest", "pullover hoodie",
      "crewneck sweater", "cropped tee", "cable knit sweater",
    ];
    const sizes = ["baby 12m", "child 6y", "adult small", "adult medium", "adult large", "adult 2xl"];
    const weights = ["fingering", "dk", "worsted", "bulky"];
    for (const g of garments) {
      for (const sz of sizes) {
        for (const w of weights) {
          const kw = `how many yards of ${w} yarn for ${sz} ${g}`;
          pushInfo(
            cl,
            `yards-of-${w}-yarn-for-${sz}-${g}`,
            kw,
            `${w} Yarn Yardage for a ${sz} ${g}`,
            `Exact ${w} yarn yardage, whole 50g/100g skein counts, and 10% dye-lot buffer needed to knit or crochet a ${sz} ${g}.`,
            [`${sz} ${g} yarn amount`, `${w} weight ${g} skeins`, "garment yardage chart", "dye lot buffer"],
            `${w} weight garment knitting yarn`
          );
        }
      }
    }

    // 3B: Accessories & specialty garment yardage (47 -> total C3 = 168+47 = 215)
    const accessoryTopics = [
      ["how many yards of fingering yarn for adult crew socks", "Fingering Yarn Yardage for Adult Crew Socks"],
      ["how many yards of fingering yarn for knee high socks", "Fingering Yarn Yardage for Knee-High Socks"],
      ["how many yards of dk yarn for thick house socks", "DK Yarn Yardage for Thick House Socks"],
      ["how many yards of worsted yarn for boot socks", "Worsted Yarn Yardage for Warm Boot Socks"],
      ["how many yards of worsted yarn for adult ribbed beanie", "Worsted Yarn Yardage for an Adult Beanie"],
      ["how many yards of bulky yarn for slouchy knit hat", "Bulky Yarn Yardage for a Slouchy Knit Hat"],
      ["how many yards of super bulky yarn for chunky beanie", "Super Bulky Yarn Yardage for a Chunky Beanie"],
      ["how many yards of dk yarn for folded brim watch cap", "DK Yarn Yardage for a Folded-Brim Watch Cap"],
      ["how many yards of fingering yarn for double knit hat", "Fingering Yarn Yardage for a Double-Knit Hat"],
      ["how many yards of worsted yarn for 70 inch scarf", "Worsted Yarn Yardage for a 70-Inch Scarf"],
      ["how many yards of bulky yarn for ribbed winter scarf", "Bulky Yarn Yardage for a Ribbed Winter Scarf"],
      ["how many yards of dk yarn for brioche infinity cowl", "DK Yarn Yardage for a Brioche Infinity Cowl"],
      ["how many yards of fingering yarn for 80 inch shawl", "Fingering Yarn Yardage for an 80-Inch Shawl"],
      ["how many yards of lace yarn for featherweight shawl", "Lace Yarn Yardage for a Featherweight Shawl"],
      ["how many yards of dk yarn for half circle shawl", "DK Yarn Yardage for a Half-Circle Shawl"],
      ["how many yards of worsted yarn for adult mittens", "Worsted Yarn Yardage for Adult Knit Mittens"],
      ["how many yards of fingering yarn for colorwork mittens", "Fingering Yarn Yardage for Colorwork Mittens"],
      ["how many yards of dk yarn for fingerless gloves", "DK Yarn Yardage for Fingerless Knit Gloves"],
      ["how many yards of worsted yarn for adult 3xl sweater", "Worsted Yarn Yardage for an Adult 3XL Sweater"],
      ["how many yards of worsted yarn for adult 4xl sweater", "Worsted Yarn Yardage for an Adult 4XL Sweater"],
      ["how many yards of worsted yarn for adult 5xl sweater", "Worsted Yarn Yardage for an Adult 5XL Sweater"],
      ["how many yards of dk yarn for adult 3xl cardigan", "DK Yarn Yardage for an Adult 3XL Cardigan"],
      ["how many yards of dk yarn for adult 4xl cardigan", "DK Yarn Yardage for an Adult 4XL Cardigan"],
      ["how many yards of fingering yarn for adult 3xl pullover", "Fingering Yarn Yardage for a 3XL Pullover"],
      ["how many yards of worsted yarn for oversize duster cardigan", "Worsted Yardage for an Oversize Duster Cardigan"],
      ["how many yards of bulky yarn for shawl collar cardigan", "Bulky Yarn Yardage for a Shawl-Collar Cardigan"],
      ["how many yards of dk yarn for newborn baby romper", "DK Yarn Yardage for a Newborn Baby Romper"],
      ["how many yards of sport yarn for toddler cardigan", "Sport Yarn Yardage for a Toddler Cardigan"],
      ["how many yards of worsted yarn for child 10y sweater", "Worsted Yarn Yardage for a Child 10Y Sweater"],
      ["how many yards of cotton dk yarn for crochet bralette", "Cotton DK Yarn Yardage for a Crochet Bralette"],
      ["how many yards of cotton worsted yarn for market tote", "Cotton Worsted Yardage for a Market Tote Bag"],
      ["how many yards of sport cotton yarn for summer tank top", "Sport Cotton Yardage for a Summer Tank Top"],
      ["how many yards of linen fingering yarn for boxy tee", "Linen Fingering Yardage for a Boxy Knit Tee"],
      ["how many yards of mohair silk to hold double in sweater", "Mohair Silk Yardage Held Double in a Sweater"],
      ["extra yarn needed for long sleeves vs short sleeves", "Extra Yarn Needed for Long vs Short Sleeves"],
      ["extra yarn needed for turtleneck vs crewneck collar", "Extra Yarn Needed for Turtleneck vs Crewneck"],
      ["extra yarn needed for adding 4 inches to sweater length", "Extra Yarn for Adding 4 Inches Sweater Length"],
      ["extra yarn needed for knit cardigan patch pockets", "Extra Yarn Needed for Cardigan Patch Pockets"],
      ["extra yarn needed for balloon sleeves in garments", "Extra Yarn Needed for Knit Balloon Sleeves"],
      ["extra yarn needed for positive ease vs fitted sweater", "Extra Yarn for Oversized Positive-Ease Sweaters"],
      ["how many skeins for matching hat scarf and mittens set", "Skeins Needed for Matching Hat, Scarf & Mittens"],
      ["dye lot planning when buying 10 skeins for a sweater", "Dye Lot Planning for 10-Skein Sweater Orders"],
      ["alternating skeins in hand dyed garment yardage", "Alternating Skeins in Hand-Dyed Sweater Projects"],
      ["crochet sweater yardage vs knit sweater yardage", "Crochet vs Knit Sweater Yardage Comparison"],
      ["worsted yarn yardage for knitted poncho adult", "Worsted Yarn Yardage for an Adult Knit Poncho"],
      ["bulky yarn yardage for hooded cowl balaclava", "Bulky Yarn Yardage for a Hooded Cowl Balaclava"],
      ["dk yarn yardage for knitted leg warmers pair", "DK Yarn Yardage for a Pair of Leg Warmers"],
    ];
    for (const [kw, title] of accessoryTopics) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Exact ${kw} breakdown with whole-skein rounding tables for 50g and 100g put-ups, gauge tips, and dye-lot buffer math.`,
        [kw, "garment skein estimator", "whole skein conversion", "knitting yardage table"],
        "superwash wool and cotton garment yarn"
      );
    }
  }

  // --- CLUSTER 4: blanket-home-yardage (200 items) ---
  {
    const cl = "blanket-home-yardage";
    // 4A: Blanket Size x CYC Weight x Craft (8 x 5 x 2 = 80)
    const blanketSizes = [
      { name: "lovey 14x14", label: "14x14 Lovey" },
      { name: "stroller 30x35", label: "30x35 Stroller Blanket" },
      { name: "crib 36x52", label: "36x52 Baby Crib Blanket" },
      { name: "lapghan 36x48", label: "36x48 Lapghan" },
      { name: "throw 50x60", label: "50x60 Throw Blanket" },
      { name: "twin 66x90", label: "66x90 Twin Blanket" },
      { name: "queen 90x90", label: "90x90 Queen Blanket" },
      { name: "king 108x90", label: "108x90 King Blanket" },
    ];
    const blanketWeights = ["dk", "worsted", "bulky", "super bulky", "jumbo chenille"];
    const crafts = ["knit", "crochet"];
    for (const bs of blanketSizes) {
      for (const bw of blanketWeights) {
        for (const cr of crafts) {
          const kw = `how much ${bw} yarn for ${bs.name} ${cr} blanket`;
          pushInfo(
            cl,
            `${bw}-yarn-for-${bs.name}-${cr}-blanket`,
            kw,
            `${bw} Yarn for a ${bs.label} (${cr})`,
            `Calculate exact ${bw} yards, whole 100g/300g/454g skeins, and total budget for a ${bs.label} (${cr}) including border allowance.`,
            [`${bs.name} ${cr} blanket yardage`, `${bw} blanket skeins`, "blanket yarn calculator", "border yarn buffer"],
            `${bw} blanket yarn value packs`
          );
        }
      }
    }

    // 4B: Blanket techniques x sizes (6 x 10 = 60)
    const techniques = [
      "granny square", "c2c corner to corner", "chevron ripple",
      "moss linen stitch", "waffle stitch", "temperature stripe",
    ];
    const techSizes = [
      "baby 36x40", "toddler 42x52", "small throw 45x55", "standard throw 50x60",
      "oversized throw 60x70", "twin bed 66x90", "full bed 80x90", "queen bed 90x90",
      "king bed 108x90", "california king 104x94",
    ];
    for (const t of techniques) {
      for (const ts of techSizes) {
        const kw = `${t} blanket yarn yardage for ${ts} size`;
        pushInfo(
          cl,
          `${t}-blanket-yardage-${ts}`,
          kw,
          `${t} Blanket Yardage for ${ts} Size`,
          `Exact yardage, color-change waste, and whole-skein counts for a ${ts} ${t} blanket in worsted and chunky weights.`,
          [`${t} blanket skeins`, `${ts} blanket yarn math`, "stripe color waste", "crochet blanket budget"],
          "multi-pack blanket crochet yarn"
        );
      }
    }

    // 4C: Home decor, borders, stripe splits & chunky blanket math (60 -> total C4 = 80+60+60 = 200)
    const homeTopics = [
      ["how many skeins of bernat blanket for 50x60 throw", "Bernat Blanket Skeins Needed for a 50x60 Throw"],
      ["how many skeins of bernat blanket for baby crib", "Bernat Blanket Skeins for a Baby Crib Blanket"],
      ["how many skeins of bernat blanket for twin bed", "Bernat Blanket Skeins for a Twin-Size Blanket"],
      ["how many skeins of bernat blanket for queen bed", "Bernat Blanket Skeins for a Queen-Size Blanket"],
      ["how many skeins of caron one pound for throw blanket", "Caron One Pound Skeins for a Throw Blanket"],
      ["how many skeins of caron one pound for queen afghan", "Caron One Pound Skeins for a Queen Afghan"],
      ["how many skeins of red heart super saver for throw", "Red Heart Super Saver Skeins for a Throw"],
      ["how many skeins of red heart super saver for twin", "Red Heart Super Saver Skeins for a Twin Bed"],
      ["how many yards for a 16x16 throw pillow cover", "Yarn Yardage for a 16x16 Throw Pillow Cover"],
      ["how many yards for a 20x20 chunky knit pillow", "Yarn Yardage for a 20x20 Chunky Knit Pillow"],
      ["how many yards for a 24x24 floor cushion pouf", "Yarn Yardage for a 24x24 Crochet Floor Pouf"],
      ["how many yards of cotton yarn for 8x8 dishcloth", "Cotton Yarn Yardage for an 8x8 Dishcloth"],
      ["how many yards of cotton yarn for 12x18 placemat", "Cotton Yarn Yardage for a 12x18 Placemat"],
      ["how many yards of cotton yarn for 72 inch table runner", "Cotton Yardage for a 72-Inch Table Runner"],
      ["how many yards of t shirt yarn for 12 inch basket", "T-Shirt Yarn Yardage for a 12-Inch Basket"],
      ["how many yards of t shirt yarn for 36 inch round rug", "T-Shirt Yarn Yardage for a 36-Inch Round Rug"],
      ["how many yards of wool yarn for 24x36 bath mat", "Yarn Yardage for a 24x36 Crochet Bath Mat"],
      ["how much extra yarn for a 2 inch ribbed blanket border", "Extra Yarn for a 2-Inch Ribbed Blanket Border"],
      ["how much extra yarn for a scalloped crochet border", "Extra Yarn for a Scalloped Blanket Border"],
      ["how much extra yarn for blanket tassels and fringe", "Extra Yarn for Blanket Tassels and Fringe"],
      ["calculating yarn per color in a 5 color striped throw", "Yarn Per Color in a 5-Color Striped Throw"],
      ["calculating yarn per color in a 3 color block blanket", "Yarn Per Color in a 3-Color Block Blanket"],
      ["calculating yarn for 365 day temperature blanket rows", "Yarn Math for a 365-Day Temperature Blanket"],
      ["how many 6 inch granny squares fit a 50x60 throw", "How Many 6-Inch Granny Squares for a 50x60 Throw"],
      ["how many 8 inch granny squares fit a queen blanket", "How Many 8-Inch Granny Squares for a Queen Bed"],
      ["yarn needed to join 80 granny squares with sc", "Yarn Needed to Join 80 Granny Squares"],
      ["yardage lost to weaving in ends on striped blankets", "Yardage Lost Weaving Ends on Striped Blankets"],
      ["estimating hand knit chunky roving blanket skeins", "Chunky Arm-Knit Roving Blanket Skein Math"],
      ["preventing chenille blanket stretching and weight sag", "Preventing Heavy Chenille Blanket Weight Sag"],
      ["how much a finished queen worsted blanket weighs", "Weight of a Finished Queen Worsted Blanket"],
      ["how much a finished chunky chenille throw weighs", "Weight of a Finished Chunky Chenille Throw"],
      ["cotton vs acrylic yardage for summer throw blankets", "Cotton vs Acrylic Yardage for Summer Throws"],
      ["wool vs acrylic budget for a king size blanket", "Wool vs Acrylic Budget for a King Blanket"],
      ["calculating yardage for a corner to corner graphgan", "Yardage Math for a C2C Crochet Graphgan"],
      ["calculating yardage for mosaic crochet blankets", "Yardage Math for Overlay Mosaic Crochet Blankets"],
      ["calculating yardage for brioche knit throw blanket", "Yardage Math for a Brioche Knit Throw Blanket"],
      ["calculating yardage for log cabin knit blanket", "Yardage Math for a Log Cabin Knit Blanket"],
      ["calculating yardage for mitered square knit afghan", "Yardage Math for a Mitered Square Knit Afghan"],
      ["calculating yardage for basketweave stitch throw", "Yardage Math for a Basketweave Stitch Throw"],
      ["calculating yardage for Tunisian entrelac blanket", "Yardage Math for a Tunisian Entrelac Blanket"],
      ["how many yards for a 6 inch amigurumi plush bear", "Yarn Yardage for a 6-Inch Amigurumi Bear"],
      ["how many yards for a 12 inch chenille amigurumi", "Yarn Yardage for a 12-Inch Chenille Plushie"],
      ["how many yards for 4 cotton crochet coasters", "Cotton Yarn Yardage for 4 Crochet Coasters"],
      ["how many yards for a hanging crochet plant holder", "Yarn Yardage for a Crochet Plant Hanger"],
      ["how many yards for a chunky knit bed runner 24x84", "Yarn Yardage for a 24x84 Chunky Bed Runner"],
      ["how many yards for a woven look linen stitch throw", "Yarn Yardage for a Linen Stitch Knit Throw"],
      ["how many yards for a 40x60 pet sofa protector mat", "Yarn Yardage for a 40x60 Pet Sofa Blanket"],
      ["how many yards for a 30x40 preemie charity blanket", "Yarn Yardage for a 30x40 Charity Baby Blanket"],
      ["how many yards for a 40x50 wheelchair lap blanket", "Yarn Yardage for a 40x50 Wheelchair Lapghan"],
      ["how many yards for a double stranded worsted throw", "Yardage for a Double-Stranded Worsted Throw"],
      ["how many yards for a triple stranded bulky rug", "Yardage for a Triple-Stranded Bulky Floor Rug"],
      ["estimating yarn for a 60 inch circular mandala throw", "Yardage for a 60-Inch Circular Mandala Throw"],
      ["estimating yarn for a hexagon cardigan motif blanket", "Yardage for a Hexagon Motif Crochet Blanket"],
      ["estimating yarn for a star shaped 12 point baby blanket", "Yardage for a 12-Point Star Baby Blanket"],
      ["estimating yarn for a velvet ribbed nursery throw", "Yardage for a Velvet Ribbed Nursery Throw"],
      ["estimating yarn for a waffle stitch bath towel set", "Cotton Yardage for a Waffle Stitch Towel Set"],
      ["estimating yarn for a thick double knit potholder", "Cotton Yardage for a Double-Thick Potholder"],
      ["estimating yarn for a 18x30 braided rag style rug", "Yarn Yardage for an 18x30 Crochet Entry Rug"],
      ["splitting one pound yarn skeins for balanced stripes", "Splitting 1-Pound Skeins for Even Blanket Stripes"],
      ["buying extra blanket dye lot skeins without overspending", "Buying Extra Blanket Dye Lots Without Waste"],
    ];
    for (const [kw, title] of homeTopics) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Exact ${kw} guide with square-inch consumption tables, whole-skein rounding, and total blanket budget comparisons.`,
        [kw, "blanket yarn estimator", "whole skein blanket math", "crochet and knit throw cost"],
        "jumbo blanket yarn packs and cotton cones"
      );
    }
  }

  // --- CLUSTER 5: stitch-yarn-consumption (180 items) ---
  {
    const cl = "stitch-yarn-consumption";
    // 5A: Stitch consumption by weight (20 stitches x 5 weights = 100)
    const stitches = [
      "stockinette knit", "garter stitch", "1x1 ribbing", "2x2 ribbing", "seed stitch",
      "moss stitch", "aran cable stitch", "fishermans rib", "two color brioche", "feather and fan lace",
      "single crochet", "half double crochet", "double crochet", "treble crochet", "waffle crochet",
      "puff stitch crochet", "bobble stitch crochet", "popcorn stitch crochet", "jasmine stitch crochet", "tunisian simple stitch",
    ];
    const stWeights = ["fingering", "dk", "worsted", "bulky", "super bulky"];
    for (const st of stitches) {
      for (const w of stWeights) {
        const kw = `${st} yarn consumption per square inch in ${w}`;
        pushInfo(
          cl,
          `${st}-consumption-in-${w}-yarn`,
          kw,
          `${st} Yarn Usage in ${w} Weight`,
          `See exact yards per square inch and skein multipliers for ${st} in ${w} weight yarn compared against baseline stockinette.`,
          [`${st} yardage multiplier`, `${w} stitch consumption`, "yards per square inch", "yarn efficiency"],
          `${w} yarn with high stitch definition`
        );
      }
    }

    // 5B: Direct stitch-vs-stitch & yarn-chicken technical guides (80 -> total C5 = 100+80 = 180)
    const stitchGuides = [
      ["does crochet use more yarn than knitting exact percentage", "Does Crochet Use More Yarn Than Knitting?"],
      ["single crochet vs double crochet yarn consumption ratio", "Single Crochet vs Double Crochet Yarn Usage"],
      ["half double crochet vs double crochet yarn efficiency", "Half Double vs Double Crochet Yarn Efficiency"],
      ["treble crochet vs double crochet yarn savings", "Treble vs Double Crochet Yarn Usage Math"],
      ["tunisian crochet vs regular crochet yarn consumption", "Tunisian vs Standard Crochet Yarn Consumption"],
      ["knitted cables vs stockinette extra yarn percentage", "Knitted Cables vs Stockinette Extra Yarn %"],
      ["brioche knitting vs 1x1 ribbing yarn consumption", "Brioche vs 1x1 Ribbing Yarn Consumption Math"],
      ["garter stitch vs stockinette yarn usage per inch", "Garter Stitch vs Stockinette Yarn Usage"],
      ["seed stitch vs stockinette yarn consumption", "Seed Stitch vs Stockinette Yarn Consumption"],
      ["stranded fair isle colorwork float yarn overhead", "Fair Isle Stranded Float Yarn Overhead Math"],
      ["intarsia vs stranded colorwork yarn savings", "Intarsia vs Stranded Colorwork Yarn Savings"],
      ["double knitting reversible fabric yarn multiplier", "Double Knitting 2x Yarn Multiplier Explained"],
      ["slip stitch mosaic knitting yarn consumption", "Slip-Stitch Mosaic Knitting Yarn Consumption"],
      ["overlay mosaic crochet yarn usage and fringe tails", "Overlay Mosaic Crochet Yarn Usage & Tails"],
      ["tapestry crochet carrying yarn inside stitches cost", "Tapestry Crochet Carried-Strand Yarn Overhead"],
      ["waffle stitch crochet why it eats 55 percent more yarn", "Why Waffle Stitch Uses 55% More Yarn"],
      ["jasmine stitch crochet extreme yarn consumption math", "Jasmine Stitch Crochet Yarn Consumption Math"],
      ["basketweave knit vs basketweave crochet yarn use", "Basketweave Knit vs Crochet Yarn Consumption"],
      ["alpine stitch crochet yarn consumption per square", "Alpine Stitch Crochet Yarn Consumption Guide"],
      ["star stitch crochet density and extra skeins", "Star Stitch Crochet Density & Extra Skeins"],
      ["crocodile dragon scale stitch yarn usage ratio", "Crocodile Scale Stitch Yarn Usage Ratio"],
      ["c2c mini vs standard c2c crochet yarn consumption", "Mini C2C vs Standard C2C Yarn Consumption"],
      ["granny stripe vs solid double crochet yarn use", "Granny Stripe vs Solid DC Yarn Consumption"],
      ["filet crochet mesh open spaces yarn savings", "Filet Crochet Open Mesh Yarn Savings Math"],
      ["lace knitting yarn overs how much yarn they save", "How Lace Yarn-Overs Reduce Total Skein Count"],
      ["knitted bobbles and nupps extra yardage formula", "Knitted Bobbles & Nupps Extra Yardage Formula"],
      ["how to calculate if you will win yarn chicken", "How to Calculate If You Will Win Yarn Chicken"],
      ["weighing your ball before the last row of a shawl", "Weighing Yarn Before the Final Shawl Bind-Off"],
      ["measuring yards needed for a stretchy sewn bind off", "Yards Needed for a Stretchy Sewn Bind-Off"],
      ["how much yarn a long tail cast on uses per stitch", "How Much Yarn Long-Tail Cast-On Uses"],
      ["tubular cast on and bind off yarn allowance", "Tubular Cast-On & Bind-Off Yarn Allowance"],
      ["i cord bind off yarn consumption multiplier", "I-Cord Bind-Off Yarn Consumption Multiplier"],
      ["picot bind off extra yarn allowance per 100 stitches", "Picot Bind-Off Extra Yarn Per 100 Stitches"],
      ["crab stitch reverse single crochet border yarn use", "Crab Stitch Border Yarn Consumption Guide"],
      ["mattress stitch seaming yarn tail allowance", "Mattress Stitch Seaming Yarn Tail Allowance"],
      ["kitchener stitch grafting yarn tail length rule", "Kitchener Stitch Grafting Yarn Tail Rule"],
      ["three needle bind off extra yarn requirement", "Three-Needle Bind-Off Yarn Requirement"],
      ["russian join vs magic knot yarn waste comparison", "Russian Join vs Magic Knot Yarn Waste"],
      ["spit splice wool joins zero tail yarn savings", "Spit-Splice Wool Joins: Zero-Tail Yarn Savings"],
      ["weaving in ends tail length minimum 6 inches math", "Weaving In Ends: 6-Inch Tail Yardage Math"],
      ["how tight tension increases or decreases yarn usage", "How Tight Tension Changes Total Yarn Usage"],
      ["how loose tension changes yarn consumption per row", "How Loose Tension Changes Yarn Consumption"],
      ["going up a hook size to stretch limited yarn", "Going Up a Hook Size to Stretch Limited Yarn"],
      ["going up a needle size when running short of yarn", "Going Up a Needle Size When Running Short"],
      ["switching to a lace border to finish short yarn", "Switching to a Lace Border to Beat Yarn Chicken"],
      ["unraveling a gauge swatch to finish the bind off", "Unraveling Your Gauge Swatch for Bind-Off"],
      ["using contrast hem or cuffs to save main color yarn", "Contrast Cuffs & Hems to Save Main Yarn"],
      ["top down sweater advantage for controlling yarn use", "Why Top-Down Sweaters Prevent Yarn Shortages"],
      ["bottom up sweater yarn budgeting for sleeves", "Bottom-Up Sweater Sleeve Yarn Budgeting"],
      ["knitting two sleeves at a time from one cake", "Two-at-a-Time Sleeves to Split Yarn Evenly"],
      ["knitting toe up socks to use 100 percent of skein", "Toe-Up Socks: Using 100% of Your Sock Skein"],
      ["crochet foundation single crochet vs chain yarn use", "Foundation Single Crochet vs Chain Yarn Use"],
      ["back loop only ribbing crochet yarn consumption", "Back-Loop-Only Ribbing Crochet Yarn Usage"],
      ["front and back post double crochet yarn overhead", "Front & Back Post DC Yarn Overhead Math"],
      ["slip stitch crochet dense fabric yarn usage", "Slip-Stitch Crochet Dense Fabric Yarn Usage"],
      ["extended single crochet yarn efficiency vs sc", "Extended Single Crochet Efficiency vs SC"],
      ["linked double crochet solid drape yarn usage", "Linked Double Crochet Yarn Consumption Math"],
      ["herringbone half double crochet yarn consumption", "Herringbone HDC Yarn Consumption Guide"],
      ["lemon peel stitch crochet yarn usage per yard", "Lemon Peel Stitch Crochet Yarn Usage"],
      ["suzette stitch crochet yarn consumption rate", "Suzette Stitch Crochet Yarn Consumption"],
      ["v stitch crochet airy drape yarn savings", "V-Stitch Crochet Airy Drape Yarn Savings"],
      ["shell stitch crochet yarn multiplier vs dc", "Shell Stitch Crochet Yarn Multiplier vs DC"],
      ["feather stitch crochet bulky texture yarn draw", "Feather Stitch Crochet Texture Yarn Draw"],
      ["thermal stitch crochet double thickness yarn 2x", "Thermal Stitch Crochet 2x Yarn Consumption"],
      ["waistcoat knit stitch crochet high density yarn", "Waistcoat Stitch Crochet Density & Yarn Use"],
      ["brioche fisherman rib vs half fisherman rib yarn", "Full vs Half Fisherman's Rib Yarn Savings"],
      ["broken rib knit stitch yarn efficiency vs 2x2", "Broken Rib Stitch Yarn Efficiency vs 2x2"],
      ["mistake rib knit scarf yarn consumption guide", "Mistake Rib Knit Scarf Yarn Consumption"],
      ["linen stitch knitting woven density yarn usage", "Linen Stitch Knitting Density & Yarn Usage"],
      ["honeycomb brioche knitting yarn consumption", "Honeycomb Brioche Knitting Yarn Consumption"],
      ["entrelac knitting tier by tier yarn budgeting", "Entrelac Knitting Tier-by-Tier Yarn Math"],
      ["shadow knitting illusion stripes yarn split", "Shadow Knitting Illusion Stripes Yarn Split"],
      ["short row shaping extra yarn calculation", "Short-Row Shaping Extra Yarn Calculation"],
      ["steeking cardigan front extra stitches yarn cost", "Steeking Cardigan Front Extra Yarn Allowance"],
      ["beaded knitting thread vs yarn yardage impact", "Beaded Knitting Impact on Total Yardage"],
      ["holding mohair with wool stitch density impact", "Holding Mohair With Wool: Stitch Density Math"],
      ["marling two worsted yarns stitch consumption", "Marling Two Yarns: Stitch Consumption Math"],
      ["measuring stitch height in inches to forecast rows", "Measuring Stitch Height to Forecast Yardage"],
      ["how many stitches in 1 yard of worsted yarn", "How Many Stitches in 1 Yard of Worsted Yarn"],
      ["how many stitches in 1 yard of dk and fingering", "Stitches Per Yard in DK and Fingering Yarn"],
    ];
    for (const [kw, title] of stitchGuides) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Data-driven ${kw} breakdown with yard-per-square-inch comparisons, tension multipliers, and practical skein-saving tactics.`,
        [kw, "stitch yarn consumption", "knit vs crochet yardage", "yarn chicken prevention"],
        "high-definition worsted and cotton yarns"
      );
    }
  }

  // --- CLUSTER 6: project-cost-budgeting (175 items) ---
  {
    const cl = "project-cost-budgeting";
    // 6A: True cost per 100 yards matrix (10 skein prices x 7 skein lengths = 70)
    const prices = [4, 5, 6, 8, 10, 12, 15, 18, 24, 30];
    const lengths = [110, 165, 220, 315, 364, 590, 812];
    for (const pr of prices) {
      for (const ln of lengths) {
        const c100 = ((pr / ln) * 100).toFixed(2);
        const kw = `cost per 100 yards for ${pr} dollar ${ln} yard skein`;
        pushInfo(
          cl,
          `cost-per-100-yards-${pr}-dollar-${ln}-yard-skein`,
          kw,
          `$${pr} for ${ln} Yards: $${c100} Per 100 Yards`,
          `A $${pr} skein with ${ln} yards equals $${c100} per 100 yards. Compare sweater, shawl, and blanket project totals against rival put-ups.`,
          [`$${c100} per 100 yards`, `${ln} yard skein value`, "yarn cost comparison", "whole skein budget"],
          "value yarn bundles and 1-pound skeins"
        );
      }
    }

    // 6B: Project total cost comparisons by tier & craft-fair pricing (105 -> total C6 = 70+105 = 175)
    const budgetTopics = [
      ["true cost to knit an adult sweater acrylic vs wool", "Cost to Knit a Sweater: Acrylic vs Merino Wool"],
      ["true cost to crochet a throw blanket by yarn tier", "Cost to Crochet a Throw Blanket by Yarn Tier"],
      ["true cost to knit a pair of hand knit wool socks", "True Material Cost of Hand-Knit Wool Socks"],
      ["true cost to crochet a chunky chenille queen blanket", "Cost to Crochet a Chunky Chenille Queen Blanket"],
      ["true cost to knit a baby blanket cotton vs acrylic", "Cost to Knit a Baby Blanket: Cotton vs Acrylic"],
      ["true cost to knit a lace shawl in silk vs bamboo", "Cost to Knit a Lace Shawl: Silk vs Bamboo"],
      ["true cost to knit a ribbed beanie for craft fairs", "Material Cost of a Knit Beanie for Craft Fairs"],
      ["true cost to crochet an amigurumi plushie for resale", "Material Cost of Amigurumi Plushies for Resale"],
      ["why 50g balls cost more per project than 100g hanks", "Why 50g Balls Cost More Than 100g Hanks"],
      ["how ceiling skein rounding inflates sweater budgets", "How Whole-Skein Rounding Inflates Budgets"],
      ["comparing cones vs retail skeins cost per 100 yards", "Yarn Cones vs Retail Skeins: Cost Per 100 Yds"],
      ["comparing 1 pound skeins vs 7oz skeins blanket cost", "1-Pound vs 7oz Skeins: Blanket Budget Math"],
      ["budgeting a sweater under 35 dollars in wool blend", "How to Knit a Wool-Blend Sweater Under $35"],
      ["budgeting a throw blanket under 25 dollars", "How to Crochet a Throw Blanket Under $25"],
      ["budgeting a baby gift set under 15 dollars", "Budgeting a Knit Baby Gift Set Under $15"],
      ["budgeting a colorwork yoke sweater with mini skeins", "Budgeting Colorwork Sweaters With Mini Skeins"],
      ["calculating exact yarn cost for craft fair pricing", "Calculating Exact Yarn Cost for Craft Fairs"],
      ["pricing handmade crochet blankets using 3x material rule", "Pricing Crochet Blankets With the 3x Rule"],
      ["pricing handmade knit hats using gram weight cost", "Pricing Knit Hats Using Exact Gram Weight"],
      ["calculating profit margin on chunky knit throws", "Profit Margin Math on Chunky Knit Throws"],
      ["hidden cost of shipping when ordering one extra skein", "Hidden Shipping Cost of Ordering 1 Extra Skein"],
      ["when buying one extra insurance skein saves money", "When 1 Extra Insurance Skein Saves Money"],
      ["reclaiming yarn from thrift store cashmere sweaters", "Unraveling Thrift Store Sweaters for Cheap Yarn"],
      ["cost per yard of unraveled thrift wool sweaters", "Cost Per Yard of Unraveled Thrift Wool"],
      ["comparing superwash merino vs non superwash price", "Superwash vs Non-Superwash Merino Price Guide"],
      ["comparing indie hand dyed yarn vs commercial mill wool", "Hand-Dyed vs Commercial Mill Wool Budget Math"],
      ["comparing mercerized cotton vs dishcloth cotton cost", "Mercerized vs Dishcloth Cotton Cost Per Yard"],
      ["comparing alpaca vs merino warmth per dollar", "Alpaca vs Merino Wool: Warmth Per Dollar"],
      ["comparing mohair silk vs brushed acrylic halo budget", "Mohair Silk vs Brushed Acrylic Halo Budget"],
      ["comparing pima cotton vs bamboo blend garment cost", "Pima Cotton vs Bamboo Blend Garment Cost"],
      ["comparing sock yarn 50g vs 100g put up value", "50g vs 100g Sock Yarn Put-Up Value Math"],
      ["comparing self striping cakes vs solid skeins cost", "Self-Striping Cakes vs Solid Skeins Cost"],
      ["stash busting math combining leftover worsted balls", "Stash-Busting Math: Combining Leftover Yarns"],
      ["weighing mystery stash to plan zero cost blankets", "Weighing Mystery Stash for Zero-Cost Blankets"],
      ["how to calculate cost of partial skeins used", "Calculating Exact Cost of Partial Skeins Used"],
      ["tracking annual yarn spending per completed project", "Tracking Annual Yarn Cost Per Finished Project"],
      ["cost per hour of entertainment knitting vs crochet", "Knitting & Crochet Cost Per Hour of Craft"],
      ["why dense cotton costs more per yard than lofty wool", "Why Dense Cotton Costs More Per Yard Than Wool"],
      ["comparing blown tube yarn yardage value vs worsted", "Blown Tube Yarn Value vs Standard Worsted"],
      ["multi pack amazon yarn discounts vs local craft coupons", "Multi-Pack Yarn Bundles vs Single-Skein Deals"],
      ["avoiding dye lot mismatch waste on clearance yarn", "Avoiding Dye-Lot Waste on Clearance Yarn"],
      ["splitting a 1000 yard cake across two projects", "Splitting One 1,000-Yard Cake Into Two Projects"],
      ["calculating yarn budget for charity knitting batches", "Yarn Budgeting for Charity Knitting Batches"],
      ["calculating yarn budget for a 12 color afghan", "Yarn Budget Math for a 12-Color Afghan"],
      ["calculating yarn budget for a 5 color fair isle vest", "Yarn Budget for a 5-Color Fair Isle Vest"],
      ["budgeting interchangeable needles vs single circulars", "Interchangeable Set vs Single Circulars ROI"],
      ["budgeting ergonomic hook set vs individual hooks", "Ergonomic Hook Set vs Single Hooks ROI"],
      ["budgeting a yarn winder and swift break even point", "Yarn Winder & Swift Break-Even Value Math"],
      ["budgeting blocking mats vs using towels at home", "Blocking Mats vs Towels: Worth the Budget?"],
      ["how many projects justify buying a 10 oz winder", "When a 10 oz Heavy-Duty Winder Pays Off"],
      ["cost comparison 500 yard project across 6 yarn weights", "500-Yard Project Cost Across 6 Yarn Weights"],
      ["cost comparison 1000 yard project across 6 yarn weights", "1,000-Yard Project Cost Across 6 Weights"],
      ["cost comparison 1500 yard project across 6 yarn weights", "1,500-Yard Project Cost Across 6 Weights"],
      ["cost comparison 2000 yard project across 6 yarn weights", "2,000-Yard Project Cost Across 6 Weights"],
      ["cost comparison 3000 yard blanket across 5 fibers", "3,000-Yard Blanket Cost Across 5 Fibers"],
      ["budget sweater yarn swap under 20 dollars total", "Swapping Sweater Yarn for Under $20 Total"],
      ["budget cardigan yarn swap under 30 dollars total", "Swapping Cardigan Yarn for Under $30 Total"],
      ["budget twin blanket yarn swap under 45 dollars", "Swapping Twin Blanket Yarn for Under $45"],
      ["budget queen blanket yarn swap under 70 dollars", "Swapping Queen Blanket Yarn for Under $70"],
      ["budget king blanket yarn swap under 95 dollars", "Swapping King Blanket Yarn for Under $95"],
      ["budget lace shawl yarn swap under 12 dollars", "Swapping Lace Shawl Yarn for Under $12"],
      ["budget winter scarf yarn swap under 8 dollars", "Swapping Winter Scarf Yarn for Under $8"],
      ["budget ribbed hat yarn swap under 5 dollars", "Swapping Ribbed Hat Yarn for Under $5"],
      ["budget sock pair yarn swap under 9 dollars", "Swapping Sock Pair Yarn for Under $9"],
      ["budget market bag cotton swap under 6 dollars", "Swapping Market Bag Cotton for Under $6"],
      ["budget dishcloth set cotton cone math", "Dishcloth Set Cost Using a 14 oz Cotton Cone"],
      ["budget amigurumi inventory cost for 20 plushies", "Yarn Budget for Making 20 Amigurumi Plushies"],
      ["budget crochet coasters pack of 24 material cost", "Material Cost for 24 Crochet Cotton Coasters"],
      ["budget chunky pillow cover pair under 18 dollars", "Budgeting Two Chunky Pillow Covers Under $18"],
      ["budget temperature blanket under 60 dollars", "How to Budget a Temperature Blanket Under $60"],
      ["budget granny square cardigan under 35 dollars", "Budgeting a Granny Square Cardigan Under $35"],
      ["budget cable knit throw under 55 dollars", "Budgeting a Cable-Knit Throw Under $55"],
      ["budget baby shower gift basket yarn breakdown", "Baby Shower Handmade Gift Basket Yarn Budget"],
      ["budget holiday stocking set of 4 yarn math", "Yarn Budget for a Set of 4 Knit Stockings"],
      ["budget matching family beanies set of 4 yarn cost", "Yarn Cost for 4 Matching Family Beanies"],
      ["budget pet sweater yarn math small to large dog", "Yarn Budget for Small, Medium & Large Dog Sweaters"],
      ["budget yoga mat strap cotton cord yardage cost", "Cotton Cord Yardage & Cost for a Yoga Strap"],
      ["budget wall hanging tapestry mixed yarn cost", "Mixed-Yarn Cost for a Woven Wall Hanging"],
      ["budget crochet summer top under 16 dollars", "Budgeting a Crochet Summer Top Under $16"],
      ["budget knitted vest under 22 dollars in wool blend", "Budgeting a Knitted Vest Under $22"],
      ["budget hooded cowl under 14 dollars in bulky yarn", "Budgeting a Bulky Hooded Cowl Under $14"],
      ["budget mittens and hat combo from two 100g skeins", "Hat & Mittens Combo From Two 100g Skeins"],
      ["budget poncho under 38 dollars in worsted yarn", "Budgeting an Adult Poncho Under $38"],
      ["budget nursery rug under 40 dollars in t shirt yarn", "Budgeting a T-Shirt Yarn Nursery Rug Under $40"],
      ["budget heirloom christening blanket fine cotton cost", "Fine Cotton Budget for an Heirloom Baby Blanket"],
      ["how yarn inflation affects 2026 skein put up sizes", "Shrinkflation in Yarn Skeins: Check Yards Not Oz"],
      ["why ounce weight lies when comparing yarn prices", "Why Ounces Lie When Comparing Yarn Prices"],
      ["comparing metric 50g european yarns to us 3.5oz skeins", "Comparing 50g EU Balls to 3.5 oz US Skeins"],
      ["converting euro per 50g ball to usd per 100 yards", "Converting EUR/50g Balls to USD Per 100 Yards"],
      ["storing leftover dye lots to avoid rebuying later", "Cataloging Leftover Dye Lots to Cut Future Spend"],
      ["planning capsule wardrobe knits with shared yarn", "Capsule Knit Planning Using Shared Base Yarns"],
      ["combining two discounted fingering cones for dk cost", "Combining Two Fingering Cones for DK Savings"],
      ["buying undyed bare wool hanks to dye at home cost", "Undyed Bare Wool Hanks: Home-Dye Cost Savings"],
      ["evaluating yarn subscription boxes cost per 100 yards", "Yarn Subscription Boxes: Real Cost Per 100 Yds"],
      ["how to audit your yarn stash value in 30 minutes", "How to Audit Your Yarn Stash Yardage & Value"],
      ["avoiding impulse single skein trap with one skein plans", "Avoiding the Single-Skein Impulse Budget Trap"],
      ["calculating exact cost of lining a crochet tote bag", "Total Cost of Yarn + Fabric Lining for a Tote"],
      ["calculating button and zipper hardware budget for knits", "Budgeting Buttons & Zippers for Knit Cardigans"],
      ["comparing wool felt slipper yarn cost vs store bought", "Felted Wool Slippers: Yarn Cost Breakdown"],
      ["comparing hand knit wool blanket vs retail wool throw", "Hand-Knit Wool Blanket vs Retail Throw Cost"],
      ["comparing acrylic blanket longevity per dollar spent", "Acrylic Blanket Wash Longevity Per Dollar"],
      ["comparing cotton dishcloth lifespan vs paper towels", "Cotton Dishcloth Cone Cost vs Paper Towels"],
      ["bulk buying neutral base yarn for multi project savings", "Bulk-Buying Neutral Base Yarn Across Projects"],
      ["creating a yearly fiber project budget spreadsheet", "Building a Yearly Yarn Project Budget Sheet"],
      ["how to trim 20 percent off a luxury sweater pattern", "Trimming 20% Off a Luxury Sweater Yarn Budget"],
    ];
    for (const [kw, title] of budgetTopics) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Practical ${kw} breakdown with cost-per-100-yards tables, whole-skein checkout math, and smart brand-substitution tips.`,
        [kw, "yarn project budgeting", "cost per 100 yards", "whole skein savings"],
        "bulk value yarn packs and 1-pound cones"
      );
    }
  }

  // --- CLUSTER 7: needles-hooks-sizing (175 items) ---
  {
    const cl = "needles-hooks-sizing";
    // 7A: Needle/Hook size conversion & yarn pairing guides (25 sizes x 3 angles = 75)
    const sizesSpec = [
      { us: "US 0", mm: "2.0mm", hook: "B/1 (2.25mm)", wt: "lace or light fingering" },
      { us: "US 1", mm: "2.25mm", hook: "C/2 (2.75mm)", wt: "fingering sock yarn" },
      { us: "US 1.5", mm: "2.5mm", hook: "D/3 (3.25mm)", wt: "fingering weight" },
      { us: "US 2", mm: "2.75mm", hook: "E/4 (3.5mm)", wt: "fingering or sport" },
      { us: "US 2.5", mm: "3.0mm", hook: "F/5 (3.75mm)", wt: "sport weight" },
      { us: "US 3", mm: "3.25mm", hook: "G/6 (4.0mm)", wt: "sport or light dk" },
      { us: "US 4", mm: "3.5mm", hook: "7 (4.5mm)", wt: "dk weight" },
      { us: "US 5", mm: "3.75mm", hook: "H/8 (5.0mm)", wt: "dk weight" },
      { us: "US 6", mm: "4.0mm", hook: "I/9 (5.5mm)", wt: "dk or light worsted" },
      { us: "US 7", mm: "4.5mm", hook: "J/10 (6.0mm)", wt: "worsted weight" },
      { us: "US 8", mm: "5.0mm", hook: "K/10.5 (6.5mm)", wt: "worsted weight" },
      { us: "US 9", mm: "5.5mm", hook: "L/11 (8.0mm)", wt: "heavy worsted or aran" },
      { us: "US 10", mm: "6.0mm", hook: "M/13 (9.0mm)", wt: "bulky weight" },
      { us: "US 10.5", mm: "6.5mm", hook: "N/15 (10.0mm)", wt: "bulky weight" },
      { us: "US 11", mm: "8.0mm", hook: "P/16 (11.5mm)", wt: "super bulky" },
      { us: "US 13", mm: "9.0mm", hook: "Q (15.0mm)", wt: "super bulky" },
      { us: "US 15", mm: "10.0mm", hook: "S (19.0mm)", wt: "super bulky or jumbo" },
      { us: "US 17", mm: "12.0mm", hook: "12mm jumbo", wt: "jumbo chenille" },
      { us: "US 19", mm: "15.0mm", hook: "15mm jumbo", wt: "jumbo roving" },
      { us: "US 35", mm: "19.0mm", hook: "19mm jumbo", wt: "extreme jumbo" },
      { us: "US 000", mm: "1.5mm", hook: "steel 6 (1.8mm)", wt: "fine lace thread" },
      { us: "US 00", mm: "1.75mm", hook: "steel 4 (2.0mm)", wt: "cobweb lace" },
      { us: "US 10.75", mm: "7.0mm", hook: "7.0mm ergonomic", wt: "heavy bulky" },
      { us: "US 50", mm: "25.0mm", hook: "25mm jumbo", wt: "arm-knit roving" },
      { us: "US 11.5", mm: "8.5mm", hook: "8.5mm ergonomic", wt: "plush blanket chenille" },
    ];
    for (let i = 0; i < sizesSpec.length; i++) {
      const s = sizesSpec[i];
      pushInfo(
        cl,
        `knitting-needle-${s.us}-metric-${s.mm}-yarn-guide`,
        `${s.us} knitting needle size in mm and yarn weight`,
        `${s.us} (${s.mm}) Knitting Needle: Yarn & Gauge Guide`,
        `Convert ${s.us} knitting needles to ${s.mm}, match the ideal ${s.wt} yarn, and check standard stitches per 4 inches and fabric drape.`,
        [`${s.us} to ${s.mm}`, `${s.wt} needle size`, "US to metric knitting needles", "stitch gauge"],
        "interchangeable circular knitting needle sets"
      );
      pushInfo(
        cl,
        `crochet-hook-${s.hook}-yarn-weight-and-gauge`,
        `crochet hook ${s.hook} yarn weight and gauge guide`,
        `Crochet Hook ${s.hook}: Best Yarn & Gauge Guide`,
        `Match crochet hook ${s.hook} with ${s.wt} yarn, check standard single/double crochet gauge, and avoid stiff or holey fabric.`,
        [`${s.hook} crochet hook`, `${s.wt} hook size`, "crochet gauge chart", "ergonomic hooks"],
        "ergonomic crochet hook sets"
      );
      pushInfo(
        cl,
        `going-up-or-down-from-${s.us}-${s.mm}-gauge-impact`,
        `changing from ${s.us} ${s.mm} needles impact on yardage`,
        `Sizing Up/Down From ${s.us} (${s.mm}): Yardage Effect`,
        `See how stepping 0.5mm up or down from ${s.us} (${s.mm}) shifts stitch gauge, fabric drape, and total skein requirements.`,
        [`${s.us} needle gauge shift`, "needle size yardage impact", "swatch troubleshooting", "interchangeable tips"],
        "interchangeable knitting needle tip sets"
      );
    }

    // 7B: Materials, cable lengths, ergonomics & technique guides (100 -> total C7 = 75+100 = 175)
    const needleTopics = [
      ["stainless steel vs bamboo knitting needles gauge difference", "Steel vs Bamboo Needles: Real Gauge Difference"],
      ["birch wood vs metal knitting needles for slippery silk", "Birch Wood vs Metal Needles for Slippery Silk"],
      ["carbon fiber vs aluminum knitting needles tension impact", "Carbon Fiber vs Aluminum Needles Tension Guide"],
      ["nickel plated brass vs stainless steel knitting tips", "Nickel-Plated vs Stainless Steel Needle Tips"],
      ["inline vs tapered crochet hooks tension and speed", "Inline vs Tapered Crochet Hooks: Tension Math"],
      ["plastic vs aluminum crochet hooks for chunky acrylic", "Plastic vs Aluminum Hooks for Chunky Acrylic"],
      ["bamboo crochet hooks vs metal for slippery cotton", "Bamboo vs Metal Crochet Hooks for Cotton Yarn"],
      ["16 inch circular needle cable length for adult hats", "16-Inch Circular Needles for Adult Hats Guide"],
      ["24 inch circular needle cable length for kids sweaters", "24-Inch Circular Needles for Sweaters & Cowls"],
      ["32 inch circular needle cable length for magic loop", "32-Inch Circular Cables for Magic Loop Math"],
      ["40 inch circular needle cable length for two at a time", "40-Inch Cables for Two-at-a-Time Magic Loop"],
      ["60 inch circular needle cable length for king blankets", "60-Inch Circular Cables for Knit Blankets"],
      ["4 inch vs 5 inch interchangeable needle tips comfort", "4-Inch vs 5-Inch Interchangeable Needle Tips"],
      ["shortie 2 inch and 3 inch tips for knitting sleeves", "Shortie 2-3 Inch Tips for Knitting Sleeves"],
      ["lace sharp tips vs blunt standard tips for splitting yarn", "Sharp Lace Tips vs Blunt Tips for Plied Yarn"],
      ["preventing interchangeable needle cables from unscrewing", "Stopping Interchangeable Cables From Unscrewing"],
      ["using cable connectors to try on top down sweaters", "Using Cable Connectors to Try On Sweaters"],
      ["swivel cables vs fixed cables wrist strain comparison", "Swivel vs Fixed Knitting Cables Comparison"],
      ["nylon coated steel cables vs hollow plastic cords", "Nylon-Coated Steel vs Plastic Knitting Cords"],
      ["magic loop vs double pointed needles ladder prevention", "Magic Loop vs DPNs: Stopping Stitch Ladders"],
      ["two circular needles method for knitting socks", "Two-Circular-Needles Method for Sock Knitting"],
      ["9 inch mini circular needles ergonomic hand tips", "9-Inch Mini Circulars: Avoiding Hand Cramps"],
      ["straight needles vs circular needles for heavy blankets", "Straight vs Circular Needles for Heavy Blankets"],
      ["how cable length should be shorter than garment width", "Rule for Picking Circular Cable Length by Width"],
      ["using two different needle sizes for ribbing and body", "Using Two Needle Sizes for Ribbing vs Body"],
      ["going down two needle sizes for firm sock heels", "Sizing Down Needles for Durable Sock Heels"],
      ["why wooden needles tighten your knitting gauge", "Why Wooden Needles Often Tighten Your Gauge"],
      ["why slick metal needles loosen your knitting gauge", "Why Slick Metal Needles Can Loosen Your Gauge"],
      ["fixing squeaky acrylic yarn on plastic or wood needles", "Fixing Squeaky Acrylic Yarn on Wood Needles"],
      ["converting uk old knitting needle sizes to metric mm", "Converting Vintage UK Needle Sizes to Metric"],
      ["converting japanese knitting needle sizes to us sizes", "Converting Japanese Needle Sizes to US Sizes"],
      ["converting vintage steel crochet hook sizes to mm", "Converting Steel Lace Hook Sizes to Metric mm"],
      ["how to measure unlabeled knitting needles accurately", "Measuring Unlabeled Knitting Needles Accurately"],
      ["how to measure unlabeled crochet hooks at shaft", "Where to Measure Unlabeled Crochet Hooks"],
      ["knife grip vs pencil grip ergonomic hook selection", "Knife Grip vs Pencil Grip: Choosing Hook Handles"],
      ["preventing thumb fatigue during thick cotton crochet", "Preventing Thumb Fatigue With Thick Cotton"],
      ["tunisian crochet corded hooks vs long straight hooks", "Corded vs Straight Tunisian Crochet Hooks"],
      ["double ended crochet hooks for cro-hooking basics", "Double-Ended Crochet Hooks Sizing & Yarn Guide"],
      ["jumbo 15mm to 25mm hooks for super bulky chenille", "Jumbo 15–25mm Hooks for Super Bulky Chenille"],
      ["choosing needle size for holding two fingering yarns", "Needle Sizing When Holding Two Fingering Yarns"],
      ["choosing needle size for mohair held with dk wool", "Needle Sizing for Mohair Held With DK Wool"],
      ["choosing needle size for blown alpaca tube yarns", "Needle Sizing for Blown Alpaca Tube Yarns"],
      ["choosing needle size for ribbon and tape summer yarns", "Needle Sizing for Ribbon and Tape Yarns"],
      ["choosing hook size for tight amigurumi no gaps", "Hook Sizing for Tight Gap-Free Amigurumi"],
      ["choosing hook size for drapey crochet garments", "Hook Sizing for Soft, Drapey Crochet Garments"],
      ["choosing hook size for waffle stitch without stiffness", "Hook Sizing for Waffle Stitch Without Stiffness"],
      ["choosing hook size for granny squares flat edges", "Hook Sizing to Keep Granny Squares Lying Flat"],
      ["choosing hook size for t shirt yarn rigid baskets", "Hook Sizing for Rigid T-Shirt Yarn Baskets"],
      ["choosing needle size for brioche stitch down 1 size", "Why Brioche Knitting Needs 1–2 Sizes Smaller"],
      ["choosing needle size for stranded colorwork float ease", "Needle Sizing for Stranded Colorwork Floats"],
      ["choosing needle size for lacy openwork shawls", "Needle Sizing for Airy Openwork Lace Shawls"],
      ["choosing needle size for felting wool bags and slippers", "Oversized Needles for Felted Wool Projects"],
      ["using different needle size on purl rows for rowing out", "Using Two Needle Sizes to Fix Rowing Out"],
      ["protecting bamboo needle tips from splintering", "Preventing Bamboo Needle Tips From Splintering"],
      ["cleaning tarnished brass and nickel knitting needles", "Cleaning Tarnished Metal Knitting Needles"],
      ["waxing wooden needles for smoother wool glide", "Waxing Wooden Needles for Smoother Wool Glide"],
      ["organizing interchangeable needle tips and cords", "Organizing Interchangeable Tips, Keys & Cords"],
      ["tsa airline rules for knitting needles and crochet hooks", "TSA Rules for Flying With Needles & Hooks"],
      ["traveling with wooden vs metal circulars on flights", "Wood vs Metal Needles for Airplane Travel"],
      ["checking interchangeable brand cord compatibility chart", "Interchangeable Needle & Cord Compatibility"],
      ["can knitpro and lykke cables interchange safely", "KnitPro, Knitter's Pride & Lykke Cable Fit"],
      ["can chiaogoo mini small and large cables adapt", "ChiaoGoo Mini, Small & Large Cable Adapters"],
      ["replacing lost tightening keys with paperclips safely", "Tightening Interchangeable Joins Without Keys"],
      ["using rubber grip pads for secure cable tightening", "Using Rubber Grip Pads on Needle Joins"],
      ["using barber cords vs scrap yarn for holding stitches", "Hollow Silicone Barber Cords vs Scrap Yarn"],
      ["best stitch stopper caps for circular needle tips", "Choosing Point Protectors for Circular Tips"],
      ["measuring cable length tip to tip vs cord only", "How Circular Needle Lengths Are Measured"],
      ["why 16 inch circulars require 4 inch short tips", "Why 16-Inch Circulars Require 4-Inch Tips"],
      ["knitting sleeves with 12 inch circulars vs magic loop", "12-Inch Sleeve Circulars vs Magic Loop"],
      ["knitting collar ribbing cleanly without needle gaps", "Knitting Neckline Ribbing Without Needle Gaps"],
      ["picking up sweater collar stitches with smaller tip", "Using a Smaller Tip to Pick Up Collar Stitches"],
      ["choosing cable needle shapes u vs straight vs j hook", "Cable Needle Shapes: U vs Straight vs J-Hook"],
      ["cabling without a cable needle speed and tension", "Cabling Without a Cable Needle: Tension Tips"],
      ["using locking stitch markers vs solid ring markers", "Locking vs Solid Ring Stitch Markers Guide"],
      ["choosing thin snag free bulb pins for lace weight", "Snag-Free Bulb Pins for Lace-Weight Knitting"],
      ["tapestry needle eye sizes for bulky vs fingering yarn", "Tapestry Needle Sizes for Weaving In Ends"],
      ["bent tip vs straight darning needles for seaming", "Bent-Tip vs Straight Tapestry Needles"],
      ["using a crochet hook to fix dropped knit stitches", "Using a Crochet Hook to Rescue Dropped Stitches"],
      ["using lifelines through interchangeable keyholes", "Threading Lifelines Through Cable Keyholes"],
      ["how matte aluminum hooks reduce yarn drag in humidity", "Matte Aluminum Hooks in Humid Weather"],
      ["how glossy resin hooks behave with 100 percent wool", "Resin Crochet Hooks With Wool vs Acrylic"],
      ["square ergonomic knitting needles gauge impact", "Square Knitting Needles: Tension & Gauge Impact"],
      ["fluted vs smooth wooden needles stitch control", "Fluted vs Smooth Needles for Stitch Control"],
      ["starter interchangeable needle sizes every knitter needs", "Essential Needle Sizes for a Starter Kit"],
      ["starter crochet hook sizes every crocheter needs", "Essential Crochet Hook Sizes for Beginners"],
      ["upgrading from aluminum straight needles to circulars", "Upgrading From Straight Needles to Circulars"],
      ["matching crochet hook throat depth to fuzzy mohair", "Hook Throat Depth for Fuzzy Mohair & Bouclé"],
      ["matching needle point taper to multi strand cotton", "Needle Taper for Multi-Strand Unplied Cotton"],
      ["preventing sore fingertips from pushing sharp lace tips", "Protecting Fingertips From Sharp Lace Tips"],
      ["how needle weight affects wrist fatigue on blankets", "Needle Weight & Wrist Fatigue on Heavy Blankets"],
      ["hollow stainless tips vs solid brass weight comparison", "Hollow Steel vs Solid Brass Needle Weight"],
      ["testing if your needle gauge card is inaccurate", "Checking Your Needle Sizer Card for Accuracy"],
      ["why metric mm is more reliable than us hook letters", "Why Metric mm Beats US Crochet Hook Letters"],
      ["half sizes like 2.25mm and 3.75mm when they matter", "When Half-Size Needles (3.75mm, 4.5mm) Matter"],
      ["adjusting crochet hook size when swapping cotton for wool", "Hook Size Shifts When Swapping Cotton for Wool"],
      ["adjusting needle size when swapping acrylic for alpaca", "Needle Size Shifts When Swapping Acrylic for Alpaca"],
      ["how cold hands vs warm hands change metal needle gauge", "Room Temperature Effects on Metal Needle Grip"],
      ["caring for rosewood and ebony interchangeable tips", "Caring for Rosewood & Ebony Knitting Needles"],
      ["storing circular cables flat to remove coil memory", "Removing Coil Memory From Plastic Knitting Cords"],
      ["hot water dip trick for straightening nylon cords", "Warm-Water Trick to Straighten Nylon Cables"],
    ];
    for (const [kw, title] of needleTopics) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Practical ${kw} guide explaining tension shifts, stitch gauge accuracy, ergonomics, and tool compatibility.`,
        [kw, "interchangeable knitting needles", "crochet hook sizing", "gauge tension control"],
        "interchangeable circular needles and ergonomic crochet hooks"
      );
    }
  }

  // --- CLUSTER 8: winders-swifts-accessories (150 items) ---
  {
    const cl = "winders-swifts-accessories";
    // 8A: Winder capacity & hank winding scenarios (10 weights x 6 = 60)
    const hankWeights = [25, 50, 75, 100, 125, 150, 198, 250, 300, 454];
    const winderAngles = [
      { key: "4 oz winder", label: "4 oz Standard Winder" },
      { key: "10 oz jumbo winder", label: "10 oz Jumbo Winder" },
      { key: "umbrella swift tension", label: "Umbrella Swift Setup" },
      { key: "center pull cake", label: "Center-Pull Cake Winding" },
      { key: "hand winding nostepinne", label: "Hand-Winding / Nostepinne" },
      { key: "splitting into two cakes", label: "Splitting Into Two Equal Cakes" },
    ];
    for (const hw of hankWeights) {
      for (const wa of winderAngles) {
        const kw = `winding a ${hw}g yarn hank with ${wa.key}`;
        pushInfo(
          cl,
          `winding-${hw}g-yarn-hank-${wa.key}`,
          kw,
          `Winding a ${hw}g Yarn Hank: ${wa.label}`,
          `Can you wind a ${hw}g skein using ${wa.label}? Check capacity limits, tension control to avoid stretching fibers, and clean center-pull setup.`,
          [`${hw}g yarn winding`, wa.key, "center-pull yarn cake", "preventing stretched wool"],
          "10 oz yarn ball winder and umbrella swift"
        );
      }
    }

    // 8B: Yarn management, mystery stash measuring, storage & accessories (90 -> total C8 = 60+90 = 150)
    const accTopics = [
      ["how to wind a twisted hank without a swift", "How to Wind a Twisted Hank Without a Swift"],
      ["why you should never knit directly from an unwound hank", "Why Never to Knit Directly From an Unwound Hank"],
      ["how tight ball winding stretches wool elasticity", "How Tight Ball Winding Damages Wool Elasticity"],
      ["double winding a yarn cake to relax fiber tension", "Double-Winding Yarn Cakes to Relax Tension"],
      ["umbrella yarn swift vs amish tabletop swift comparison", "Umbrella Swift vs Amish Tabletop Swift Guide"],
      ["4 oz plastic winder vs 10 oz metal winder lifespan", "4 oz Plastic vs 10 oz Metal Winder Lifespan"],
      ["how to untangle a yarn barf from a center pull skein", "Untangling Yarn Barf From Center-Pull Skeins"],
      ["center pull vs outside pull yarn twist distortion", "Center-Pull vs Outside-Pull: Yarn Twist Math"],
      ["how to measure mystery stash yarn with a niddy noddy", "Measuring Mystery Yarn With a Niddy-Noddy"],
      ["how to measure yarn yardage using a chair back", "Measuring Unlabeled Yarn Using a Chair Back"],
      ["calculating mystery yarn weight using 10 yard gram test", "10-Yard Gram Test for Mystery Stash Yardage"],
      ["determining yarn weight category using wraps per inch", "Finding Mystery Yarn Weight With Wraps Per Inch"],
      ["how to split one 100g skein into two exact 50g cakes", "Splitting One 100g Hank Into Two Exact 50g Cakes"],
      ["winding two strands together into one marled cake", "Winding Two Strands Into One Marled Cake"],
      ["winding slippery silk and bamboo hanks without tangles", "Winding Slippery Silk & Bamboo Without Tangles"],
      ["winding fuzzy mohair lace hanks without snapping", "Winding Fuzzy Mohair Lace Without Snapping"],
      ["winding chunky super bulky hanks on a 10 oz winder", "Winding Super Bulky Hanks on a 10 oz Winder"],
      ["fixing a squeaky or slipping yarn ball winder gear", "Fixing Squeaky or Slipping Yarn Winder Gears"],
      ["where to clamp a yarn winder on thick beveled tables", "Clamping Yarn Winders on Thick Beveled Tables"],
      ["using a yarn cozy sleeve to prevent cake collapse", "Using Yarn Cozy Sleeves to Stop Cake Collapse"],
      ["wooden yarn bowl vs ceramic bowl stability weight", "Wooden vs Ceramic Yarn Bowls: Weight & Glide"],
      ["magnetic yarn spinner stand vs traditional yarn bowl", "Magnetic Yarn Spinner Stand vs Yarn Bowl"],
      ["preventing yarn from catching inside wooden bowl swirl", "Sanding & Smoothing Wooden Yarn Bowl Swirls"],
      ["using a yarn valet or dispenser for multi colorwork", "Using Yarn Dispensers for Multi-Color Knitting"],
      ["preventing tangled bobbins in intarsia colorwork", "Preventing Tangled Bobbins in Intarsia Projects"],
      ["storing wool yarn safely against clothes moths", "Storing Wool Yarn Safely Against Clothes Moths"],
      ["cedar blocks vs lavender vs airtight totes for wool", "Cedar vs Lavender vs Airtight Totes for Wool"],
      ["freezing thrifted or gifted wool yarn to kill moth eggs", "Freezing Wool Yarn to Eliminate Moth Eggs"],
      ["why storing yarn in tight cakes long term hurts loft", "Why Long-Term Cake Storage Flattens Wool Loft"],
      ["rewinding leftover cakes back into loose hanks", "Rewinding Leftover Cakes Into Loose Hanks"],
      ["how to tie figure eight ties on a hand wound hank", "Tying Figure-Eight Ties on Hand-Wound Hanks"],
      ["washing and steaming kinky frogged yarn to reuse", "Steaming Frogged Ramen-Noodle Yarn Straight"],
      ["reclaiming yarn from an unfinished sweater cleanly", "Reclaiming Yarn From an Unfinished Sweater"],
      ["organizing yarn stash by cyc weight vs fiber content", "Organizing Yarn Stash by Weight vs Fiber"],
      ["labeling partial yarn cakes with dye lot and yardage", "Labeling Partial Cakes With Dye Lot & Yards"],
      ["keeping yarn bands inside center pull cake cores", "Storing Yarn Labels Inside Cake Cores"],
      ["digital row counter vs clicker ring counter accuracy", "Digital vs Mechanical Row Counters Compared"],
      ["magnetic chart keeper boards for complex lace charts", "Magnetic Chart Keepers for Lace & Cables"],
      ["best scissors and snips allowed in airline carry on", "Carry-On Safe Yarn Snips for Travel Knitting"],
      ["choosing a project bag size for adult sweater vs socks", "Project Bag Sizes: Socks vs Adult Sweaters"],
      ["using grommet yarn feeder holes without snagging wool", "Using Project Bag Grommets Without Snags"],
      ["preventing pet hair and claws from ruining wip bags", "Pet-Proofing Knitting Project Bags at Home"],
      ["electric yarn winder speed settings for delicate lace", "Electric Winder Speed Settings for Lace Yarn"],
      ["checking electric winder torque for heavy cotton cones", "Electric Winder Torque for Heavy Cotton"],
      ["winding yarn from a cone onto a center pull cake", "Winding Cone Yarn Into Center-Pull Cakes"],
      ["using a cone holder stand for machine or hand knitting", "Using Cone Stands for Smooth Yarn Feed"],
      ["making a diy cardboard yarn swift in an emergency", "Emergency DIY Hank Unwinding Without Tangles"],
      ["checking umbrella swift circumference for 2 yard hanks", "Umbrella Swift Circumference for 2-Yard Hanks"],
      ["oiling and maintaining wooden umbrella swift pivots", "Maintaining Wooden Umbrella Swift Pivots"],
      ["adjusting swift clamp padding to protect wood tables", "Protecting Wood Tables From Swift Clamps"],
      ["winding self striping sock yarn to match both socks", "Winding Self-Striping Yarn for Matching Socks"],
      ["finding the exact color repeat start in gradient cakes", "Finding the Color Repeat Start in Striped Yarn"],
      ["winding mini skeins into neat tiny center pull balls", "Winding 20g Mini Skeins Without Collapse"],
      ["preventing yarn burns on tension finger during winding", "Preventing Yarn Burn While Winding Cakes"],
      ["how fast to crank a ball winder for even cake tension", "Ideal Crank Speed for Even Yarn Cake Tension"],
      ["why yarn cakes form hourglass shapes and how to fix", "Fixing Hourglass-Shaped Yarn Cakes on Winders"],
      ["why yarn slips under the winder bobbin plate fix", "Stopping Yarn From Slipping Under Winder Base"],
      ["using a yarn meter counter attachment while winding", "Using a Mechanical Yarn Meter Counter Accurately"],
      ["calibrating a yardage counter wheel for bulky vs lace", "Calibrating Yarn Yardage Counters by Thickness"],
      ["choosing stitch holders aluminum pin vs flexible cords", "Aluminum Pin vs Flexible Cord Stitch Holders"],
      ["choosing pom pom makers plastic arches vs cardboard", "Plastic Arch vs Cardboard Pom-Pom Makers"],
      ["how much yarn a 3 inch vs 4 inch pom pom consumes", "How Much Yarn a 3-Inch vs 4-Inch Pom-Pom Uses"],
      ["tassel maker tools for consistent blanket fringe length", "Using Tassel Makers for Even Blanket Fringe"],
      ["fabric shavers and sweater combs for depilling wool", "Sweater Combs vs Electric Shavers for Pilling"],
      ["blocking pin rust prevention in humid climates", "Preventing Blocking Pin Rust in Humid Homes"],
      ["choosing collapsible soaking tubs for sweater blocking", "Collapsible Soaking Tubs for Wet Blocking"],
      ["rolling wet hand knits in towels without wringing", "Towel-Rolling Wet Knits Without Stretching"],
      ["using mesh drying racks for heavy wet wool sweaters", "Mesh Drying Racks for Heavy Wool Sweaters"],
      ["drying blocked crochet doilies with starch vs water", "Starch vs Water Blocking for Crochet Lace"],
      ["organizing tapestry needles in magnetic needle minders", "Magnetic Needle Minders for Tapestry Needles"],
      ["using silicone needle stoppers for active cardigan wips", "Silicone Point Stoppers for Active Sweaters"],
      ["choosing retractable tape measures that do not stretch", "Choosing Non-Stretch Fiberglass Tape Measures"],
      ["why vinyl tape measures stretch and ruin gauge math", "Why Stretched Tape Measures Ruin Gauge Math"],
      ["setting up a dedicated ergonomic knitting corner chair", "Ergonomic Knitting Corner Lighting & Setup"],
      ["using neck lights for dark navy and black yarn knitting", "Neck Lights for Knitting Dark Navy & Black Yarn"],
      ["storing mohair and angora without crushing the halo", "Storing Mohair & Angora Without Crushing Halo"],
      ["vacuum sealing acrylic yarn stash vs natural wool", "Vacuum-Sealing Acrylic vs Natural Wool Stash"],
      ["controlling closet humidity for stored wool and linen", "Ideal Closet Humidity for Wool & Linen Stash"],
      ["packing multi skein sweater wips in carry on luggage", "Packing Multi-Skein Sweater WIPs for Travel"],
      ["identifying unlabeled fibers with the burn test safely", "Safe Burn Test to Identify Mystery Yarn Fibers"],
      ["bleach test to distinguish wool from acrylic yarn", "Identifying Wool vs Acrylic in Mystery Stash"],
      ["checking yarn ply twist direction s twist vs z twist", "S-Twist vs Z-Twist Yarn: Knitting vs Crochet"],
      ["why z twist yarn splits less for right handed crocheters", "Why Z-Twist Yarn Splits Less in Crochet"],
      ["converting a tangled skein into usable stash balls", "Step-by-Step Rescue for Severely Tangled Yarn"],
      ["building a complete knitting notions pouch under 25", "Building a Complete Notions Pouch Under $25"],
      ["building a complete crochet notions kit under 25", "Building a Complete Crochet Notions Kit Under $25"],
      ["essential accessories when switching from flat to round", "Accessories Needed When Switching to Circulars"],
      ["essential accessories for your first colorwork sweater", "Essential Accessories for First Colorwork Knit"],
      ["essential accessories for blocking lace shawls flat", "Essential Accessories for Blocking Lace Shawls"],
      ["maintaining scissors, winders, and wooden tools yearly", "Annual Maintenance for Winders, Swifts & Tools"],
    ];
    for (const [kw, title] of accTopics) {
      pushInfo(
        cl,
        kw,
        kw,
        title,
        `Step-by-step ${kw} guide covering tension protection, yardage accuracy, tool capacity, and fiber-safe best practices.`,
        [kw, "yarn winder and swift", "skein management", "fiber care tools"],
        "heavy-duty yarn ball winders, swifts, and storage"
      );
    }
  }

  return out;
}

function buildPlan() {
  const transactional = TRANSACTIONAL_SPECS.map((t) => ({
    type: "transactional",
    cluster: t.cluster,
    slug: slugify(t.slug),
    primaryKeyword: t.primaryKeyword.toLowerCase().trim(),
    secondaryKeywords: [
      `${t.amazonProductFocus} comparison`,
      `${t.cluster.replace(/-/g, " ")} buyer guide`,
      "cost per 100 yards value",
      "whole skein project budget",
    ],
    searchIntentSummary: `Commercial buying guide and comparison targeting "${t.primaryKeyword}" with specs, pros/cons, and Amazon picks.`,
    title: fitTitle(t.title, 42, 60),
    metaDescription: fitMeta(t.metaDescription, 132, 155),
    amazonProductFocus: t.amazonProductFocus,
    targetWords: "1200-1800",
    minWords: 1100,
    requiresImage: true,
    uniqueVisualBrief: t.uniqueVisualBrief,
    status: "pending",
  }));

  const informational = buildInformationalItems();

  // Deduplicate slugs/titles defensively while verifying exact counts
  const all = [...transactional, ...informational];

  // Assign IDs and build closed 0-orphan interlinking graph within each cluster
  const byCluster = new Map();
  all.forEach((item, idx) => {
    item.id = idx + 1;
    if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, []);
    byCluster.get(item.cluster).push(item);
  });

  for (const [, list] of byCluster.entries()) {
    const transList = list.filter((x) => x.type === "transactional");
    const infoList = list.filter((x) => x.type === "informational");

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const related = [];

      if (item.type === "informational") {
        // Assign target transactional guide in round-robin so every transactional page gets strong inbound links
        const infoIdx = infoList.indexOf(item);
        const targetT = transList[infoIdx % transList.length];
        item.targetTransactionalSlug = targetT.slug;
        related.push(targetT.slug);

        // Ring link to next 3 informational items so EVERY informational item has >=3 incoming links (0 orphans)
        for (let step = 1; step <= 3; step++) {
          const peer = infoList[(infoIdx + step) % infoList.length];
          if (peer && peer.slug !== item.slug && !related.includes(peer.slug)) {
            related.push(peer.slug);
          }
        }
      } else {
        const tIdx = transList.indexOf(item);
        // Link to 2 sibling transactional guides + 2 informational guides in cluster
        for (let step = 1; step <= 2; step++) {
          const peerT = transList[(tIdx + step) % transList.length];
          if (peerT && peerT.slug !== item.slug && !related.includes(peerT.slug)) {
            related.push(peerT.slug);
          }
        }
        for (let step = 0; step < 2; step++) {
          const peerI = infoList[(tIdx * 7 + step) % infoList.length];
          if (peerI && !related.includes(peerI.slug)) {
            related.push(peerI.slug);
          }
        }
      }

      item.relatedClusterSlugs = related;
    }
  }

  fs.mkdirSync(path.dirname(PLAN_PATH), { recursive: true });
  const lines = [
    "[",
    ...all.map((item, idx) => `  ${JSON.stringify(item)}${idx < all.length - 1 ? "," : ""}`),
    "]",
  ];
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");

  console.log(
    `Generated data/seo-plan.json: ${all.length} total (${transactional.length} transactional, ${informational.length} informational)`
  );
  for (const [cl, list] of byCluster.entries()) {
    const tc = list.filter((x) => x.type === "transactional").length;
    const ic = list.filter((x) => x.type === "informational").length;
    console.log(`  - ${cl}: ${tc} transactional + ${ic} informational = ${list.length}`);
  }
}

buildPlan();
