import { supabase } from "./supabase";

export async function trackView(appId: number): Promise<void> {
  try {
    const { data } = await supabase
      .from("app_stats")
      .select("id, views")
      .eq("app_id", appId)
      .maybeSingle();

    if (data) {
      await supabase
        .from("app_stats")
        .update({
          views: (data.views ?? 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id);
    } else {
      await supabase.from("app_stats").insert({
        app_id: appId,
        views: 1,
        clicks: 0,
        favorites: 0,
        updated_at: new Date().toISOString(),
      });
    }
  } catch {
    // Tracking is non-critical — fail silently
  }
}
