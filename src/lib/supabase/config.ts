export const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
).trim();

export const SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
).trim();

export const SUPABASE_STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET?.trim() || "vehicle-images";

/**
 * The app runs on the local demo repository until both public Supabase keys
 * are present. No service-role key is ever read by the application.
 */
export function isSupabaseConfigured() {
  return (
    process.env.NEXT_PUBLIC_DEMO_MODE !== "true" &&
    Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
  );
}
