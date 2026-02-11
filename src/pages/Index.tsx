import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Layers, Shield, Sparkles, ArrowRight } from "lucide-react";
import FounderCard from "@/components/cards/FounderCard";

const ARCHETYPES = [
  "Systems Architect", "Applied AI Builder", "Growth Mechanic",
  "Venture Alchemist", "Product Minimalist", "Protocol Engineer",
  "Bio Innovator", "Operator Generalist", "Infrastructure Strategist",
];

const DEMO_CARD = {
  name: "Arin Vox",
  primaryArchetype: "Systems Architect",
  secondaryTrait: "Stealth Mode",
  abilities: ["Capital Catalyst", "Horizontal Scale", "Model Summoner"],
  momentum: "Scaling",
  focus: "Infra",
  mode: "Stealth",
  whatBuilding: "A distributed compute mesh that lets AI startups run inference at 1/10th the cost of hyperscalers.",
  problemStatement: "GPU costs are gatekeeping AI innovation. Small teams can't compete.",
  currentStage: "Beta",
  lookingFor: ["Investors", "Users", "Hiring"],
  frameTheme: "default",
  colorAccent: "#D4AF37",
  titleTone: "Serious",
};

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
            <Button variant="ghost" size="sm" asChild>
              <Link to="/gallery">Gallery</Link>
            </Button>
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
      <section className="relative pt-32 pb-20 px-4">
        {/* Ambient particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full animate-particle"
              style={{
                width: `${4 + i * 2}px`,
                height: `${4 + i * 2}px`,
                background: `hsl(${43 + i * 40} 72% 53% / ${0.15 + i * 0.05})`,
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 25}%`,
                animationDelay: `${i * 1.2}s`,
                animationDuration: `${6 + i * 2}s`,
              }}
            />
          ))}
        </div>

        <div className="container max-w-5xl relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div>
              <Badge variant="outline" className="mb-6 border-primary/30 text-primary font-display text-xs tracking-widest">
                IDENTITY ENGINE
              </Badge>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-6">
                Your Founder
                <br />
                <span className="text-gradient-foil">Identity Card</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
                Connect your LinkedIn. Get an intelligently generated archetype card with holographic foil effects. Use it to network at conferences.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild className="font-display text-sm px-8 shadow-gold">
                  <Link to="/auth">
                    Generate Your Card <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="font-display text-sm px-8">
                  <Link to="/gallery">Browse Gallery</Link>
                </Button>
              </div>
            </div>

            {/* Right: Interactive card preview */}
            <div className="flex justify-center">
              <div className="w-72 animate-float">
                <FounderCard data={DEMO_CARD} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Archetypes ticker */}
      <section className="border-y border-border/30 py-8 overflow-hidden">
        <div className="flex gap-8 animate-scroll whitespace-nowrap">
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
                title: "Holographic Foil",
                desc: "Premium prismatic effects that shift color as you move. Your card feels like a high-end collectible.",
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
            Ready to <span className="text-gradient-foil">Mint Yours</span>?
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
