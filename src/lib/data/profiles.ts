import "server-only";
import { supabase } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function listProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from("profiles").select("*").order("name");
  if (error) throw new Error(`No se pudieron cargar los perfiles: ${error.message}`);
  return data;
}

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`No se pudo cargar el perfil: ${error.message}`);
  return data;
}
