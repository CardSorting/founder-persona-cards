import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEvent, useEventAttendees, useJoinEvent } from "@/hooks/useEvents";
import { useCards } from "@/hooks/useCards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, MapPin, Loader2, Users, Award, UserPlus } from "lucide-react";
import AppNav from "@/components/layout/AppNav";
import FounderCard from "@/components/cards/FounderCard";
import { useState } from "react";

const BADGE_ROLES = ["attendee", "speaker", "panelist", "hackathon-finalist", "organizer", "mentor"];

export default function EventDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { data: event, isLoading } = useEvent(slug);
  const { data: attendees } = useEventAttendees(event?.id);
  const { cards } = useCards();
  const joinEvent = useJoinEvent();

  const [selectedCard, setSelectedCard] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState("attendee");

  const alreadyJoined = attendees?.some(a => a.user_id === user?.id);

  const handleJoin = () => {
    if (!event) return;
    joinEvent.mutate({
      eventId: event.id,
      cardId: selectedCard || undefined,
      eventName: event.name,
      role: selectedRole,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <div className="text-center py-32"><p className="text-muted-foreground font-display">Event not found.</p></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="container py-10 max-w-5xl">
        {/* Event header */}
        <div className="mb-10">
          <Badge variant="outline" className="mb-3 font-display text-xs tracking-widest capitalize">{event.frame_theme} Edition</Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">{event.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
            {event.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{event.location}</span>}
            {event.start_date && (
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4" />
                {new Date(event.start_date).toLocaleDateString()}
                {event.end_date && ` — ${new Date(event.end_date).toLocaleDateString()}`}
              </span>
            )}
            <span className="flex items-center gap-1"><Users className="h-4 w-4" />{attendees?.length || 0} attendees</span>
          </div>
          {event.description && <p className="text-muted-foreground max-w-2xl">{event.description}</p>}
        </div>

        {/* Join section */}
        {user && !alreadyJoined && (
          <div className="border border-primary/20 rounded-2xl p-6 bg-card/50 mb-10 space-y-4">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" /> Join This Event
            </h2>
            <p className="text-sm text-muted-foreground">Select your card and role to earn a badge.</p>
            <div className="flex flex-wrap gap-4 items-end">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Your Card</span>
                <Select value={selectedCard} onValueChange={setSelectedCard}>
                  <SelectTrigger className="w-48"><SelectValue placeholder="Select a card" /></SelectTrigger>
                  <SelectContent>
                    {cards?.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.primary_archetype || "Card"}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Role</span>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {BADGE_ROLES.map(r => (
                      <SelectItem key={r} value={r} className="capitalize">{r.replace("-", " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="font-display shadow-gold" onClick={handleJoin} disabled={joinEvent.isPending}>
                {joinEvent.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Award className="mr-2 h-4 w-4" />}
                Join & Earn Badge
              </Button>
            </div>
          </div>
        )}

        {alreadyJoined && (
          <div className="border border-primary/20 rounded-2xl p-4 bg-primary/5 mb-10 flex items-center gap-3">
            <Award className="h-5 w-5 text-primary" />
            <p className="text-sm font-display text-primary">You've joined this event! Badge earned.</p>
          </div>
        )}

        {!user && (
          <div className="border border-border/30 rounded-2xl p-6 bg-card/30 mb-10 text-center">
            <p className="text-muted-foreground mb-2">Sign in to join this event and earn a badge.</p>
            <Button asChild className="font-display"><a href="/auth">Sign In</a></Button>
          </div>
        )}

        {/* Attendee directory */}
        <div>
          <h2 className="font-display text-xl font-bold mb-6 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" /> Attendees
          </h2>
          {(!attendees || attendees.length === 0) && (
            <p className="text-muted-foreground text-sm">No attendees yet. Be the first to join!</p>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {attendees?.map((att: any) => {
              const card = att.cards;
              if (!card) return null;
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
                frameTheme: event.frame_theme || card.frame_theme || "default",
                colorAccent: event.accent_color || card.color_accent || "#D4AF37",
                titleTone: card.title_tone || "Serious",
                eventBadge: event.name,
              };
              return (
                <div key={att.id}>
                  {card.card_image_url ? (
                    <div className="card-foil-border">
                      <div className="card-foil rounded-2xl overflow-hidden">
                        <img src={card.card_image_url} alt="Card" className="w-full" />
                      </div>
                    </div>
                  ) : (
                    <FounderCard data={cardData} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
