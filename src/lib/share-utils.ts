export function getOgShareUrl(slug: string): string {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  return `${supabaseUrl}/functions/v1/og-card?slug=${encodeURIComponent(slug)}`;
}

export function getCardUrl(slug: string): string {
  return `${window.location.origin}/card/${slug}`;
}
