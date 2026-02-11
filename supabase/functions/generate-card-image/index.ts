import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { cardData, profilePhotoUrl } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const {
      name = "Unknown Founder",
      primaryArchetype = "Operator Generalist",
      secondaryTrait = "Builder",
      abilities = [],
      momentum = "Building",
      focus = "Product",
      mode = "Public",
      colorAccent = "#D4AF37",
    } = cardData || {};

    const abilitiesText = (abilities as string[]).slice(0, 4).join(", ") || "Capital Catalyst, Community Multiplier";

    const prompt = `Create a premium dark Trading Card Game (TCG) style founder identity card with these specifications:

CARD DESIGN:
- Dark black/charcoal background with metallic gold (#D4AF37) border and accents
- Holographic shimmer effect on the border
- Premium, luxurious feel like a high-end collectible card
- Portrait orientation, standard TCG card proportions (2.5:3.5 ratio)
- Accent color: ${colorAccent}

CARD CONTENT:
- Name at top in bold metallic gold text: "${name}"
- Primary archetype below name in elegant serif font: "${primaryArchetype}"
- Secondary trait as a smaller subtitle: "${secondaryTrait}"
- Ability badges displayed as elegant metallic pills: ${abilitiesText}
- Bottom section with three stat tags:
  ⚡ ${momentum} | 🎯 ${focus} | 👁 ${mode}
- "FounderGo" branding very small at the bottom

STYLE:
- No real photograph, use a stylized geometric/abstract avatar silhouette in the card's portrait area
- Dark premium aesthetic with gold metallic accents
- Subtle holographic rainbow refraction on edges
- Clean typography, sharp and modern
- The card should look like it belongs in a premium TCG deck
- High detail, professional quality`;

    const content: any[] = [{ type: "text", text: prompt }];

    // If a profile photo URL is provided, include it for the AI to stylize
    if (profilePhotoUrl) {
      content.push({
        type: "image_url",
        image_url: { url: profilePhotoUrl },
      });
      content[0].text += "\n\nUse the provided photo as reference for the avatar/portrait area of the card. Stylize it to match the TCG aesthetic.";
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-pro-image-preview",
        messages: [{ role: "user", content }],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Failed to generate card image" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message;
    const imageUrl = message?.images?.[0]?.image_url?.url;
    const textResponse = message?.content || "";

    if (!imageUrl) {
      return new Response(JSON.stringify({ error: "No image was generated. Please try again.", text: textResponse }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ imageUrl, text: textResponse }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-card-image error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
