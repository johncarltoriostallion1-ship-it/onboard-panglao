import { createClient } from "@supabase/supabase-js";

// Public (publishable) key — safe in the browser. Editing is protected by database rules (only admins).
export const SUPABASE_URL = "https://azrmegimaqjzyoraotpg.supabase.co";
export const SUPABASE_KEY = "sb_publishable_khJsQeb8V0rBuuTJEgdGEA_Y1eqT5yu";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const BUCKET = "media";

/** Upload a file to the media bucket and return its public URL. */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
