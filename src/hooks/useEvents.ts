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
}

export interface EventBadge {
  id: string;
  event_name: string;
  badge_type: string | null;
  role: string | null;
  event_id: string | null;
  earned_at: string;
}

export function useEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data as Event[];
    },
  });
}

export function useEvent(slug: string | undefined) {
  return useQuery({
    queryKey: ["event", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("slug", slug!)
        .single();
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
        .from("conference_badges")
        .select("*")
        .eq("user_id", user!.id)
        .order("earned_at", { ascending: false });
      if (error) throw error;
      return data as EventBadge[];
    },
    enabled: !!user,
  });
}

export function useCreateEvent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (event: { name: string; slug: string; description?: string; location?: string; start_date?: string; end_date?: string; frame_theme?: string; accent_color?: string }) => {
      const { data, error } = await supabase
        .from("events")
        .insert({ ...event, created_by: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast({ title: "Event created!" });
    },
    onError: (e: any) => {
      toast({ title: "Failed to create event", description: e.message, variant: "destructive" });
    },
  });
}

export function useJoinEvent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ eventId, cardId, eventName, role = "attendee" }: { eventId: string; cardId?: string; eventName: string; role?: string }) => {
      // Join as attendee
      const { error: joinError } = await supabase
        .from("event_attendees")
        .insert({ event_id: eventId, user_id: user!.id, card_id: cardId || null });
      if (joinError) throw joinError;

      // Earn badge
      const { error: badgeError } = await supabase
        .from("conference_badges")
        .insert({ event_name: eventName, user_id: user!.id, event_id: eventId, badge_type: "attended", role });
      if (badgeError) throw badgeError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event-attendees"] });
      queryClient.invalidateQueries({ queryKey: ["my-badges"] });
      toast({ title: "Joined event!", description: "Badge earned 🎖️" });
    },
    onError: (e: any) => {
      toast({ title: "Failed to join", description: e.message, variant: "destructive" });
    },
  });
}
