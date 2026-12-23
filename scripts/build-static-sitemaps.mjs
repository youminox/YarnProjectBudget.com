#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SITE_URL = "https://yarnprojectbudget.com";
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const SITEMAPS_DIR = path.join(PUBLIC_DIR, "sitemaps");

const CLUSTERS = [
  "yarn-substitution-conversion",
  "gauge-swatch-calibration",
  "garment-yardage-estimator",
  "blanket-home-yardage",
  "stitch-yarn-consumption",
  "project-cost-budgeting",
  "needles-hooks-sizing",
  "winders-swifts-accessories",
];

const now = new Date().toISOString();
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8")).filter(
  (i) => i.status === "completed"
);

fs.mkdirSync(SITEMAPS_DIR, { recursive: true });

function renderUrlset(entries) {
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries
      .map(
        (e) =>
          `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>${e.freq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
      )
      .join("\n") +
    `\n</urlset>\n`
  );
}

// 1. core.xml
const coreEntries = [
  { loc: `${SITE_URL}/`, freq: "daily", priority: "1.0" },
  { loc: `${SITE_URL}/reviews/`, freq: "weekly", priority: "0.9" },
  { loc: `${SITE_URL}/guides/`, freq: "weekly", priority: "0.9" },
  { loc: `${SITE_URL}/about/`, freq: "monthly", priority: "0.5" },
  { loc: `${SITE_URL}/affiliate-disclosure/`, freq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/privacy-policy/`, freq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/terms-of-service/`, freq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/legal-notice/`, freq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, freq: "monthly", priority: "0.6" },
  ...CLUSTERS.map((c) => ({ loc: `${SITE_URL}/${c}/`, freq: "weekly", priority: "0.85" })),
];
fs.writeFileSync(path.join(SITEMAPS_DIR, "core.xml"), renderUrlset(coreEntries), "utf8");

// 2. transactional.xml
const transEntries = plan
  .filter((i) => i.type === "transactional")
  .map((i) => ({ loc: `${SITE_URL}/${i.cluster}/${i.slug}/`, freq: "monthly", priority: "0.8" }));
fs.writeFileSync(path.join(SITEMAPS_DIR, "transactional.xml"), renderUrlset(transEntries), "utf8");

// 3. Per-cluster informational sub-sitemaps
for (const c of CLUSTERS) {
  const entries = plan
    .filter((i) => i.type === "informational" && i.cluster === c)
    .map((i) => ({ loc: `${SITE_URL}/${i.cluster}/${i.slug}/`, freq: "monthly", priority: "0.75" }));
  fs.writeFileSync(path.join(SITEMAPS_DIR, `${c}.xml`), renderUrlset(entries), "utf8");
}

// 4. sitemap-index.xml
const subFiles = ["core.xml", "transactional.xml", ...CLUSTERS.map((c) => `${c}.xml`)];
const indexXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  subFiles
    .map(
      (f) =>
        `  <sitemap>\n    <loc>${SITE_URL}/sitemaps/${f}</loc>\n    <lastmod>${now}</lastmod>\n  </sitemap>`
    )
    .join("\n") +
  `\n</sitemapindex>\n`;
fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-index.xml"), indexXml, "utf8");

console.log(
  `Generated public/sitemap-index.xml + ${subFiles.length} sub-sitemaps covering ${coreEntries.length + plan.length} total URLs.`
);
