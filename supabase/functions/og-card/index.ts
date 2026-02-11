import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CRAWLERS = /bot|crawl|spider|slurp|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Discordbot|Googlebot|bingbot/i;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get("slug");
    if (!slug) {
      return new Response("Missing slug", { status: 400, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: card, error } = await supabase
      .from("cards")
      .select("*")
      .eq("share_slug", slug)
      .eq("is_public", true)
      .maybeSingle();

    if (error || !card) {
      return new Response("Card not found", { status: 404, headers: corsHeaders });
    }

    const siteUrl = Deno.env.get("SITE_URL") || url.origin.replace("supabase.co/functions/v1/og-card", "lovable.app");
    const cardUrl = `${siteUrl}/card/${slug}`;
    const title = `${card.primary_archetype || "Founder"} — FounderGo`;
    const description = card.what_building
      ? `${card.secondary_trait || ""} | ${card.what_building}`.trim()
      : `${card.secondary_trait || "Builder"} • ${(card.abilities as string[] || []).slice(0, 3).join(", ")}`;
    const imageUrl = card.card_image_url || "";

    const ua = req.headers.get("user-agent") || "";
    const isCrawler = CRAWLERS.test(ua);

    // For real browsers, redirect to the SPA
    if (!isCrawler) {
      return new Response(null, {
        status: 302,
        headers: { ...corsHeaders, Location: cardUrl },
      });
    }

    // For crawlers, serve HTML with OG tags
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />

  <!-- Open Graph -->
  <meta property="og:type" content="profile" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(cardUrl)}" />
  ${imageUrl ? `<meta property="og:image" content="${escapeHtml(imageUrl)}" />` : ""}
  <meta property="og:site_name" content="FounderGo" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="${imageUrl ? "summary_large_image" : "summary"}" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  ${imageUrl ? `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />` : ""}

  <link rel="canonical" href="${escapeHtml(cardUrl)}" />
</head>
<body>
  <p>Redirecting to <a href="${escapeHtml(cardUrl)}">${escapeHtml(title)}</a></p>
  <script>window.location.href="${cardUrl}";</script>
</body>
</html>`;

    return new Response(html, {
      headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" },
    });
  } catch (e) {
    console.error("og-card error:", e);
    return new Response("Internal error", { status: 500, headers: corsHeaders });
  }
});

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
