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

export type ProfileInput = Pick<
  Profile,
  "name" | "photo_url" | "headline" | "about" | "location" | "skills" | "experience" | "education"
>;

// Actualiza los datos del perfil en Supabase y marca updated_at
export async function updateProfile(id: string, input: ProfileInput): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(`No se pudo actualizar el perfil: ${error.message}`);
}
