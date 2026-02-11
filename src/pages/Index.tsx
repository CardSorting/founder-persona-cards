import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Layers, Shield, Sparkles, ArrowRight } from "lucide-react";

const ARCHETYPES = [
  "Systems Architect",
  "Applied AI Builder",
  "Growth Mechanic",
  "Venture Alchemist",
  "Product Minimalist",
  "Protocol Engineer",
];

export default function Index() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/30 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold text-gradient-gold">FounderGo</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
            <Button asChild className="font-display text-xs">
              <Link to="/auth">Get Your Card</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4">
        {/* Ambient glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />

        <div className="container max-w-4xl text-center relative z-10">
          <Badge variant="outline" className="mb-6 border-primary/30 text-primary font-display text-xs tracking-widest">
            IDENTITY ENGINE
          </Badge>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black leading-tight mb-6">
            Your Founder
            <br />
            <span className="text-gradient-gold">Identity Card</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Connect your LinkedIn. Get an intelligently generated archetype card.
            Customize it. Use it to network at conferences.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="font-display text-sm px-8 shadow-gold">
              <Link to="/auth">
                Generate Your Card <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="font-display text-sm px-8">
              <Link to="/gallery">Browse Cards</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Floating card preview */}
      <section className="relative pb-24 px-4">
        <div className="container max-w-sm mx-auto">
          <div className="animate-float">
            <div className="relative rounded-2xl border border-primary/20 bg-card p-6 shadow-gold-lg bg-holographic">
              {/* Card mock */}
              <div className="flex items-start gap-4 mb-5">
                <div className="w-16 h-16 rounded-xl bg-secondary flex items-center justify-center text-2xl font-display font-bold text-primary">
                  AV
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">Arin Vox</h3>
                  <p className="text-sm text-primary font-display">Systems Architect</p>
                  <p className="text-xs text-muted-foreground">Stealth Mode</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {["Capital Catalyst", "Horizontal Scale", "Model Summoner"].map((a) => (
                  <Badge key={a} variant="secondary" className="text-xs border border-primary/20 bg-primary/5 text-foreground">
                    {a}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span className="border border-border rounded-full px-2.5 py-1">⚡ Scaling</span>
                <span className="border border-border rounded-full px-2.5 py-1">🎯 Infra</span>
                <span className="border border-border rounded-full px-2.5 py-1">👁 Stealth</span>
              </div>
              {/* Shimmer overlay */}
              <div className="absolute inset-0 rounded-2xl animate-shimmer pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Archetypes ticker */}
      <section className="border-y border-border/30 py-8 overflow-hidden">
        <div className="flex gap-8 animate-[scroll_20s_linear_infinite] whitespace-nowrap">
          {[...ARCHETYPES, ...ARCHETYPES].map((a, i) => (
            <span key={i} className="font-display text-sm text-muted-foreground/50 uppercase tracking-widest">
              {a} <span className="text-primary/30 mx-4">◆</span>
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="container max-w-5xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-16">
            Not a Profile. <span className="text-gradient-gold">An Identity.</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Layers,
                title: "Archetype Engine",
                desc: "Your LinkedIn signals mapped to a unique founder archetype — not generic labels, real pattern matching.",
              },
              {
                icon: Sparkles,
                title: "Card Cosmetics",
                desc: "Premium frames, holographic effects, and accent customization. Your card, your aesthetic.",
              },
              {
                icon: Shield,
                title: "No Rankings",
                desc: "Expressive identity, not competitive hierarchy. No scores, no tiers, no comparisons.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="group rounded-2xl border border-border/50 bg-card/50 p-8 hover:border-primary/30 hover:shadow-gold transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-3">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="container max-w-2xl text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6">
            Ready to <span className="text-gradient-gold">Mint Yours</span>?
          </h2>
          <p className="text-muted-foreground mb-8">
            Connect your LinkedIn and generate your founder identity card in minutes.
          </p>
          <Button size="lg" asChild className="font-display text-sm px-10 shadow-gold">
            <Link to="/auth">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-4">
        <div className="container flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            <span className="font-display">FounderGo</span>
          </div>
          <span>Identity, not hierarchy.</span>
        </div>
      </footer>
    </div>
  );
}
