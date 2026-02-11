import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGenerateCardImage } from "@/hooks/useGenerateCardImage";
import { useCards } from "@/hooks/useCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate, Link } from "react-router-dom";
import { Zap, LogOut, Sparkles, Loader2, Download, Save, LayoutGrid } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PRIMARY_ARCHETYPES = [
  "Systems Architect", "Applied AI Builder", "Growth Mechanic",
  "Protocol Engineer", "Bio Innovator", "Operator Generalist",
  "Venture Alchemist", "Product Minimalist", "Infrastructure Strategist",
];

const SECONDARY_TRAITS = [
  "Bootstrapped", "Stealth Mode", "Public Builder",
  "Open Source Heavy", "Ex-FAANG", "First-Time Founder", "Serial Builder",
];

const ABILITIES = [
  "Capital Catalyst", "Community Multiplier", "Model Summoner",
  "Horizontal Scale", "Acquisition Engine", "Zero-to-One",
  "Protocol Whisperer", "Market Maker", "Stack Optimizer",
];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { generateCardImage, isGenerating, generatedImage } = useGenerateCardImage();
  const { saveCard } = useCards();

  const [name, setName] = useState(user?.user_metadata?.full_name || "");
  const [archetype, setArchetype] = useState("Systems Architect");
  const [trait, setTrait] = useState("Public Builder");
  const [selectedAbilities, setSelectedAbilities] = useState<string[]>(["Capital Catalyst", "Model Summoner", "Horizontal Scale"]);
  const [momentum, setMomentum] = useState("Building");
  const [focus, setFocus] = useState("Product");
  const [mode, setMode] = useState("Public");
  const [isSaving, setIsSaving] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const toggleAbility = (ability: string) => {
    setSelectedAbilities((prev) =>
      prev.includes(ability)
        ? prev.filter((a) => a !== ability)
        : prev.length < 4
        ? [...prev, ability]
        : prev
    );
  };

  const handleGenerate = () => {
    generateCardImage({
      name: name || "Anonymous Builder",
      primaryArchetype: archetype,
      secondaryTrait: trait,
      abilities: selectedAbilities,
      momentum,
      focus,
      mode,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveCard.mutateAsync({
        primary_archetype: archetype,
        secondary_trait: trait,
        abilities: selectedAbilities as any,
        momentum,
        focus,
        mode,
        card_image_url: generatedImage,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `foundergo-card-${name.replace(/\s+/g, "-").toLowerCase()}.png`;
    link.click();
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
            <Button variant="ghost" size="sm" asChild>
              <Link to="/my-cards"><LayoutGrid className="mr-2 h-4 w-4" />My Cards</Link>
            </Button>
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="container py-10 max-w-6xl">
        <h1 className="font-display text-3xl font-bold mb-2">
          Card <span className="text-gradient-gold">Generator</span>
        </h1>
        <p className="text-muted-foreground mb-8">Configure your identity card and generate a premium TCG-style image.</p>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left: Configuration */}
          <div className="space-y-6">
            <Card className="border-border/50 bg-card/80">
              <CardHeader>
                <CardTitle className="font-display text-lg">Identity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="space-y-2">
                  <Label>Primary Archetype</Label>
                  <Select value={archetype} onValueChange={setArchetype}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PRIMARY_ARCHETYPES.map((a) => (
                        <SelectItem key={a} value={a}>{a}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Secondary Trait</Label>
                  <Select value={trait} onValueChange={setTrait}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SECONDARY_TRAITS.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/80">
              <CardHeader>
                <CardTitle className="font-display text-lg">Abilities</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">Select up to 4 abilities</p>
                <div className="flex flex-wrap gap-2">
                  {ABILITIES.map((a) => (
                    <Badge
                      key={a}
                      variant={selectedAbilities.includes(a) ? "default" : "outline"}
                      className="cursor-pointer transition-all hover:scale-105"
                      onClick={() => toggleAbility(a)}
                    >
                      {a}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/80">
              <CardHeader>
                <CardTitle className="font-display text-lg">Flavor Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Momentum</Label>
                  <Select value={momentum} onValueChange={setMomentum}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Early", "Building", "Scaling", "Established"].map((v) => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Focus</Label>
                  <Select value={focus} onValueChange={setFocus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Product", "Research", "Infra", "Market", "Community"].map((v) => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Mode</Label>
                  <Select value={mode} onValueChange={setMode}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Public", "Stealth", "Enterprise", "Experimental"].map((v) => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Button
              size="lg"
              className="w-full font-display shadow-gold"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating Card...</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" />Generate Card Image</>
              )}
            </Button>
          </div>

          {/* Right: Preview */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold">Preview</h2>

            {/* Live CSS preview card */}
            <div className="relative rounded-2xl border border-primary/20 bg-card p-6 shadow-gold-lg bg-holographic">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-16 h-16 rounded-xl bg-secondary flex items-center justify-center text-2xl font-display font-bold text-primary">
                  {(name || "AB").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{name || "Your Name"}</h3>
                  <p className="text-sm text-primary font-display">{archetype}</p>
                  <p className="text-xs text-muted-foreground">{trait}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedAbilities.map((a) => (
                  <Badge key={a} variant="secondary" className="text-xs border border-primary/20 bg-primary/5 text-foreground">
                    {a}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span className="border border-border rounded-full px-2.5 py-1">⚡ {momentum}</span>
                <span className="border border-border rounded-full px-2.5 py-1">🎯 {focus}</span>
                <span className="border border-border rounded-full px-2.5 py-1">👁 {mode}</span>
              </div>
              <div className="absolute inset-0 rounded-2xl animate-shimmer pointer-events-none" />
            </div>

            {isGenerating && (
              <div className="rounded-2xl border border-border/50 bg-card/50 p-16 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground font-display">AI is crafting your card...</p>
              </div>
            )}

            {generatedImage && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-primary/20 overflow-hidden shadow-gold-lg">
                  <img src={generatedImage} alt="Generated founder card" className="w-full" />
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1 font-display" onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />Download
                  </Button>
                  <Button className="flex-1 font-display shadow-gold" onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Card
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
