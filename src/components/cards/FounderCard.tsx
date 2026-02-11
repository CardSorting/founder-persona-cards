import { useState, useRef, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { QRCodeSVG } from "qrcode.react";
import type { CardData } from "@/lib/card-data";

interface FounderCardProps {
  data: CardData;
  flippable?: boolean;
  className?: string;
}

export default function FounderCard({ data, flippable = true, className = "" }: FounderCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const frameClass = `frame-${data.frameTheme || "default"}`;
  const initials = (data.name || "AB").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateX = (y - 0.5) * -12;
    const rotateY = (x - 0.5) * 12;
    const angle = Math.atan2(y - 0.5, x - 0.5) * (180 / Math.PI) + 180;
    cardRef.current.style.setProperty("--foil-angle", `${angle}deg`);
    cardRef.current.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "";
  }, []);

  const handleClick = () => {
    if (flippable) setIsFlipped(prev => !prev);
  };

  const accentColor = data.colorAccent || "#D4AF37";

  return (
    <div className={`card-foil-container ${className}`}>
      <div className="card-foil-border animate-pulse-glow">
        <div
          ref={cardRef}
          className={`card-foil ${frameClass} bg-card cursor-pointer`}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          style={{ aspectRatio: "5/7" }}
        >
          <div className={`card-flip-inner ${isFlipped ? "flipped" : ""}`}>
            {/* FRONT */}
            <div className="card-flip-front p-5 flex flex-col justify-between h-full bg-holographic">
              <div>
                {/* Event badge */}
                {data.eventBadge && (
                  <div className="mb-3 flex items-center gap-1.5">
                    <span className="text-[9px] font-display uppercase tracking-widest px-2 py-0.5 rounded-full border" style={{ borderColor: `${accentColor}50`, color: accentColor }}>
                      🎪 {data.eventBadge}
                    </span>
                  </div>
                )}

                <div className="flex items-start gap-3 mb-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-xl font-display font-bold shrink-0"
                    style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold truncate">{data.name || "Your Name"}</h3>
                    <p className="text-sm font-display truncate" style={{ color: accentColor }}>{data.primaryArchetype}</p>
                    <p className="text-xs text-muted-foreground">{data.secondaryTrait}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {data.abilities.map(a => (
                    <Badge
                      key={a}
                      variant="secondary"
                      className="text-[10px] border bg-card/80 text-foreground"
                      style={{ borderColor: `${accentColor}30` }}
                    >
                      {a}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex gap-2 text-[10px] text-muted-foreground mb-3">
                  <span className="border border-border rounded-full px-2 py-0.5">⚡ {data.momentum}</span>
                  <span className="border border-border rounded-full px-2 py-0.5">🎯 {data.focus}</span>
                  <span className="border border-border rounded-full px-2 py-0.5">👁 {data.mode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[8px] font-display text-muted-foreground/40 tracking-widest uppercase">FounderGo</span>
                  {flippable && (
                    <span className="text-[8px] text-muted-foreground/30">tap to flip →</span>
                  )}
                </div>
              </div>
            </div>

            {/* BACK */}
            <div className="card-flip-back p-5 flex flex-col justify-between h-full bg-card">
              <div className="space-y-3">
                {data.whatBuilding && (
                  <div>
                    <p className="text-[10px] font-display uppercase tracking-widest mb-1" style={{ color: accentColor }}>What I'm Building</p>
                    <p className="text-xs text-foreground leading-relaxed">{data.whatBuilding}</p>
                  </div>
                )}
                {data.problemStatement && (
                  <div>
                    <p className="text-[10px] font-display uppercase tracking-widest mb-1" style={{ color: accentColor }}>Problem</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{data.problemStatement}</p>
                  </div>
                )}
                {data.currentStage && (
                  <div>
                    <p className="text-[10px] font-display uppercase tracking-widest mb-1" style={{ color: accentColor }}>Stage</p>
                    <Badge variant="outline" className="text-[10px] font-display">{data.currentStage}</Badge>
                  </div>
                )}
                {data.lookingFor && data.lookingFor.length > 0 && (
                  <div>
                    <p className="text-[10px] font-display uppercase tracking-widest mb-1" style={{ color: accentColor }}>Looking For</p>
                    <div className="flex flex-wrap gap-1">
                      {data.lookingFor.map(l => (
                        <Badge key={l} variant="secondary" className="text-[9px]">{l}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {!data.whatBuilding && !data.problemStatement && !data.currentStage && (
                  <div className="text-center py-4">
                    <p className="text-xs text-muted-foreground">Fill in the "Card Back" section to see your story here.</p>
                  </div>
                )}
              </div>

              {/* QR Code + branding */}
              <div className="flex items-end justify-between mt-2">
                <div>
                  <span className="text-[8px] font-display text-muted-foreground/40 tracking-widest uppercase">FounderGo</span>
                  <br />
                  <span className="text-[8px] text-muted-foreground/30">← tap to flip</span>
                </div>
                {data.shareUrl && (
                  <div className="bg-foreground rounded-md p-1">
                    <QRCodeSVG value={data.shareUrl} size={48} bgColor="hsl(45,10%,90%)" fgColor="hsl(0,0%,4%)" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
