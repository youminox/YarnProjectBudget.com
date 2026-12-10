import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const AMAZON_TAG_US = "yarnprojectbudget-20";
const AMAZON_TAG_ES = "yarnprojectbudget-21";

function buildSearchUrl(query: string, region: "US" | "ES"): string {
  const q = encodeURIComponent(query);
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

const PRODUCT_PICKS: Record<
  string,
  { id: string; badge: string; title: string; subtitle: string; queryUS: string; queryES: string }
> = {
  "worsted-value-yarn": {
    id: "worsted-value-yarn",
    badge: "Best Value Worsted",
    title: "Caron One Pound Worsted Acrylic Yarn (812 yds / 454g)",
    subtitle: "High yardage per skein minimizes dye-lot joins and cuts blanket or sweater budget.",
    queryUS: "Caron One Pound worsted weight yarn 812 yards",
    queryES: "ovillo lana acrilica grosor medio gran formato 400g",
  },
  "merino-wool-substitute": {
    id: "merino-wool-substitute",
    badge: "Superwash Merino",
    title: "Lion Brand Wool-Ease & Superwash Merino Worsted Bundles",
    subtitle: "Warm, elastic 200-220 yd worsted put-ups ideal for garment yarn substitutions.",
    queryUS: "Lion Brand Wool-Ease worsted yarn pack",
    queryES: "lana merino superwash ovillos tejer 100g",
  },
  "interchangeable-needles": {
    id: "interchangeable-needles",
    badge: "Needle Set",
    title: "ChiaoGoo Twist Red Lace Stainless Interchangeable Needle Set",
    subtitle: "Memory-free cables and crisp tips for accurate stitch gauge across weights.",
    queryUS: "ChiaoGoo Twist Red Lace interchangeable knitting needle set",
    queryES: "agujas circulares intercambiables acero inoxidable tejer",
  },
  "ergonomic-crochet-hooks": {
    id: "ergonomic-crochet-hooks",
    badge: "Crochet Hooks",
    title: "Clover Amour Ergonomic Crochet Hook Set (10 Sizes)",
    subtitle: "Smooth aluminum shafts help maintain consistent crochet tension and yardage.",
    queryUS: "Clover Amour ergonomic crochet hook set",
    queryES: "ganchillos ergonomicos crochet set Clover Amour",
  },
  "jumbo-yarn-winder": {
    id: "jumbo-yarn-winder",
    badge: "Skein Management",
    title: "Stanwood Needlecraft Large 10 oz Heavy-Duty Yarn Ball Winder",
    subtitle: "Winds hanks into even center-pull cakes without over-stretching fiber yardage.",
    queryUS: "Stanwood Needlecraft large 10 oz metal yarn ball winder",
    queryES: "ovilladora lana manual gran capacidad 300g",
  },
  "swatch-scale-ruler": {
    id: "swatch-scale-ruler",
    badge: "Gauge Calibration",
    title: "0.1g Precision Digital Yarn Scale & Knitting Gauge Ruler Kit",
    subtitle: "Weigh your blocked gauge swatch to estimate exact remaining skeins in grams.",
    queryUS: "0.1g digital gram scale knitting gauge swatch ruler",
    queryES: "bascula digital precision 0.1g regla muestra tejido",
  },
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function estimateCostUsd(model: string, pt: number, ct: number): number {
  if (model.includes("mini")) {
    return Number(((pt * 0.15 + ct * 0.6) / 1_000_000).toFixed(6));
  }
  return Number(((pt * 2.5 + ct * 10) / 1_000_000).toFixed(6));
}

const SYSTEM_PROMPT = `You are the YarnProjectBudget.com AI Yarn Substitution & Project Cost Assistant (100% English).
Help knitters and crocheters substitute pattern yarn with alternative yarns sold in different skein lengths, convert total required yards/meters into whole ceiling skeins, adjust estimates using blocked gauge swatch ratios, and compare total project budgets across yarn brands, interchangeable needles, crochet hooks, and yarn winders.

Core textile formulas:
- Whole Skeins Needed = Math.ceil(Adjusted_Required_Yards / Substitute_Yards_Per_Skein).
- Meters to Yards = meters * 1.09361; Yards to Meters = yards * 0.9144.
- Gauge Swatch Adjustment: If a knitter's swatch has more stitches per 4 inches than the pattern (tighter gauge), or uses a thicker yarn, adjust yardage using area/gram ratio or add 10% dye-lot & swatching buffer.
- Always compare Cost per 100 Yards AND Total Whole-Skein Project Cost (since you cannot buy partial skeins).

Respond strictly as valid JSON:
{
  "reply": "Clear, concise, expert English answer with exact whole-skein math, gauge swatch note, and budget comparison.",
  "recommended_pick_ids": ["worsted-value-yarn", "swatch-scale-ruler"],
  "suggested_options": ["Convert 1,400 yards into 220-yd vs 364-yd skeins", "How to adjust yardage from a gauge swatch", "Best jumbo yarn winder for 100g hanks"]
}
Only use pick IDs from: worsted-value-yarn, merino-wool-substitute, interchangeable-needles, ergonomic-crochet-hooks, jumbo-yarn-winder, swatch-scale-ruler.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const mode = body.mode || "chat";
    const region: "US" | "ES" = body.region === "ES" ? "ES" : "US";

    const { data: configRow } = await supabase
      .from("yarnprojectbudget_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = configRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      welcome_message:
        "Hi! I am the YarnProjectBudget.com Yarn Substitution & Cost Assistant. Share your pattern yardage, substitute skein length, or gauge swatch ratio and I will calculate exact whole skeins and project cost.",
      custom_instructions: "",
    };

    if (mode === "config" || req.method === "GET") {
      return json({
        is_enabled: config.is_enabled,
        welcome_message: config.welcome_message,
        ai_model: config.ai_model || "gpt-4o-mini",
        max_messages_per_session: config.max_messages_per_session,
      });
    }

    if (mode === "click") {
      const sessionId = body.session_id || null;
      await supabase.from("yarnprojectbudget_chat_clicks").insert({
        session_id: sessionId,
        visitor_id: String(body.visitor_id || "anon").slice(0, 100),
        domain: "yarnprojectbudget.com",
        product_id: String(body.product_id || "").slice(0, 100),
        product_title: String(body.product_title || "").slice(0, 200),
        amazon_url: String(body.amazon_url || "").slice(0, 500),
        page_url: String(body.page_url || "/").slice(0, 300),
      });
      if (sessionId) {
        const { data: sess } = await supabase
          .from("yarnprojectbudget_chat_sessions")
          .select("clicks_count, clicked_urls")
          .eq("id", sessionId)
          .maybeSingle();
        if (sess) {
          const urls = Array.isArray(sess.clicked_urls) ? sess.clicked_urls : [];
          urls.push(String(body.amazon_url || "").slice(0, 300));
          await supabase
            .from("yarnprojectbudget_chat_sessions")
            .update({
              clicks_count: (sess.clicks_count || 0) + 1,
              clicked_urls: urls.slice(-20),
            })
            .eq("id", sessionId);
        }
      }
      return json({ ok: true });
    }

    if (!config.is_enabled) {
      return json({
        reply: "Our AI assistant is briefly offline. Use our free Yarn Substitution & Budget Calculator on the homepage!",
        recommended_products: [],
        suggested_options: ["Convert pattern yards to whole skeins"],
        disabled: true,
      });
    }

    const userMessage = String(body.message || "").trim();
    const visitorId = String(body.visitor_id || "anon").slice(0, 100);
    const pageUrl = String(body.page_url || "/").slice(0, 300);
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    let sessionId: string | null = body.session_id || null;

    if (!userMessage) return json({ error: "Message is required" }, 400);

    const modelToUse = config.ai_model || "gpt-4o-mini";

    if (!sessionId) {
      const { data: created } = await supabase
        .from("yarnprojectbudget_chat_sessions")
        .insert({
          visitor_id: visitorId,
          domain: "yarnprojectbudget.com",
          page_url: pageUrl,
          user_agent: req.headers.get("user-agent") || "",
          first_user_message: userMessage.slice(0, 500),
          last_user_message: userMessage.slice(0, 500),
          messages_count: 1,
          model_used: modelToUse,
        })
        .select("id")
        .single();
      sessionId = created?.id || null;
    } else {
      const { data: existing } = await supabase
        .from("yarnprojectbudget_chat_sessions")
        .select("messages_count")
        .eq("id", sessionId)
        .maybeSingle();
      await supabase
        .from("yarnprojectbudget_chat_sessions")
        .update({
          last_user_message: userMessage.slice(0, 500),
          messages_count: (existing?.messages_count || 0) + 1,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    if (sessionId) {
      await supabase.from("yarnprojectbudget_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
        model: modelToUse,
      });
    }

    const messagesForOpenAI = [
      {
        role: "system",
        content: config.custom_instructions
          ? `${SYSTEM_PROMPT}\n\nAdditional instructions:\n${config.custom_instructions}`
          : SYSTEM_PROMPT,
      },
      ...history.map((m: { role?: string; content?: string }) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 1500),
      })),
      { role: "user", content: userMessage.slice(0, 1500) },
    ];

    const oaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelToUse,
        temperature: Number(config.temperature ?? 0.35),
        response_format: { type: "json_object" },
        messages: messagesForOpenAI,
      }),
    });

    const oaiData = await oaiRes.json();
    const rawContent = oaiData?.choices?.[0]?.message?.content || "{}";
    let parsed: { reply?: string; recommended_pick_ids?: string[]; suggested_options?: string[] } = {};
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      parsed = { reply: rawContent, recommended_pick_ids: [], suggested_options: [] };
    }

    const reply =
      parsed.reply ||
      "Divide your total pattern yardage (plus a 10% gauge swatch & dye-lot buffer) by the substitute yarn's yards per skein, then always round up to whole skeins. Tell me your pattern yardage and target yarn put-up to compare brand costs!";

    const pickIds = Array.isArray(parsed.recommended_pick_ids) ? parsed.recommended_pick_ids.slice(0, 2) : [];
    const recommendedProducts = pickIds
      .map((id) => PRODUCT_PICKS[id])
      .filter(Boolean)
      .map((p) => ({
        id: p.id,
        badge: p.badge,
        title: p.title,
        subtitle: p.subtitle,
        amazonUrl: buildSearchUrl(region === "ES" ? p.queryES : p.queryUS, region),
      }));

    const suggestedOptions = Array.isArray(parsed.suggested_options)
      ? parsed.suggested_options.slice(0, 3)
      : [
          "Convert 1,400 yards into whole skeins",
          "Adjust yardage using my gauge swatch",
          "Compare acrylic vs merino project budget",
        ];

    const pt = Number(oaiData?.usage?.prompt_tokens || 0);
    const ct = Number(oaiData?.usage?.completion_tokens || 0);
    const tt = pt + ct;
    const costUsd = estimateCostUsd(modelToUse, pt, ct);

    if (sessionId) {
      await supabase.from("yarnprojectbudget_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        recommended_articles: recommendedProducts,
        suggested_options: suggestedOptions,
        model: modelToUse,
        prompt_tokens: pt,
        completion_tokens: ct,
        total_tokens: tt,
        cost_usd: costUsd,
      });

      const { data: sess } = await supabase
        .from("yarnprojectbudget_chat_sessions")
        .select("messages_count, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd")
        .eq("id", sessionId)
        .maybeSingle();

      if (sess) {
        await supabase
          .from("yarnprojectbudget_chat_sessions")
          .update({
            messages_count: (sess.messages_count || 0) + 1,
            prompt_tokens: (sess.prompt_tokens || 0) + pt,
            completion_tokens: (sess.completion_tokens || 0) + ct,
            total_tokens: (sess.total_tokens || 0) + tt,
            estimated_cost_usd: Number(((Number(sess.estimated_cost_usd) || 0) + costUsd).toFixed(6)),
            last_message_at: new Date().toISOString(),
          })
          .eq("id", sessionId);
      }
    }

    return json({
      session_id: sessionId,
      reply,
      recommended_products: recommendedProducts,
      suggested_options: suggestedOptions,
      model: modelToUse,
    });
  } catch (err) {
    return json({ error: (err as Error).message || "Internal server error" }, 500);
  }
});
