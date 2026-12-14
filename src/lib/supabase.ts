export const SUPABASE_URL = "https://ornmkzqykjcnlbvtjeoj.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_CInxstoAAuip5qJ1PVE-Mg_mYShfUG7";
export const ADMIN_EMAIL = "giovanaliizsuporte@gmail.com";
export const MEDIA_BUCKET = "site-media";

export function supabaseHeaders(token?: string) {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${token || SUPABASE_PUBLISHABLE_KEY}`,
    "Content-Type": "application/json",
  };
}
