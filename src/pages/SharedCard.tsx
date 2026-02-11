import { useParams, Link } from "react-router-dom";
import { usePublicCard } from "@/hooks/useCards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, Loader2, ArrowLeft } from "lucide-react";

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
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground font-display">Card not found or is private.</p>
        <Button asChild variant="outline">
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Back to Home</Link>
        </Button>
      </div>
    );
  }

  const abilities = Array.isArray(card.abilities) ? card.abilities as string[] : [];

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/30 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold text-gradient-gold">FounderGo</span>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">Home</Link>
          </Button>
        </div>
      </nav>

      <main className="container py-16 max-w-lg mx-auto">
        {card.card_image_url ? (
          <div className="rounded-2xl border border-primary/20 overflow-hidden shadow-gold-lg mb-6">
            <img src={card.card_image_url} alt="Founder card" className="w-full" />
          </div>
        ) : (
          <div className="relative rounded-2xl border border-primary/20 bg-card p-8 shadow-gold-lg bg-holographic mb-6">
            <div className="mb-4">
              <h2 className="font-display text-2xl font-bold text-primary">{card.primary_archetype}</h2>
              <p className="text-sm text-muted-foreground">{card.secondary_trait}</p>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {abilities.map((a, i) => (
                <Badge key={i} variant="secondary" className="text-xs border border-primary/20 bg-primary/5 text-foreground">
                  {String(a)}
                </Badge>
              ))}
            </div>
            <div className="flex gap-3 text-xs text-muted-foreground">
              {card.momentum && <span className="border border-border rounded-full px-2.5 py-1">⚡ {card.momentum}</span>}
              {card.focus && <span className="border border-border rounded-full px-2.5 py-1">🎯 {card.focus}</span>}
              {card.mode && <span className="border border-border rounded-full px-2.5 py-1">👁 {card.mode}</span>}
            </div>
            <div className="absolute inset-0 rounded-2xl animate-shimmer pointer-events-none" />
          </div>
        )}

        {card.what_building && (
          <div className="border border-border/30 rounded-xl p-5 bg-card/50 mb-4">
            <h3 className="font-display text-sm font-semibold text-primary mb-2">What I'm Building</h3>
            <p className="text-sm text-foreground">{card.what_building}</p>
          </div>
        )}

        {card.current_stage && (
          <Badge variant="outline" className="font-display text-xs">Stage: {card.current_stage}</Badge>
        )}
      </main>
    </div>
  );
}
