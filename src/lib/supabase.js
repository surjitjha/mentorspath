import { createClient } from "@supabase/supabase-js";

// This client uses the SECRET key, so it has full access — only ever
// import this file in server-side code (API routes), never in a
// client component.
export function getSupabaseAdmin() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase storage not configured. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env");
  }
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
}