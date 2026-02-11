import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useEvent, useEventAttendees, useJoinEvent,
  useTeams, useCreateTeam, useJoinTeam,
  useSubmissions, useCreateSubmission,
  useEventActivity, usePostActivity,
  EVENT_TYPES,
} from "@/hooks/useEvents";
import { useCards } from "@/hooks/useCards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CalendarDays, MapPin, Loader2, Users, Award, UserPlus,
  UsersRound, Send, ExternalLink, GitBranch, Video, MessageSquare,
  Star, Trophy, Megaphone, Clock, Settings,
} from "lucide-react";
import JudgingPanel from "@/components/events/JudgingPanel";
import Leaderboard from "@/components/events/Leaderboard";
import EventStatusWorkflow from "@/components/events/EventStatusWorkflow";
import AnnouncementsPanel from "@/components/events/AnnouncementsPanel";
import SchedulePanel from "@/components/events/SchedulePanel";
import SubmissionFeedback from "@/components/events/SubmissionFeedback";
import AppNav from "@/components/layout/AppNav";
import FounderCard from "@/components/cards/FounderCard";
import { useState } from "react";

const BADGE_ROLES = ["attendee", "speaker", "panelist", "hackathon-finalist", "organizer", "mentor"];

export default function EventDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { data: event, isLoading } = useEvent(slug);
  const { data: attendees } = useEventAttendees(event?.id);
  const { data: teams } = useTeams(event?.id);
  const { data: submissions } = useSubmissions(event?.id);
  const { data: activity } = useEventActivity(event?.id);
  const { cards } = useCards();
  const joinEvent = useJoinEvent();
  const createTeam = useCreateTeam();
  const joinTeam = useJoinTeam();
  const createSubmission = useCreateSubmission();
  const postActivity = usePostActivity();

  const [selectedCard, setSelectedCard] = useState("");
  const [selectedRole, setSelectedRole] = useState("attendee");
  const [activityText, setActivityText] = useState("");

  // Team form
  const [teamOpen, setTeamOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");

  // Submission form
  const [subOpen, setSubOpen] = useState(false);
  const [subTitle, setSubTitle] = useState("");
  const [subDesc, setSubDesc] = useState("");
  const [subDemo, setSubDemo] = useState("");
  const [subRepo, setSubRepo] = useState("");
  const [subVideo, setSubVideo] = useState("");
  const [subTeam, setSubTeam] = useState("");
  const [subTags, setSubTags] = useState("");

  const alreadyJoined = attendees?.some((a: any) => a.user_id === user?.id);
  const isHackathon = event?.event_type === "hackathon" || event?.event_type === "build-event";
  const isDemoDay = event?.event_type === "demo-day";
  const hasSubmissions = isHackathon || isDemoDay;
  const isComplete = event?.status === "judging_complete" || event?.status === "completed";
  const isCreator = !!(user && event?.created_by === user.id);
  const eventTypeInfo = EVENT_TYPES.find(t => t.value === event?.event_type);
  const myTeams = teams?.filter(t => t.team_members?.some(m => m.user_id === user?.id));

  const handleJoin = () => {
    if (!event) return;
    joinEvent.mutate({ eventId: event.id, cardId: selectedCard || undefined, eventName: event.name, role: selectedRole });
  };

  const handleCreateTeam = async () => {
    if (!event) return;
    await createTeam.mutateAsync({ eventId: event.id, name: teamName, description: teamDesc || undefined });
    setTeamOpen(false); setTeamName(""); setTeamDesc("");
  };

  const handleSubmit = async () => {
    if (!event) return;
    await createSubmission.mutateAsync({
      event_id: event.id, title: subTitle, description: subDesc || undefined,
      demo_url: subDemo || undefined, repo_url: subRepo || undefined, video_url: subVideo || undefined,
      team_id: subTeam || undefined, tags: subTags ? subTags.split(",").map(t => t.trim()) : undefined,
    });
    setSubOpen(false); setSubTitle(""); setSubDesc(""); setSubDemo(""); setSubRepo("");
  };

  const handlePostActivity = () => {
    if (!event || !activityText.trim()) return;
    postActivity.mutate({ eventId: event.id, type: "comment", content: activityText });
    setActivityText("");
  };

  if (isLoading) {
    return <div className="min-h-screen bg-background"><AppNav /><div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></div>;
  }
  if (!event) {
    return <div className="min-h-screen bg-background"><AppNav /><div className="text-center py-32"><p className="text-muted-foreground font-display">Event not found.</p></div></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="container py-10 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{eventTypeInfo?.icon || "🎤"}</span>
            <Badge variant="outline" className="font-display text-xs tracking-widest capitalize">{event.event_type || "conference"}</Badge>
            {event.status && <Badge variant="secondary" className="text-xs capitalize">{event.status}</Badge>}
          </div>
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
            {teams && teams.length > 0 && <span className="flex items-center gap-1"><UsersRound className="h-4 w-4" />{teams.length} teams</span>}
          </div>
          {event.description && <p className="text-muted-foreground max-w-2xl">{event.description}</p>}
          {event.submission_deadline && (
            <p className="text-xs text-primary mt-2 font-display">⏰ Submissions due: {new Date(event.submission_deadline).toLocaleString()}</p>
          )}
        </div>

        {/* Status workflow for creator */}
        {isCreator && (
          <div className="mb-8">
            <EventStatusWorkflow eventId={event.id} currentStatus={event.status} />
          </div>
        )}

        {/* Join section */}
        {user && !alreadyJoined && (
          <Card className="border-primary/20 bg-card/50 mb-8">
            <CardContent className="p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" /> Join This Event
              </h2>
              <div className="flex flex-wrap gap-4 items-end">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Your Card</span>
                  <Select value={selectedCard} onValueChange={setSelectedCard}>
                    <SelectTrigger className="w-48"><SelectValue placeholder="Select a card" /></SelectTrigger>
                    <SelectContent>{cards?.map(c => <SelectItem key={c.id} value={c.id}>{c.primary_archetype || "Card"}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Role</span>
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>{BADGE_ROLES.map(r => <SelectItem key={r} value={r} className="capitalize">{r.replace("-", " ")}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <Button className="font-display shadow-gold" onClick={handleJoin} disabled={joinEvent.isPending}>
                  {joinEvent.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Award className="mr-2 h-4 w-4" />}
                  Join & Earn Badge
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        {alreadyJoined && (
          <div className="border border-primary/20 rounded-2xl p-4 bg-primary/5 mb-8 flex items-center gap-3">
            <Award className="h-5 w-5 text-primary" />
            <p className="text-sm font-display text-primary">You've joined this event! Badge earned.</p>
          </div>
        )}
        {!user && (
          <Card className="border-border/30 bg-card/30 mb-8">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-2">Sign in to join this event.</p>
              <Button asChild className="font-display"><a href="/auth">Sign In</a></Button>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue={isComplete && hasSubmissions ? "results" : "announcements"}>
          <TabsList className="mb-6 flex-wrap">
            <TabsTrigger value="announcements" className="font-display text-xs">
              <Megaphone className="mr-1.5 h-3.5 w-3.5" />Announcements
            </TabsTrigger>
            <TabsTrigger value="schedule" className="font-display text-xs">
              <Clock className="mr-1.5 h-3.5 w-3.5" />Schedule
            </TabsTrigger>
            {isComplete && hasSubmissions && (
              <TabsTrigger value="results" className="font-display text-xs">
                <Trophy className="mr-1.5 h-3.5 w-3.5" />Results
              </TabsTrigger>
            )}
            <TabsTrigger value="attendees" className="font-display text-xs">
              <Users className="mr-1.5 h-3.5 w-3.5" />Attendees
            </TabsTrigger>
            {hasSubmissions && (
              <TabsTrigger value="teams" className="font-display text-xs">
                <UsersRound className="mr-1.5 h-3.5 w-3.5" />Teams
              </TabsTrigger>
            )}
            {hasSubmissions && (
              <TabsTrigger value="submissions" className="font-display text-xs">
                <Send className="mr-1.5 h-3.5 w-3.5" />Submissions
              </TabsTrigger>
            )}
            {hasSubmissions && (
              <TabsTrigger value="judging" className="font-display text-xs">
                <Star className="mr-1.5 h-3.5 w-3.5" />Judging
              </TabsTrigger>
            )}
            {hasSubmissions && (
              <TabsTrigger value="reviews" className="font-display text-xs">
                <MessageSquare className="mr-1.5 h-3.5 w-3.5" />Reviews
              </TabsTrigger>
            )}
            {hasSubmissions && !isComplete && (
              <TabsTrigger value="leaderboard" className="font-display text-xs">
                <Trophy className="mr-1.5 h-3.5 w-3.5" />Leaderboard
              </TabsTrigger>
            )}
            <TabsTrigger value="feed" className="font-display text-xs">
              <MessageSquare className="mr-1.5 h-3.5 w-3.5" />Feed
            </TabsTrigger>
          </TabsList>

          {/* ANNOUNCEMENTS */}
          <TabsContent value="announcements">
            <AnnouncementsPanel eventId={event.id} isCreator={isCreator} />
          </TabsContent>

          {/* SCHEDULE */}
          <TabsContent value="schedule">
            <SchedulePanel eventId={event.id} isCreator={isCreator} />
          </TabsContent>

          {/* ATTENDEES */}
          <TabsContent value="attendees">
            {(!attendees || attendees.length === 0) && <p className="text-muted-foreground text-sm">No attendees yet.</p>}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {attendees?.map((att: any) => {
                const card = att.cards;
                if (!card) return null;
                const abilities = Array.isArray(card.abilities) ? (card.abilities as string[]) : [];
                return (
                  <div key={att.id}>
                    {card.card_image_url ? (
                      <div className="card-foil-border"><div className="card-foil rounded-2xl overflow-hidden"><img src={card.card_image_url} alt="Card" className="w-full" /></div></div>
                    ) : (
                      <FounderCard data={{
                        name: card.primary_archetype || "Founder", primaryArchetype: card.primary_archetype || "",
                        secondaryTrait: card.secondary_trait || "", abilities,
                        momentum: card.momentum || "Building", focus: card.focus || "Product", mode: card.mode || "Public",
                        frameTheme: event.frame_theme || card.frame_theme || "default",
                        colorAccent: event.accent_color || card.color_accent || "#D4AF37",
                        eventBadge: event.name,
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>

          {/* TEAMS */}
          <TabsContent value="teams">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-lg font-semibold">Teams</h3>
              {user && alreadyJoined && (
                <Dialog open={teamOpen} onOpenChange={setTeamOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="font-display"><UsersRound className="mr-2 h-4 w-4" />Create Team</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle className="font-display">Create Team</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2"><Label>Team Name</Label><Input value={teamName} onChange={e => setTeamName(e.target.value)} placeholder="Team Alpha" /></div>
                      <div className="space-y-2"><Label>Description</Label><Textarea value={teamDesc} onChange={e => setTeamDesc(e.target.value)} rows={2} placeholder="What are you building?" /></div>
                      <Button className="w-full font-display" onClick={handleCreateTeam} disabled={!teamName || createTeam.isPending}>
                        {createTeam.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create Team
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            {(!teams || teams.length === 0) && <p className="text-muted-foreground text-sm">No teams yet. Create the first one!</p>}
            <div className="grid sm:grid-cols-2 gap-4">
              {teams?.map(team => {
                const isMember = team.team_members?.some(m => m.user_id === user?.id);
                const memberCount = team.team_members?.length || 0;
                const isFull = memberCount >= (event.max_team_size || 5);
                return (
                  <Card key={team.id} className="border-border/50 bg-card/80">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="font-display text-base">{team.name}</CardTitle>
                        <Badge variant={team.looking_for_members && !isFull ? "default" : "outline"} className="text-[10px] shrink-0">
                          {memberCount}/{event.max_team_size || 5}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {team.description && <p className="text-sm text-muted-foreground">{team.description}</p>}
                      <div className="flex flex-wrap gap-1">
                        {team.team_members?.map(m => (
                          <Badge key={m.id} variant="secondary" className="text-[10px] capitalize">{m.role}</Badge>
                        ))}
                      </div>
                      {user && alreadyJoined && !isMember && !isFull && (
                        <Button size="sm" variant="outline" className="w-full text-xs font-display"
                          onClick={() => joinTeam.mutate({ teamId: team.id, eventId: event.id })}
                          disabled={joinTeam.isPending}>
                          Join Team
                        </Button>
                      )}
                      {isMember && <p className="text-xs text-primary font-display">✓ You're on this team</p>}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* SUBMISSIONS */}
          <TabsContent value="submissions">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-lg font-semibold">Submissions</h3>
              {user && alreadyJoined && (
                <Dialog open={subOpen} onOpenChange={setSubOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="font-display"><Send className="mr-2 h-4 w-4" />Submit Project</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader><DialogTitle className="font-display">Submit Project</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2"><Label>Project Title</Label><Input value={subTitle} onChange={e => setSubTitle(e.target.value)} /></div>
                      <div className="space-y-2"><Label>Description</Label><Textarea value={subDesc} onChange={e => setSubDesc(e.target.value)} rows={3} /></div>
                      {myTeams && myTeams.length > 0 && (
                        <div className="space-y-2">
                          <Label>Team</Label>
                          <Select value={subTeam} onValueChange={setSubTeam}>
                            <SelectTrigger><SelectValue placeholder="Select team (optional)" /></SelectTrigger>
                            <SelectContent>{myTeams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2"><Label>Demo URL</Label><Input value={subDemo} onChange={e => setSubDemo(e.target.value)} placeholder="https://" /></div>
                        <div className="space-y-2"><Label>Repo URL</Label><Input value={subRepo} onChange={e => setSubRepo(e.target.value)} placeholder="https://github.com/..." /></div>
                      </div>
                      <div className="space-y-2"><Label>Video URL</Label><Input value={subVideo} onChange={e => setSubVideo(e.target.value)} placeholder="https://youtube.com/..." /></div>
                      <div className="space-y-2"><Label>Tags (comma-separated)</Label><Input value={subTags} onChange={e => setSubTags(e.target.value)} placeholder="AI, Web3, DevTools" /></div>
                      <Button className="w-full font-display" onClick={handleSubmit} disabled={!subTitle || createSubmission.isPending}>
                        {createSubmission.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            {(!submissions || submissions.length === 0) && <p className="text-muted-foreground text-sm">No submissions yet.</p>}
            <div className="space-y-4">
              {submissions?.map(sub => (
                <Card key={sub.id} className="border-border/50 bg-card/80">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-display text-base font-semibold">{sub.title}</h4>
                        {sub.teams && <p className="text-xs text-muted-foreground">by {sub.teams.name}</p>}
                      </div>
                      <Badge variant="outline" className="text-[10px] capitalize">{sub.status}</Badge>
                    </div>
                    {sub.description && <p className="text-sm text-muted-foreground mb-3">{sub.description}</p>}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {sub.tags?.map(tag => <Badge key={tag} variant="secondary" className="text-[9px]">{tag}</Badge>)}
                    </div>
                    <div className="flex gap-3">
                      {sub.demo_url && <a href={sub.demo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline"><ExternalLink className="h-3 w-3" />Demo</a>}
                      {sub.repo_url && <a href={sub.repo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline"><GitBranch className="h-3 w-3" />Repo</a>}
                      {sub.video_url && <a href={sub.video_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline"><Video className="h-3 w-3" />Video</a>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* JUDGING */}
          <TabsContent value="judging">
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />Judge Submissions
            </h3>
            <JudgingPanel submissions={submissions || []} judgingCriteria={event.judging_criteria as any[] | null} />
          </TabsContent>

          {/* REVIEWS */}
          <TabsContent value="reviews">
            <SubmissionFeedback submissions={submissions || []} />
          </TabsContent>

          {/* RESULTS (shown when judging complete) */}
          {isComplete && hasSubmissions && (
            <TabsContent value="results">
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h3 className="font-display text-2xl font-bold flex items-center justify-center gap-2 mb-2">
                    <Trophy className="h-6 w-6 text-primary" />Final Results
                  </h3>
                  <p className="text-muted-foreground text-sm">Judging is complete — congratulations to all participants!</p>
                </div>
                {event.prizes && (event.prizes as any[]).length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-display text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Prizes</h4>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {(event.prizes as any[]).map((prize: any, i: number) => (
                        <Card key={i} className="border-primary/20 bg-primary/5 text-center">
                          <CardContent className="p-4">
                            <span className="text-2xl">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "🏅"}</span>
                            <p className="font-display font-semibold text-sm mt-1">{prize.name || prize.title || `Prize ${i + 1}`}</p>
                            {prize.value && <p className="text-primary text-xs">{prize.value}</p>}
                            {prize.description && <p className="text-muted-foreground text-xs mt-1">{prize.description}</p>}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
                <Leaderboard submissions={submissions || []} judgingCriteria={event.judging_criteria as any[] | null} />
              </div>
            </TabsContent>
          )}

          {/* LEADERBOARD (live, during judging) */}
          {!isComplete && (
            <TabsContent value="leaderboard">
              <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />Leaderboard
              </h3>
              <Leaderboard submissions={submissions || []} judgingCriteria={event.judging_criteria as any[] | null} />
            </TabsContent>
          )}

          {/* ACTIVITY FEED */}
          <TabsContent value="feed">
            <div className="space-y-4">
              {user && alreadyJoined && (
                <div className="flex gap-3">
                  <Input
                    value={activityText}
                    onChange={e => setActivityText(e.target.value)}
                    placeholder="Share an update, ask a question, or shout out a teammate..."
                    onKeyDown={e => e.key === "Enter" && handlePostActivity()}
                  />
                  <Button size="sm" className="font-display shrink-0" onClick={handlePostActivity} disabled={!activityText.trim()}>
                    Post
                  </Button>
                </div>
              )}
              {(!activity || activity.length === 0) && <p className="text-muted-foreground text-sm">No activity yet. Be the first to post!</p>}
              {activity?.map(a => (
                <div key={a.id} className="border border-border/30 rounded-xl p-4 bg-card/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[9px] capitalize">{a.activity_type}</Badge>
                    <span className="text-[10px] text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  {a.content && <p className="text-sm text-foreground">{a.content}</p>}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
