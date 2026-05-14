import { supabase } from "./supabase";

export async function isFavorited(walletAddress: string, appId: number): Promise<boolean> {
  const { data } = await supabase
    .from("favorites")
    .select("id")
    .eq("wallet_address", walletAddress)
    .eq("app_id", appId)
    .maybeSingle();
  return !!data;
}

export async function addFavorite(walletAddress: string, appId: number): Promise<boolean> {
  const { error } = await supabase.from("favorites").insert({
    wallet_address: walletAddress,
    app_id: appId,
  });
  return !error;
}

export async function removeFavorite(walletAddress: string, appId: number): Promise<boolean> {
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("wallet_address", walletAddress)
    .eq("app_id", appId);
  return !error;
}

export async function getFavoriteAppIds(walletAddress: string): Promise<number[]> {
  const { data } = await supabase
    .from("favorites")
    .select("app_id")
    .eq("wallet_address", walletAddress)
    .order("created_at", { ascending: false });
  return (data ?? []).map((row: { app_id: number }) => row.app_id);
}
