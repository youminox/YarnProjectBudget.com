#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");

if (!fs.existsSync(PLAN_PATH)) {
  console.error("ERROR: data/seo-plan.json not found.");
  process.exit(1);
}

const items = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const trans = items.filter((i) => i.type === "transactional");
const info = items.filter((i) => i.type === "informational");

const errors = [];

if (trans.length !== 50) {
  errors.push(`Expected exactly 50 transactional items, got ${trans.length}`);
}
if (info.length !== 1500) {
  errors.push(`Expected exactly 1500 informational items, got ${info.length}`);
}

const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const metas = new Set();
const bySlug = new Map(items.map((i) => [i.slug, i]));
const inboundCount = new Map(items.map((i) => [i.slug, 0]));

for (const item of items) {
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = item.primaryKeyword.trim().toLowerCase();
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  keywords.add(kw);

  const tt = item.title.trim().toLowerCase();
  if (titles.has(tt)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(tt);

  const md = item.metaDescription.trim().toLowerCase();
  if (metas.has(md)) errors.push(`Duplicate metaDescription: ${item.slug}`);
  metas.add(md);

  if (item.title.length > 65) {
    errors.push(`Title too long (${item.title.length}): ${item.title}`);
  }
  if (item.metaDescription.length < 115 || item.metaDescription.length > 160) {
    errors.push(`Meta description length out of bounds (${item.metaDescription.length}): ${item.slug}`);
  }

  if (item.type === "informational") {
    if (item.requiresImage !== false) errors.push(`Informational requiresImage !== false: ${item.slug}`);
    if (item.uniqueVisualBrief !== null) errors.push(`Informational visual brief not null: ${item.slug}`);
    if (item.minWords < 850) errors.push(`Informational minWords < 850: ${item.slug}`);
    if (/^best\s/i.test(item.title)) errors.push(`Informational title starts with 'Best ': ${item.title}`);
    if (!item.targetTransactionalSlug || !bySlug.has(item.targetTransactionalSlug)) {
      errors.push(`Invalid targetTransactionalSlug on ${item.slug}`);
    }
  } else if (item.type === "transactional") {
    if (item.requiresImage !== true) errors.push(`Transactional requiresImage !== true: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`Transactional missing uniqueVisualBrief: ${item.slug}`);
    if (item.minWords < 1100) errors.push(`Transactional minWords < 1100: ${item.slug}`);
  } else {
    errors.push(`Invalid type ${item.type} on ${item.slug}`);
  }

  if (!Array.isArray(item.relatedClusterSlugs) || item.relatedClusterSlugs.length < 3) {
    errors.push(`Insufficient relatedClusterSlugs on ${item.slug}`);
  } else {
    for (const rel of item.relatedClusterSlugs) {
      if (!bySlug.has(rel)) {
        errors.push(`Broken relatedClusterSlug ${rel} on ${item.slug}`);
      } else {
        inboundCount.set(rel, (inboundCount.get(rel) || 0) + 1);
      }
    }
  }
}

let orphans = 0;
for (const [slug, count] of inboundCount.entries()) {
  if (count === 0) {
    orphans++;
    errors.push(`Orphan page (0 peer inbound links): ${slug}`);
  }
}

// SERP Overlap / Jaccard Check within same cluster for primaryKeyword
const stop = new Set(["the", "a", "an", "for", "of", "in", "to", "with", "and", "or", "how", "is", "on", "your", "yarn"]);
const tokenize = (kw) =>
  new Set(
    kw
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w && !stop.has(w))
  );

const byCluster = new Map();
for (const item of items) {
  if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, []);
  byCluster.get(item.cluster).push({ item, tokens: tokenize(item.primaryKeyword) });
}

let nearCollisions = 0;
for (const [, entries] of byCluster.entries()) {
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i].tokens;
      const b = entries[j].tokens;
      if (a.size === 0 || b.size === 0) continue;
      let inter = 0;
      for (const t of a) if (b.has(t)) inter++;
      const union = a.size + b.size - inter;
      const jaccard = inter / union;
      if (jaccard >= 0.92) {
        nearCollisions++;
        errors.push(
          `SERP overlap (${jaccard.toFixed(2)}): "${entries[i].item.primaryKeyword}" vs "${entries[j].item.primaryKeyword}"`
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`SEO PLAN VALIDATION FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  process.exit(1);
}

console.log(
  `PASS: ${items.length} URLs validated (${trans.length} transactional, ${info.length} informational), 0 duplicates, ${nearCollisions} SERP overlaps, ${orphans} orphan pages.`
);
