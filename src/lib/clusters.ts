export interface ClusterDefinition {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  transactionalCount: number;
  informationalCount: number;
  accentHex: string;
  defaultAmazonCategory: string;
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    slug: "yarn-substitution-conversion",
    name: "Yarn Substitution & Put-Up Conversion",
    shortName: "Yarn Substitution",
    tagline: "Convert pattern yards to whole skeins across weights, fibers, and put-up sizes.",
    description:
      "Master exact skein-to-skein math when swapping 50g balls, 100g hanks, 198g value skeins, and jumbo 454g cones across merino, wool, cotton, acrylic, and alpaca without distorting drape or running short.",
    transactionalCount: 8,
    informationalCount: 220,
    accentHex: "#B84A27",
    defaultAmazonCategory: "worsted-substitution",
  },
  {
    slug: "gauge-swatch-calibration",
    name: "Gauge Swatch Math & Yardage Calibration",
    shortName: "Gauge Swatch Math",
    tagline: "Use your blocked swatch stitches, rows, and gram weight to dial in exact skeins.",
    description:
      "Learn how to knit, block, measure, and weigh a 4x4-inch gauge swatch so your stitch tension, row density, and fiber bloom translate into accurate whole-skein orders before checkout.",
    transactionalCount: 5,
    informationalCount: 185,
    accentHex: "#2F6B55",
    defaultAmazonCategory: "gauge-tools",
  },
  {
    slug: "garment-yardage-estimator",
    name: "Garment Yardage & Skein Estimator",
    shortName: "Garment Yardage",
    tagline: "Sweater, cardigan, vest, sock, hat, and shawl yardage by size and CYC weight.",
    description:
      "Reference exact yardage, whole-skein counts, and dye-lot safety buffers for garments from baby sizes through 5XL across fingering, DK, worsted, and bulky yarns.",
    transactionalCount: 7,
    informationalCount: 215,
    accentHex: "#355C7D",
    defaultAmazonCategory: "garment-yarns",
  },
  {
    slug: "blanket-home-yardage",
    name: "Blanket, Afghan & Home Decor Calculator",
    shortName: "Blanket Yardage",
    tagline: "Calculate exact skeins and total budget for lovey, crib, throw, queen, and king blankets.",
    description:
      "Plan full-size knitted and crocheted blankets, granny squares, C2C afghans, and chunky chenille throws with realistic stripe waste, border yardage, and multi-pack yarn pricing.",
    transactionalCount: 7,
    informationalCount: 200,
    accentHex: "#8C5E3C",
    defaultAmazonCategory: "blanket-yarns",
  },
  {
    slug: "stitch-yarn-consumption",
    name: "Stitch Pattern Consumption & Knit vs Crochet",
    shortName: "Stitch Consumption",
    tagline: "Measure how cables, brioche, waffle, puff, and crochet stitches change total yardage.",
    description:
      "Compare yard-per-square-inch consumption across textured knitting and crochet stitches, see why crochet consumes 20–35% more yarn than stockinette, and solve yarn-chicken bottlenecks.",
    transactionalCount: 5,
    informationalCount: 180,
    accentHex: "#6D4C7D",
    defaultAmazonCategory: "stitch-yarns",
  },
  {
    slug: "project-cost-budgeting",
    name: "Project Cost Comparison & Yarn Budgeting",
    shortName: "Project Budgeting",
    tagline: "Compare true cost per 100 yards, whole-skein totals, and cones vs. retail skeins.",
    description:
      "Look past misleading per-skein sticker prices by comparing real cost per 100 yards, whole-skein rounding penalties, bulk pack savings, and craft-fair material pricing.",
    transactionalCount: 6,
    informationalCount: 175,
    accentHex: "#9A6B26",
    defaultAmazonCategory: "bulk-value-yarns",
  },
  {
    slug: "needles-hooks-sizing",
    name: "Interchangeable Needles, Hooks & Tension",
    shortName: "Needles & Hooks",
    tagline: "Understand how needle material, cable length, and hook shape affect gauge and yarn use.",
    description:
      "Compare stainless steel, birch wood, bamboo, and ergonomic crochet hooks, convert US/metric/UK sizes accurately, and see how slippery vs. grippy tips shift stitch gauge and yardage.",
    transactionalCount: 6,
    informationalCount: 175,
    accentHex: "#2B5B6C",
    defaultAmazonCategory: "needles-hooks",
  },
  {
    slug: "winders-swifts-accessories",
    name: "Yarn Winders, Swifts & Skein Management",
    shortName: "Winders & Swifts",
    tagline: "Wind hanks into center-pull cakes cleanly and measure mystery stash yardage.",
    description:
      "Choose between 4 oz and 10 oz jumbo yarn ball winders, umbrella vs. tabletop swifts, niddy-noddy measuring methods, and project storage that keeps fiber tension undistorted.",
    transactionalCount: 6,
    informationalCount: 150,
    accentHex: "#556B2F",
    defaultAmazonCategory: "winders-swifts",
  },
];

export const CLUSTER_MAP: Record<string, ClusterDefinition> = Object.fromEntries(
  CLUSTERS.map((c) => [c.slug, c])
);

export function getCluster(slug: string): ClusterDefinition | undefined {
  return CLUSTER_MAP[slug];
}
