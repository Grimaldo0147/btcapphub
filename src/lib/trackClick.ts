import { supabase } from "./supabase";

export async function trackClick(appId: number): Promise<void> {
  try {
    const { data, error: fetchError } = await supabase
      .from("app_stats")
      .select("id, clicks")
      .eq("app_id", appId)
      .maybeSingle();

    if (fetchError) {
      console.error("[trackClick] Failed to fetch app_stats:", fetchError.message);
      return;
    }

    if (data) {
      const { error: updateError } = await supabase
        .from("app_stats")
        .update({
          clicks: (data.clicks ?? 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id);

      if (updateError) {
        console.error("[trackClick] Failed to update clicks:", updateError.message);
      } else {
        console.log(`[trackClick] Click tracked for app_id=${appId} (clicks=${(data.clicks ?? 0) + 1})`);
      }
    } else {
      const { error: insertError } = await supabase
        .from("app_stats")
        .insert({
          app_id: appId,
          views: 0,
          clicks: 1,
          favorites: 0,
          updated_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error("[trackClick] Failed to insert app_stats:", insertError.message);
      } else {
        console.log(`[trackClick] Click tracked (new row) for app_id=${appId}`);
      }
    }
  } catch (err) {
    console.error("[trackClick] Unexpected error:", err);
  }
}
