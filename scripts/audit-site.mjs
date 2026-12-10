#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
const AMAZON_CONST = path.join(ROOT, "src", "lib", "constants.ts");
const MAX_IMAGE_BYTES = 100 * 1024;

const BANNED_PHRASES = [
  "in today's fast-paced world",
  "delve into",
  "whether you're a seasoned pro or a beginner",
  "in conclusion",
  "look no further",
  "game-changer",
];

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const completed = plan.filter((i) => i.status === "completed");
const pending = plan.filter((i) => i.status === "pending");

const errors = [];
let infoChecked = 0;
let transChecked = 0;
let minInfoWords = Infinity;
let maxInfoWords = 0;
let minTransWords = Infinity;
let maxTransWords = 0;
let maxImgBytes = 0;

for (const item of completed) {
  const artPath = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (!fs.existsSync(artPath)) {
    errors.push(`Missing article JSON: ${item.slug}`);
    continue;
  }
  const raw = fs.readFileSync(artPath, "utf8");
  const lower = raw.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      errors.push(`Banned cliché "${phrase}" found in ${item.slug}`);
    }
  }
  const art = JSON.parse(raw);

  if (!art.title || !art.metaDescription || !art.directAnswer) {
    errors.push(`Missing core SEO metadata fields in ${item.slug}`);
  }
  if (!Array.isArray(art.faqs) || art.faqs.length < 3) {
    errors.push(`Fewer than 3 FAQs in ${item.slug}`);
  }

  if (item.type === "informational") {
    infoChecked++;
    if (art.wordCount < 850) {
      errors.push(`Informational wordCount < 850 (${art.wordCount}): ${item.slug}`);
    }
    minInfoWords = Math.min(minInfoWords, art.wordCount);
    maxInfoWords = Math.max(maxInfoWords, art.wordCount);
    if (art.image) {
      errors.push(`Informational must NOT have image field: ${item.slug}`);
    }
    const strayImg = path.join(IMAGES_DIR, `${item.slug}.webp`);
    if (fs.existsSync(strayImg)) {
      errors.push(`Stray WebP exists for informational: ${item.slug}.webp`);
    }
  } else {
    transChecked++;
    if (art.wordCount < 1100) {
      errors.push(`Transactional wordCount < 1100 (${art.wordCount}): ${item.slug}`);
    }
    minTransWords = Math.min(minTransWords, art.wordCount);
    maxTransWords = Math.max(maxTransWords, art.wordCount);
    const imgPath = path.join(IMAGES_DIR, `${item.slug}.webp`);
    if (!fs.existsSync(imgPath)) {
      errors.push(`Missing WebP image for transactional: ${item.slug}.webp`);
    } else {
      const sz = fs.statSync(imgPath).size;
      if (sz === 0 || sz >= MAX_IMAGE_BYTES) {
        errors.push(`Image size >= 100KB (${sz} bytes) for ${item.slug}.webp`);
      }
      maxImgBytes = Math.max(maxImgBytes, sz);
    }
  }
}

const constCode = fs.readFileSync(AMAZON_CONST, "utf8");
const hasUS = constCode.includes("yarnprojectbudget-20");
const hasES = constCode.includes("yarnprojectbudget-21");
if (!hasUS || !hasES) {
  errors.push(`Amazon tracking tags missing: US=${hasUS}, ES=${hasES}`);
}

const usedPromptsCount = fs.existsSync(USED_PROMPTS_PATH)
  ? Object.keys(JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"))).length
  : 0;

if (errors.length > 0) {
  console.error(`AUDIT FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  process.exit(1);
}

console.log(`=== YARNPROJECTBUDGET.COM SITE AUDIT PASS ===`);
console.log(`Plan Status: ${completed.length} completed / ${pending.length} pending (${plan.length} total)`);
console.log(`Transactional: ${transChecked} checked | words ${transChecked ? `${minTransWords}-${maxTransWords}` : "n/a"} | max WebP ${(maxImgBytes / 1024).toFixed(1)} KB | prompts tracked: ${usedPromptsCount}`);
console.log(`Informational: ${infoChecked} checked | words ${infoChecked ? `${minInfoWords}-${maxInfoWords}` : "n/a"} | 0 images`);
console.log(`Amazon Tags: US(yarnprojectbudget-20)=${hasUS}, ES(yarnprojectbudget-21)=${hasES}`);
