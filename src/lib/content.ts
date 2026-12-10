import fs from "node:fs";
import path from "node:path";

export type ArticleType = "informational" | "transactional";

export interface SeoPlanItem {
  id: number;
  type: ArticleType;
  cluster: string;
  slug: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntentSummary: string;
  title: string;
  metaDescription: string;
  relatedClusterSlugs: string[];
  targetTransactionalSlug?: string;
  amazonProductFocus: string;
  targetWords: string;
  minWords: number;
  requiresImage: boolean;
  uniqueVisualBrief: string | null;
  status: "pending" | "completed";
}

export interface ArticleTable {
  headers: string[];
  rows: string[][];
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
  table?: ArticleTable;
}

export interface TransactionalProduct {
  name: string;
  badge: string;
  bestFor: string;
  priceRange: string;
  specs: string[];
  analysis: string;
  pros: string[];
  cons: string[];
  amazonQueryUS: string;
  amazonQueryES: string;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleData {
  id: number;
  slug: string;
  type: ArticleType;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  directAnswer: string;
  readMinutes: number;
  wordCount: number;
  updatedAt: string;
  amazonProductFocus: string;
  relatedClusterSlugs: string[];
  targetTransactionalSlug?: string;
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  comparisonTable?: ArticleTable;
  sections: ArticleSection[];
  products?: TransactionalProduct[];
  buyersGuide?: {
    id: string;
    heading: string;
    paragraphs: string[];
    bullets: string[];
  };
  faqs: ArticleFaq[];
}

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

let cachedPlan: SeoPlanItem[] | null = null;
let cachedPlanMtime = 0;

export function getAllPlanItems(): SeoPlanItem[] {
  if (!fs.existsSync(PLAN_PATH)) return [];
  const stat = fs.statSync(PLAN_PATH);
  if (cachedPlan && cachedPlanMtime === stat.mtimeMs) {
    return cachedPlan;
  }
  const raw = fs.readFileSync(PLAN_PATH, "utf8");
  cachedPlan = JSON.parse(raw) as SeoPlanItem[];
  cachedPlanMtime = stat.mtimeMs;
  return cachedPlan;
}

export function getCompletedPlanItems(): SeoPlanItem[] {
  return getAllPlanItems().filter((i) => i.status === "completed");
}

export function getCompletedByCluster(cluster: string): SeoPlanItem[] {
  return getCompletedPlanItems().filter((i) => i.cluster === cluster);
}

export function getCompletedByType(type: ArticleType): SeoPlanItem[] {
  return getCompletedPlanItems().filter((i) => i.type === type);
}

export function getArticleBySlug(cluster: string, slug: string): ArticleData | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8")) as ArticleData;
    if (data.cluster !== cluster) return null;
    return data;
  } catch {
    return null;
  }
}

export function articleUrl(cluster: string, slug: string): string {
  return `/${cluster}/${slug}/`;
}

export function clusterUrl(cluster: string): string {
  return `/${cluster}/`;
}
