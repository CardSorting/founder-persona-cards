import { useAuth } from "@/contexts/AuthContext";
import { useCards } from "@/hooks/useCards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Plus, Trash2, Globe, Lock, Copy, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AppNav from "@/components/layout/AppNav";
import FounderCard from "@/components/cards/FounderCard";
import { getOgShareUrl } from "@/lib/share-utils";

export default function MyCards() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { cards, isLoading, deleteCard, togglePublic } = useCards();

  const copyShareLink = (slug: string) => {
    const url = getOgShareUrl(slug);
    navigator.clipboard.writeText(url);
    toast({ title: "Link copied!", description: "Share this link on Twitter/LinkedIn for a rich preview." });
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />

      <main className="container py-10 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">
              My <span className="text-gradient-gold">Cards</span>
            </h1>
            <p className="text-muted-foreground mt-1">Manage and share your founder cards.</p>
          </div>
          <Button asChild className="font-display shadow-gold">
            <Link to="/dashboard"><Plus className="mr-2 h-4 w-4" />New Card</Link>
          </Button>
        </div>

        {isLoading && (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {!isLoading && (!cards || cards.length === 0) && (
          <div className="text-center py-20 border border-border/30 rounded-2xl bg-card/30">
            <p className="text-muted-foreground mb-4">No cards yet. Generate your first one!</p>
            <Button asChild className="font-display shadow-gold">
              <Link to="/dashboard">Generate Card</Link>
            </Button>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cards?.map(card => {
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
              shareUrl: card.is_public && card.share_slug ? `${window.location.origin}/card/${card.share_slug}` : undefined,
            };

            return (
              <div key={card.id} className="space-y-3">
                {card.card_image_url ? (
                  <div className="card-foil-border">
                    <div className="card-foil rounded-2xl overflow-hidden">
                      <img src={card.card_image_url} alt="Card" className="w-full" />
                    </div>
                  </div>
                ) : (
                  <FounderCard data={cardData} flippable />
                )}

                {/* Actions */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-sm font-semibold">{card.primary_archetype}</p>
                    <Badge variant={card.is_public ? "default" : "outline"} className="text-[10px]">
                      {card.is_public ? "Public" : "Private"}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline" size="sm" className="flex-1 text-xs"
                      onClick={() => togglePublic.mutate({ id: card.id, is_public: !card.is_public })}
                    >
                      {card.is_public ? <Lock className="mr-1 h-3 w-3" /> : <Globe className="mr-1 h-3 w-3" />}
                      {card.is_public ? "Private" : "Public"}
                    </Button>
                    {card.is_public && card.share_slug && (
                      <Button variant="outline" size="sm" className="text-xs" onClick={() => copyShareLink(card.share_slug!)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    )}
                    <Button
                      variant="ghost" size="sm"
                      className="text-xs text-destructive hover:text-destructive"
                      onClick={() => deleteCard.mutate(card.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
