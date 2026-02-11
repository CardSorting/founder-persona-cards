import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGenerateCardImage } from "@/hooks/useGenerateCardImage";
import { useCards } from "@/hooks/useCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, Download, Save } from "lucide-react";
import AppNav from "@/components/layout/AppNav";
import FounderCard from "@/components/cards/FounderCard";
import {
  PRIMARY_ARCHETYPES, SECONDARY_TRAITS, ABILITIES,
  MOMENTUM_OPTIONS, FOCUS_OPTIONS, MODE_OPTIONS,
  STAGE_OPTIONS, LOOKING_FOR_OPTIONS, FRAME_THEMES, TITLE_TONES,
} from "@/lib/card-data";

const ACCENT_COLORS = [
  "#D4AF37", "#C0C0C0", "#E8443A", "#3B82F6", "#8B5CF6",
  "#10B981", "#F59E0B", "#EC4899",
];

export default function Dashboard() {
  const { user } = useAuth();
  const { generateCardImage, isGenerating, generatedImage } = useGenerateCardImage();
  const { saveCard } = useCards();

  const [name, setName] = useState(user?.user_metadata?.full_name || "");
  const [archetype, setArchetype] = useState("Systems Architect");
  const [trait, setTrait] = useState("Public Builder");
  const [selectedAbilities, setSelectedAbilities] = useState<string[]>(["Capital Catalyst", "Model Summoner", "Horizontal Scale"]);
  const [momentum, setMomentum] = useState("Building");
  const [focus, setFocus] = useState("Product");
  const [mode, setMode] = useState("Public");

  // Card back
  const [whatBuilding, setWhatBuilding] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [currentStage, setCurrentStage] = useState("MVP");
  const [lookingFor, setLookingFor] = useState<string[]>([]);

  // Cosmetics
  const [frameTheme, setFrameTheme] = useState("default");
  const [colorAccent, setColorAccent] = useState("#D4AF37");
  const [titleTone, setTitleTone] = useState("Serious");

  const [isSaving, setIsSaving] = useState(false);

  const toggleAbility = (ability: string) => {
    setSelectedAbilities(prev =>
      prev.includes(ability) ? prev.filter(a => a !== ability) : prev.length < 4 ? [...prev, ability] : prev
    );
  };

  const toggleLookingFor = (item: string) => {
    setLookingFor(prev =>
      prev.includes(item) ? prev.filter(l => l !== item) : [...prev, item]
    );
  };

  const cardData = {
    name: name || "Anonymous Builder",
    primaryArchetype: archetype,
    secondaryTrait: trait,
    abilities: selectedAbilities,
    momentum, focus, mode,
    whatBuilding, problemStatement, currentStage,
    lookingFor, frameTheme, colorAccent, titleTone,
  };

  const handleGenerate = () => {
    generateCardImage({
      name: cardData.name,
      primaryArchetype: archetype,
      secondaryTrait: trait,
      abilities: selectedAbilities,
      momentum, focus, mode,
      colorAccent,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveCard.mutateAsync({
        primary_archetype: archetype,
        secondary_trait: trait,
        abilities: selectedAbilities as any,
        momentum, focus, mode,
        card_image_url: generatedImage,
        what_building: whatBuilding || null,
        problem_statement: problemStatement || null,
        current_stage: currentStage || null,
        looking_for: lookingFor.length > 0 ? lookingFor : null,
        frame_theme: frameTheme,
        color_accent: colorAccent,
        title_tone: titleTone,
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
      <AppNav showDashboard={false} />

      <main className="container py-10 max-w-7xl">
        <h1 className="font-display text-3xl font-bold mb-2">
          Card <span className="text-gradient-gold">Generator</span>
        </h1>
        <p className="text-muted-foreground mb-8">Configure your identity card and generate a premium TCG-style image.</p>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: Configuration (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Identity */}
            <Card className="border-border/50 bg-card/80">
              <CardHeader><CardTitle className="font-display text-lg">Identity</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Primary Archetype</Label>
                    <Select value={archetype} onValueChange={setArchetype}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PRIMARY_ARCHETYPES.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Secondary Trait</Label>
                    <Select value={trait} onValueChange={setTrait}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {SECONDARY_TRAITS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Abilities */}
            <Card className="border-border/50 bg-card/80">
              <CardHeader><CardTitle className="font-display text-lg">Abilities</CardTitle></CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">Select up to 4 abilities</p>
                <div className="flex flex-wrap gap-2">
                  {ABILITIES.map(a => (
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

            {/* Flavor Stats */}
            <Card className="border-border/50 bg-card/80">
              <CardHeader><CardTitle className="font-display text-lg">Flavor Stats</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Momentum</Label>
                    <Select value={momentum} onValueChange={setMomentum}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{MOMENTUM_OPTIONS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Focus</Label>
                    <Select value={focus} onValueChange={setFocus}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{FOCUS_OPTIONS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mode</Label>
                    <Select value={mode} onValueChange={setMode}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{MODE_OPTIONS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card Back */}
            <Card className="border-border/50 bg-card/80">
              <CardHeader><CardTitle className="font-display text-lg">Card Back</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>What I'm Building</Label>
                  <Textarea value={whatBuilding} onChange={e => setWhatBuilding(e.target.value)} placeholder="Describe what you're building..." rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>Problem Statement</Label>
                  <Textarea value={problemStatement} onChange={e => setProblemStatement(e.target.value)} placeholder="What problem are you solving?" rows={2} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Current Stage</Label>
                    <Select value={currentStage} onValueChange={setCurrentStage}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{STAGE_OPTIONS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Looking For</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {LOOKING_FOR_OPTIONS.map(l => (
                        <Badge
                          key={l}
                          variant={lookingFor.includes(l) ? "default" : "outline"}
                          className="cursor-pointer text-xs hover:scale-105 transition-all"
                          onClick={() => toggleLookingFor(l)}
                        >
                          {l}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cosmetics */}
            <Card className="border-border/50 bg-card/80">
              <CardHeader><CardTitle className="font-display text-lg">Cosmetics</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Frame Theme</Label>
                  <div className="flex gap-2">
                    {FRAME_THEMES.map(f => (
                      <button
                        key={f}
                        onClick={() => setFrameTheme(f)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-display capitalize transition-all border ${
                          frameTheme === f
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:border-primary/30"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Color Accent</Label>
                  <div className="flex gap-2">
                    {ACCENT_COLORS.map(c => (
                      <button
                        key={c}
                        onClick={() => setColorAccent(c)}
                        className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                          colorAccent === c ? "border-foreground scale-110" : "border-transparent"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Title Tone</Label>
                  <div className="flex gap-2">
                    {TITLE_TONES.map(t => (
                      <button
                        key={t}
                        onClick={() => setTitleTone(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-display transition-all border ${
                          titleTone === t
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:border-primary/30"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button size="lg" className="w-full font-display shadow-gold" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating Card...</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" />Generate Card Image</>
              )}
            </Button>
          </div>

          {/* Right: Live Preview (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="sticky top-24">
              <h2 className="font-display text-lg font-semibold mb-4">Live Preview</h2>
              <p className="text-xs text-muted-foreground mb-4">Click the card to flip it. Hover for holographic effect.</p>

              <div className="max-w-xs mx-auto">
                <FounderCard data={cardData} />
              </div>

              {isGenerating && (
                <div className="mt-6 rounded-2xl border border-border/50 bg-card/50 p-12 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground font-display">AI is crafting your card...</p>
                </div>
              )}

              {generatedImage && (
                <div className="mt-6 space-y-3">
                  <h3 className="font-display text-sm font-semibold">AI Generated</h3>
                  <div className="card-foil-border">
                    <div className="card-foil rounded-2xl overflow-hidden">
                      <img src={generatedImage} alt="Generated founder card" className="w-full" />
                    </div>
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
        </div>
      </main>
    </div>
  );
}
