import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents, useCreateEvent, EVENT_TYPES } from "@/hooks/useEvents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Plus, Loader2, Users, Zap, Hammer, Handshake, Rocket } from "lucide-react";
import AppNav from "@/components/layout/AppNav";
import { FRAME_THEMES } from "@/lib/card-data";

const TYPE_ICONS: Record<string, any> = {
  conference: "🎤", hackathon: "⚡", "build-event": "🔨", meetup: "🤝", "demo-day": "🚀",
};

export default function Events() {
  const { user } = useAuth();
  const [typeFilter, setTypeFilter] = useState("all");
  const { data: events, isLoading } = useEvents(typeFilter);
  const createEvent = useCreateEvent();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [frameTheme, setFrameTheme] = useState("default");
  const [eventType, setEventType] = useState("hackathon");
  const [maxTeamSize, setMaxTeamSize] = useState("5");
  const [submissionDeadline, setSubmissionDeadline] = useState("");

  const handleCreate = async () => {
    const eventSlug = slug || name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    await createEvent.mutateAsync({
      name, slug: eventSlug, description: description || undefined,
      location: location || undefined, start_date: startDate || undefined,
      end_date: endDate || undefined, frame_theme: frameTheme,
      event_type: eventType, max_team_size: parseInt(maxTeamSize) || 5,
      submission_deadline: submissionDeadline || undefined,
    });
    setOpen(false);
    setName(""); setSlug(""); setDescription(""); setLocation("");
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="container py-10 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold">
              <span className="text-gradient-gold">Events</span>
            </h1>
            <p className="text-muted-foreground mt-1">Hackathons, build events, meetups & more.</p>
          </div>
          {user && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="font-display shadow-gold"><Plus className="mr-2 h-4 w-4" />Create Event</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle className="font-display">Create Event</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Event Type</Label>
                    <div className="flex flex-wrap gap-2">
                      {EVENT_TYPES.map(t => (
                        <button
                          key={t.value}
                          onClick={() => setEventType(t.value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-display transition-all border ${
                            eventType === t.value ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"
                          }`}
                        >
                          {t.icon} {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Event Name</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} placeholder="ETHGlobal SF 2026" />
                  </div>
                  <div className="space-y-2">
                    <Label>URL Slug</Label>
                    <Input value={slug} onChange={e => setSlug(e.target.value)} placeholder="ethglobal-sf-2026" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="San Francisco" />
                    </div>
                    <div className="space-y-2">
                      <Label>Frame Theme</Label>
                      <Select value={frameTheme} onValueChange={setFrameTheme}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{FRAME_THEMES.map(f => <SelectItem key={f} value={f} className="capitalize">{f}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                  </div>
                  {(eventType === "hackathon" || eventType === "build-event") && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Max Team Size</Label>
                        <Input type="number" value={maxTeamSize} onChange={e => setMaxTeamSize(e.target.value)} min="1" max="20" />
                      </div>
                      <div className="space-y-2">
                        <Label>Submission Deadline</Label>
                        <Input type="datetime-local" value={submissionDeadline} onChange={e => setSubmissionDeadline(e.target.value)} />
                      </div>
                    </div>
                  )}
                  <Button className="w-full font-display" onClick={handleCreate} disabled={!name || createEvent.isPending}>
                    {createEvent.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Create Event
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Type filter */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setTypeFilter("all")}
            className={`px-4 py-2 rounded-full text-xs font-display whitespace-nowrap transition-all border ${
              typeFilter === "all" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"
            }`}
          >
            All Events
          </button>
          {EVENT_TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setTypeFilter(t.value)}
              className={`px-4 py-2 rounded-full text-xs font-display whitespace-nowrap transition-all border ${
                typeFilter === t.value ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {isLoading && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

        {!isLoading && (!events || events.length === 0) && (
          <div className="text-center py-20 border border-border/30 rounded-2xl bg-card/30">
            <p className="text-muted-foreground mb-2">No events found.</p>
            <p className="text-xs text-muted-foreground">Create the first one!</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events?.map(event => (
            <Link key={event.id} to={`/events/${event.slug}`}>
              <Card className="border-border/50 bg-card/80 hover:border-primary/30 hover:shadow-gold transition-all duration-300 h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{TYPE_ICONS[event.event_type || "conference"] || "🎤"}</span>
                        <Badge variant="outline" className="text-[9px] font-display capitalize shrink-0">
                          {event.event_type || "conference"}
                        </Badge>
                        {event.status && event.status !== "upcoming" && (
                          <Badge variant="secondary" className="text-[9px] capitalize">{event.status}</Badge>
                        )}
                      </div>
                      <CardTitle className="font-display text-base truncate">{event.name}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {event.description && <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>}
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {event.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{event.location}</span>}
                    {event.start_date && <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{new Date(event.start_date).toLocaleDateString()}</span>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
