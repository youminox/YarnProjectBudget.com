#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for YarnProjectBudget.com
 * STRICT RULE: ONLY runs for items with type === "transactional" and requiresImage === true.
 * Calls Supabase Edge Function `yarnprojectbudget-images` (gpt-image-2.5-flare, quality="low", output_format="webp"),
 * compresses via `sharp` to strictly < 100 KB (< 102,400 bytes), and tracks anti-similarity in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const EDGE_URL =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/yarnprojectbudget-images";
const IMG_TOKEN = process.env.YPB_IMG_TOKEN || "ypb-img-2026";
const MAX_BYTES = 100 * 1024; // Strictly < 100 KB (102,400 bytes)

const SETTINGS = [
  "sunlit oak fiber-arts workbench with woven linen cloth",
  "cozy modern craft studio desk beside a north-facing window",
  "bright Scandinavian living room armchair and wooden side table",
  "minimalist knitwear workshop counter with soft neutral plaster wall",
  "warm mid-century study table with birch wood grain",
  "rustic farmhouse dining table in soft morning light",
  "organized home knitting nook with woven seagrass storage basket",
  "clean studio stone countertop with warm ceramic accents",
  "quiet sunlit conservatory bench with natural timber planks",
  "modern apartment craft shelf with matte clay and wood finishes",
];

const LIGHTINGS = [
  "soft diffused morning window daylight",
  "warm late-afternoon golden sunbeam with gentle shadows",
  "crisp overcast north studio light showing true yarn texture",
  "bright airy natural daylight with soft bounce fill",
  "warm interior afternoon glow highlighting fiber halo",
];

const PALETTES = [
  "warm merino ivory, terracotta rust, sage green, and oak",
  "heather oatmeal, deep indigo, brushed brass, and walnut",
  "soft dove gray, honey ochre, birch wood, and alabaster",
  "eucalyptus green, flax linen, warm clay, and slate",
  "cranberry wool, cream cotton, charcoal steel, and pale ash",
];

const ANGLES = [
  "35mm editorial eye-level three-quarter framing",
  "50mm shallow depth-of-field close-up highlighting fiber ply",
  "clean overhead flat-lay studio workbench composition",
  "diagonal 40mm side-angle composition with natural bokeh",
  "low-angle tabletop perspective emphasizing yarn volume",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
  } catch {
    return {};
  }
}

function saveUsedPrompts(data) {
  fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildDistinctVisualSpec(item, usedMap) {
  const usedSignatures = new Set(Object.values(usedMap).map((v) => v.signature));
  const base = hashSeed(item.slug);

  let chosen = null;
  for (let offset = 0; offset < 100; offset++) {
    const sIdx = (base + offset) % SETTINGS.length;
    const lIdx = (base * 3 + offset) % LIGHTINGS.length;
    const pIdx = (base * 7 + offset) % PALETTES.length;
    const aIdx = (base * 11 + offset) % ANGLES.length;
    const signature = `${sIdx}-${lIdx}-${pIdx}-${aIdx}`;
    if (!usedSignatures.has(signature) || offset === 99) {
      chosen = {
        setting: SETTINGS[sIdx],
        lighting: LIGHTINGS[lIdx],
        palette: PALETTES[pIdx],
        cameraAngle: ANGLES[aIdx],
        signature,
      };
      break;
    }
  }

  const subject = item.uniqueVisualBrief || item.amazonProductFocus || item.title;
  const action = "arranged cleanly for a practical knitting and crochet studio comparison";
  const prompt = `${chosen.cameraAngle}, ${subject}, ${action}, placed on a ${chosen.setting}, ${chosen.lighting}, color palette of ${chosen.palette}. Photorealistic editorial craft photography, strictly no text, no yarn paper labels, no logos, no watermarks.`;

  return {
    prompt,
    meta: {
      subject,
      action,
      ...chosen,
    },
  };
}

export async function generateImageForTransactional(item) {
  if (!item || item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(
      `FORBIDDEN: Image generation is strictly prohibited for informational items (${item?.slug}).`
    );
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);

  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outPath).metadata();
      return {
        path: outPath,
        bytes: stat.size,
        width: meta.width || 800,
        height: meta.height || 500,
        cached: true,
      };
    }
  }

  const used = loadUsedPrompts();
  const { prompt, meta } = buildDistinctVisualSpec(item, used);

  for (const [prevSlug, prevInfo] of Object.entries(used)) {
    if (prevSlug !== item.slug && prevInfo.prompt === prompt) {
      throw new Error(`SIMILARITY_COLLISION: Prompt for ${item.slug} matches ${prevSlug}`);
    }
  }

  let data = null;
  let lastErr = "";
  const delays = [2000, 4000, 8000, 12000];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    const res = await fetch(EDGE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-ypb-token": IMG_TOKEN,
      },
      body: JSON.stringify({
        slug: item.slug,
        prompt,
        size: "landscape",
      }),
    });

    data = await res.json().catch(() => ({}));
    if (data.ok && data.b64_json) break;

    lastErr = String(data.error || res.status);
    if (/OPENAI_BILLING_BLOCK|insufficient_quota|billing/i.test(lastErr)) {
      throw new Error(`Image API billing block for ${item.slug}: ${lastErr}`);
    }
    if (attempt < delays.length) {
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }

  if (!data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: ${lastErr}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");

  const targets = [
    [800, 500],
    [760, 475],
    [720, 450],
    [640, 400],
  ];
  const qualities = [76, 68, 60, 52, 44, 36, 30];

  let finalBuf = null;
  let finalW = 800;
  let finalH = 500;
  let finalQ = 76;

  outer: for (const [w, h] of targets) {
    for (const q of qualities) {
      const buf = await sharp(rawBuf)
        .resize(w, h, { fit: "cover", position: "attention" })
        .webp({ quality: q, effort: 5 })
        .toBuffer();
      if (buf.length < MAX_BYTES) {
        finalBuf = buf;
        finalW = w;
        finalH = h;
        finalQ = q;
        break outer;
      }
    }
  }

  if (!finalBuf || finalBuf.length >= MAX_BYTES) {
    throw new Error(`Could not compress ${item.slug}.webp below 100 KB`);
  }

  fs.writeFileSync(outPath, finalBuf);

  used[item.slug] = {
    ...meta,
    prompt,
    model: data.model || "gpt-image-2.5-flare",
    bytes: finalBuf.length,
    width: finalW,
    height: finalH,
    quality: finalQ,
    createdAt: new Date().toISOString(),
  };
  saveUsedPrompts(used);

  return {
    path: outPath,
    bytes: finalBuf.length,
    width: finalW,
    height: finalH,
    model: data.model,
    cached: false,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const targetSlug = process.argv[2];
  if (!targetSlug) {
    console.error("Usage: node scripts/generate-image.mjs <transactional-slug>");
    process.exit(1);
  }
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const item = plan.find((i) => i.slug === targetSlug);
  if (!item) {
    console.error(`Slug not found: ${targetSlug}`);
    process.exit(1);
  }
  const res = await generateImageForTransactional(item);
  console.log("Generated:", res);
}
