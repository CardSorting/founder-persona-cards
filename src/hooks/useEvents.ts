import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Event {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  frame_theme: string | null;
  accent_color: string | null;
  logo_url: string | null;
  created_by: string | null;
  created_at: string;
  event_type: string | null;
  max_team_size: number | null;
  submission_deadline: string | null;
  judging_criteria: any[] | null;
  prizes: any[] | null;
  status: string | null;
}

export interface EventBadge {
  id: string;
  event_name: string;
  badge_type: string | null;
  role: string | null;
  event_id: string | null;
  earned_at: string;
}

export interface Team {
  id: string;
  event_id: string;
  name: string;
  description: string | null;
  created_by: string;
  looking_for_members: boolean;
  created_at: string;
  members?: TeamMember[];
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: string;
  joined_at: string;
}

export interface Submission {
  id: string;
  event_id: string;
  team_id: string | null;
  submitted_by: string;
  title: string;
  description: string | null;
  demo_url: string | null;
  repo_url: string | null;
  video_url: string | null;
  screenshot_url: string | null;
  tags: string[];
  status: string;
  created_at: string;
  teams?: { name: string } | null;
  avg_score?: number;
}

export interface Activity {
  id: string;
  event_id: string;
  user_id: string;
  activity_type: string;
  content: string | null;
  metadata: any;
  created_at: string;
}

export const EVENT_TYPES = [
  { value: "conference", label: "Conference", icon: "🎤" },
  { value: "hackathon", label: "Hackathon", icon: "⚡" },
  { value: "build-event", label: "Build Event", icon: "🔨" },
  { value: "meetup", label: "Meetup", icon: "🤝" },
  { value: "demo-day", label: "Demo Day", icon: "🚀" },
];

export function useEvents(typeFilter?: string) {
  return useQuery({
    queryKey: ["events", typeFilter],
    queryFn: async () => {
      let query = supabase.from("events").select("*").order("start_date", { ascending: false });
      if (typeFilter && typeFilter !== "all") query = query.eq("event_type", typeFilter);
      const { data, error } = await query;
      if (error) throw error;
      return data as Event[];
    },
  });
}

export function useEvent(slug: string | undefined) {
  return useQuery({
    queryKey: ["event", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("*").eq("slug", slug!).single();
      if (error) throw error;
      return data as Event;
    },
    enabled: !!slug,
  });
}

export function useEventAttendees(eventId: string | undefined) {
  return useQuery({
    queryKey: ["event-attendees", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_attendees")
        .select("*, cards(*)")
        .eq("event_id", eventId!)
        .order("joined_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!eventId,
  });
}

export function useMyBadges() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-badges", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conference_badges").select("*").eq("user_id", user!.id).order("earned_at", { ascending: false });
      if (error) throw error;
      return data as EventBadge[];
    },
    enabled: !!user,
  });
}

// Teams
export function useTeams(eventId: string | undefined) {
  return useQuery({
    queryKey: ["teams", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teams").select("*, team_members(*)").eq("event_id", eventId!).order("created_at", { ascending: false });
      if (error) throw error;
      return data as (Team & { team_members: TeamMember[] })[];
    },
    enabled: !!eventId,
  });
}

export function useCreateTeam() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, name, description }: { eventId: string; name: string; description?: string }) => {
      const { data, error } = await supabase
        .from("teams").insert({ event_id: eventId, name, description: description || null, created_by: user!.id }).select().single();
      if (error) throw error;
      // Auto-join as leader
      await supabase.from("team_members").insert({ team_id: data.id, user_id: user!.id, role: "leader" });
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["teams", vars.eventId] });
      toast({ title: "Team created!" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

export function useJoinTeam() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ teamId, eventId }: { teamId: string; eventId: string }) => {
      const { error } = await supabase.from("team_members").insert({ team_id: teamId, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["teams", vars.eventId] });
      toast({ title: "Joined team!" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

// Submissions
export function useSubmissions(eventId: string | undefined) {
  return useQuery({
    queryKey: ["submissions", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submissions").select("*, teams(name)").eq("event_id", eventId!).order("created_at", { ascending: false });
      if (error) throw error;
      return data as Submission[];
    },
    enabled: !!eventId,
  });
}

export function useCreateSubmission() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sub: { event_id: string; team_id?: string; title: string; description?: string; demo_url?: string; repo_url?: string; video_url?: string; tags?: string[] }) => {
      const { data, error } = await supabase
        .from("submissions").insert({ ...sub, submitted_by: user!.id }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["submissions", vars.event_id] });
      toast({ title: "Project submitted! 🚀" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

// Judging
export function useJudgingScores(submissionId: string | undefined) {
  return useQuery({
    queryKey: ["judging-scores", submissionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("judging_scores").select("*").eq("submission_id", submissionId!);
      if (error) throw error;
      return data;
    },
    enabled: !!submissionId,
  });
}

export function useSubmitScore() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ submissionId, criteriaKey, score, comment }: { submissionId: string; criteriaKey: string; score: number; comment?: string }) => {
      const { error } = await supabase.from("judging_scores").upsert({
        submission_id: submissionId, judge_id: user!.id, criteria_key: criteriaKey, score, comment: comment || null,
      }, { onConflict: "submission_id,judge_id,criteria_key" });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["judging-scores", vars.submissionId] });
      toast({ title: "Score saved" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

// Activity feed
export function useEventActivity(eventId: string | undefined) {
  return useQuery({
    queryKey: ["event-activity", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_activity").select("*").eq("event_id", eventId!).order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data as Activity[];
    },
    enabled: !!eventId,
  });
}

export function usePostActivity() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, type, content }: { eventId: string; type: string; content?: string }) => {
      const { error } = await supabase.from("event_activity").insert({
        event_id: eventId, user_id: user!.id, activity_type: type, content: content || null,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["event-activity", vars.eventId] }),
  });
}

// Create event (updated)
export function useCreateEvent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (event: {
      name: string; slug: string; description?: string; location?: string;
      start_date?: string; end_date?: string; frame_theme?: string; accent_color?: string;
      event_type?: string; max_team_size?: number; submission_deadline?: string;
      judging_criteria?: any[]; prizes?: any[];
    }) => {
      const { data, error } = await supabase
        .from("events").insert({ ...event, created_by: user!.id }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["events"] }); toast({ title: "Event created!" }); },
    onError: (e: any) => toast({ title: "Failed to create event", description: e.message, variant: "destructive" }),
  });
}

// Join event (unchanged)
export function useJoinEvent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, cardId, eventName, role = "attendee" }: { eventId: string; cardId?: string; eventName: string; role?: string }) => {
      const { error: joinError } = await supabase
        .from("event_attendees").insert({ event_id: eventId, user_id: user!.id, card_id: cardId || null });
      if (joinError) throw joinError;
      const { error: badgeError } = await supabase
        .from("conference_badges").insert({ event_name: eventName, user_id: user!.id, event_id: eventId, badge_type: "attended", role });
      if (badgeError) throw badgeError;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["event-attendees"] });
      qc.invalidateQueries({ queryKey: ["my-badges"] });
      toast({ title: "Joined event!", description: "Badge earned 🎖️" });
    },
    onError: (e: any) => toast({ title: "Failed to join", description: e.message, variant: "destructive" }),
  });
}
