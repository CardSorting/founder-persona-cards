import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CardData {
  name: string;
  primaryArchetype: string;
  secondaryTrait: string;
  abilities: string[];
  momentum: string;
  focus: string;
  mode: string;
  colorAccent?: string;
}

export function useGenerateCardImage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const generateCardImage = async (cardData: CardData, profilePhotoUrl?: string) => {
    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const { data, error } = await supabase.functions.invoke("generate-card-image", {
        body: { cardData, profilePhotoUrl },
      });

      if (error) throw error;

      if (data?.error) {
        toast({
          title: "Generation failed",
          description: data.error,
          variant: "destructive",
        });
        return null;
      }

      setGeneratedImage(data.imageUrl);
      return data.imageUrl;
    } catch (e: any) {
      toast({
        title: "Error generating card",
        description: e.message || "Something went wrong",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return { generateCardImage, isGenerating, generatedImage, setGeneratedImage };
}
