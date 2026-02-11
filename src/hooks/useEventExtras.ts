import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

// ─── Announcements ───────────────────────────
export interface Announcement {
  id: string;
  event_id: string;
  author_id: string;
  title: string;
  content: string | null;
  pinned: boolean;
  created_at: string;
}

export function useAnnouncements(eventId: string | undefined) {
  return useQuery({
    queryKey: ["announcements", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_announcements")
        .select("*")
        .eq("event_id", eventId!)
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Announcement[];
    },
    enabled: !!eventId,
  });
}

export function usePostAnnouncement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, title, content, pinned }: { eventId: string; title: string; content?: string; pinned?: boolean }) => {
      const { error } = await supabase.from("event_announcements").insert({
        event_id: eventId,
        author_id: user!.id,
        title,
        content: content || null,
        pinned: pinned || false,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["announcements", vars.eventId] });
      toast({ title: "Announcement posted 📢" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

// ─── Schedule ─────────────────────────────────
export interface ScheduleItem {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  category: string | null;
  sort_order: number;
  created_at: string;
}

export function useSchedule(eventId: string | undefined) {
  return useQuery({
    queryKey: ["schedule", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_schedule")
        .select("*")
        .eq("event_id", eventId!)
        .order("starts_at", { ascending: true });
      if (error) throw error;
      return data as ScheduleItem[];
    },
    enabled: !!eventId,
  });
}

export function useAddScheduleItem() {
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: { event_id: string; title: string; description?: string; starts_at: string; ends_at?: string; location?: string; category?: string }) => {
      const { error } = await supabase.from("event_schedule").insert(item);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["schedule", vars.event_id] });
      toast({ title: "Schedule item added" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteScheduleItem() {
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, eventId }: { id: string; eventId: string }) => {
      const { error } = await supabase.from("event_schedule").delete().eq("id", id);
      if (error) throw error;
      return eventId;
    },
    onSuccess: (eventId) => {
      qc.invalidateQueries({ queryKey: ["schedule", eventId] });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

// ─── Submission Reviews ───────────────────────
export interface SubmissionReview {
  id: string;
  submission_id: string;
  reviewer_id: string;
  overall_feedback: string;
  strengths: string | null;
  improvements: string | null;
  is_public: boolean;
  created_at: string;
}

export function useSubmissionReviews(submissionId: string | undefined) {
  return useQuery({
    queryKey: ["submission-reviews", submissionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submission_reviews")
        .select("*")
        .eq("submission_id", submissionId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as SubmissionReview[];
    },
    enabled: !!submissionId,
  });
}

export function usePostReview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ submissionId, overall_feedback, strengths, improvements }: {
      submissionId: string; overall_feedback: string; strengths?: string; improvements?: string;
    }) => {
      const { error } = await supabase.from("submission_reviews").insert({
        submission_id: submissionId,
        reviewer_id: user!.id,
        overall_feedback,
        strengths: strengths || null,
        improvements: improvements || null,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["submission-reviews", vars.submissionId] });
      toast({ title: "Review submitted ✍️" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}

// ─── Event Status Update ──────────────────────
export const EVENT_STATUSES = [
  { value: "upcoming", label: "Upcoming", icon: "📋" },
  { value: "registration", label: "Registration Open", icon: "📝" },
  { value: "active", label: "Active / In Progress", icon: "🔥" },
  { value: "judging", label: "Judging", icon: "⚖️" },
  { value: "judging_complete", label: "Judging Complete", icon: "✅" },
  { value: "completed", label: "Completed", icon: "🏁" },
];

export function useUpdateEventStatus() {
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, status }: { eventId: string; status: string }) => {
      const { error } = await supabase.from("events").update({ status }).eq("id", eventId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: ["event"] });
      toast({ title: "Event status updated" });
    },
    onError: (e: any) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });
}
