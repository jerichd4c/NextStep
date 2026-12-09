import { createClient } from "@supabase/supabase-js";
import "server-only";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error("Faltan SUPABASE_URL o SUPABASE_PUBLISHABLE_KEY en .env.local");
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});