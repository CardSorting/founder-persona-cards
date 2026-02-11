import { useAuth } from "@/contexts/AuthContext";
import { useCards } from "@/hooks/useCards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import { Zap, LogOut, Plus, Trash2, Globe, Lock, ExternalLink, Loader2, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MyCards() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { cards, isLoading, deleteCard, togglePublic } = useCards();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const copyShareLink = (slug: string) => {
    const url = `${window.location.origin}/card/${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link copied!", description: url });
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold text-gradient-gold">FounderGo</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="container py-10 max-w-5xl">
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

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards?.map((card) => {
            const abilities = Array.isArray(card.abilities) ? card.abilities as string[] : [];
            return (
              <div key={card.id} className="group relative rounded-2xl border border-border/50 bg-card/80 overflow-hidden hover:border-primary/30 hover:shadow-gold transition-all duration-300">
                {/* Card image or fallback */}
                {card.card_image_url ? (
                  <img src={card.card_image_url} alt="Card" className="w-full aspect-[5/7] object-cover" />
                ) : (
                  <div className="p-5 bg-holographic">
                    <p className="font-display text-sm font-bold text-primary">{card.primary_archetype}</p>
                    <p className="text-xs text-muted-foreground">{card.secondary_trait}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {abilities.map((a, i) => (
                        <Badge key={i} variant="secondary" className="text-[10px]">{String(a)}</Badge>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-3 text-[10px] text-muted-foreground">
                      {card.momentum && <span>⚡{card.momentum}</span>}
                      {card.focus && <span>🎯{card.focus}</span>}
                      {card.mode && <span>👁{card.mode}</span>}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="p-4 border-t border-border/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display text-sm font-semibold">{card.primary_archetype}</p>
                      <p className="text-xs text-muted-foreground">{card.secondary_trait}</p>
                    </div>
                    <Badge variant={card.is_public ? "default" : "outline"} className="text-[10px]">
                      {card.is_public ? "Public" : "Private"}
                    </Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => togglePublic.mutate({ id: card.id, is_public: !card.is_public })}
                    >
                      {card.is_public ? <Lock className="mr-1 h-3 w-3" /> : <Globe className="mr-1 h-3 w-3" />}
                      {card.is_public ? "Make Private" : "Make Public"}
                    </Button>

                    {card.is_public && card.share_slug && (
                      <Button variant="outline" size="sm" className="text-xs" onClick={() => copyShareLink(card.share_slug!)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-destructive hover:text-destructive"
                      onClick={() => deleteCard.mutate(card.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>

                  {card.is_public && card.share_slug && (
                    <Button variant="ghost" size="sm" className="w-full text-xs" asChild>
                      <Link to={`/card/${card.share_slug}`}>
                        <ExternalLink className="mr-1 h-3 w-3" />View Public Card
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
