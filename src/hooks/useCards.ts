import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type CardRow = Tables<"cards">;
type CardInsert = TablesInsert<"cards">;

export function useCards() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const cardsQuery = useQuery({
    queryKey: ["cards", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as CardRow[];
    },
    enabled: !!user,
  });

  const saveCard = useMutation({
    mutationFn: async (card: Omit<CardInsert, "user_id">) => {
      const { data, error } = await supabase
        .from("cards")
        .insert({ ...card, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards", user?.id] });
      toast({ title: "Card saved!", description: "Your card has been saved to your collection." });
    },
    onError: (e: any) => {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    },
  });

  const updateCard = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CardRow> & { id: string }) => {
      const { data, error } = await supabase
        .from("cards")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user!.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards", user?.id] });
      toast({ title: "Card updated" });
    },
    onError: (e: any) => {
      toast({ title: "Update failed", description: e.message, variant: "destructive" });
    },
  });

  const deleteCard = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cards").delete().eq("id", id).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards", user?.id] });
      toast({ title: "Card deleted" });
    },
    onError: (e: any) => {
      toast({ title: "Delete failed", description: e.message, variant: "destructive" });
    },
  });

  const togglePublic = useMutation({
    mutationFn: async ({ id, is_public }: { id: string; is_public: boolean }) => {
      const share_slug = is_public ? crypto.randomUUID().slice(0, 8) : null;
      const { data, error } = await supabase
        .from("cards")
        .update({ is_public, share_slug })
        .eq("id", id)
        .eq("user_id", user!.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["cards", user?.id] });
      toast({
        title: data.is_public ? "Card is now public" : "Card is now private",
        description: data.share_slug ? `Share link ready` : undefined,
      });
    },
    onError: (e: any) => {
      toast({ title: "Failed to update visibility", description: e.message, variant: "destructive" });
    },
  });

  return { cards: cardsQuery.data, isLoading: cardsQuery.isLoading, saveCard, updateCard, deleteCard, togglePublic };
}

export function usePublicCard(slug: string | undefined) {
  return useQuery({
    queryKey: ["public-card", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("share_slug", slug!)
        .eq("is_public", true)
        .maybeSingle();
      if (error) throw error;
      return data as CardRow | null;
    },
    enabled: !!slug,
  });
}
