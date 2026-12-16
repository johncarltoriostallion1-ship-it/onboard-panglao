import { createClient } from "@supabase/supabase-js";

// Public (publishable) key — safe in the browser. Editing is protected by database rules (only admins).
export const SUPABASE_URL = "https://azrmegimaqjzyoraotpg.supabase.co";
export const SUPABASE_KEY = "sb_publishable_khJsQeb8V0rBuuTJEgdGEA_Y1eqT5yu";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const BUCKET = "media";

/** Shrink photos before upload (max 1600px, WebP) so the website stays fast. Videos/other files pass through. */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") return file;
  try {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.78));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

/** Upload a file to the media bucket and return its public URL. */
export async function uploadMedia(original: File, folder: string): Promise<string> {
  const file = await compressImage(original);
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
