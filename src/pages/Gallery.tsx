import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import AppNav from "@/components/layout/AppNav";
import FounderCard from "@/components/cards/FounderCard";
import { Link } from "react-router-dom";
import type { Tables } from "@/integrations/supabase/types";

type CardRow = Tables<"cards">;

function cardRowToData(card: CardRow) {
  const abilities = Array.isArray(card.abilities) ? (card.abilities as string[]) : [];
  return {
    name: card.primary_archetype || "Founder",
    primaryArchetype: card.primary_archetype || "",
    secondaryTrait: card.secondary_trait || "",
    abilities,
    momentum: card.momentum || "Building",
    focus: card.focus || "Product",
    mode: card.mode || "Public",
    whatBuilding: card.what_building || undefined,
    problemStatement: card.problem_statement || undefined,
    currentStage: card.current_stage || undefined,
    lookingFor: card.looking_for || undefined,
    frameTheme: card.frame_theme || "default",
    colorAccent: card.color_accent || "#D4AF37",
    titleTone: card.title_tone || "Serious",
  };
}

export default function Gallery() {
  const { data: cards, isLoading } = useQuery({
    queryKey: ["gallery-cards"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("is_public", true)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as CardRow[];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <AppNav />

      <main className="container py-10 max-w-6xl">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary font-display text-xs tracking-widest">
            DISCOVER
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">
            Founder <span className="text-gradient-gold">Gallery</span>
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Browse public founder identity cards. Click any card to flip and learn what they're building.
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {!isLoading && (!cards || cards.length === 0) && (
          <div className="text-center py-20 border border-border/30 rounded-2xl bg-card/30">
            <p className="text-muted-foreground">No public cards yet. Be the first!</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cards?.map(card => (
            <div key={card.id}>
              {card.card_image_url ? (
                <Link to={card.share_slug ? `/card/${card.share_slug}` : "#"} className="block">
                  <div className="card-foil-border hover:animate-pulse-glow transition-all">
                    <div className="card-foil rounded-2xl overflow-hidden">
                      <img src={card.card_image_url} alt="Founder card" className="w-full" />
                    </div>
                  </div>
                </Link>
              ) : (
                <FounderCard data={cardRowToData(card)} />
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
