import { useParams } from "react-router-dom";
import { usePublicCard } from "@/hooks/useCards";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import AppNav from "@/components/layout/AppNav";
import FounderCard from "@/components/cards/FounderCard";

export default function SharedCard() {
  const { slug } = useParams<{ slug: string }>();
  const { data: card, isLoading } = usePublicCard(slug);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <p className="text-muted-foreground font-display">Card not found or is private.</p>
          <Button asChild variant="outline"><Link to="/">Back to Home</Link></Button>
        </div>
      </div>
    );
  }

  const abilities = Array.isArray(card.abilities) ? (card.abilities as string[]) : [];
  const cardData = {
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

  return (
    <div className="min-h-screen bg-background">
      <AppNav />

      <main className="container py-16 max-w-md mx-auto">
        {card.card_image_url ? (
          <div className="card-foil-border mb-6">
            <div className="card-foil rounded-2xl overflow-hidden">
              <img src={card.card_image_url} alt="Founder card" className="w-full" />
            </div>
          </div>
        ) : (
          <FounderCard data={cardData} />
        )}
      </main>
    </div>
  );
}
