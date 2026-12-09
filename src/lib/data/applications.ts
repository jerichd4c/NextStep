import "server-only";
import { supabase } from "@/lib/supabase/server";
import type { Application, ApplicationWithOffer } from "@/lib/types";

/** Se lanza cuando el usuario ya tiene una postulación para esa oferta (requisito 10). */
export class AlreadyAppliedError extends Error {
  constructor() {
    super("Ya te postulaste a esta oferta.");
    this.name = "AlreadyAppliedError";
  }
}

/** Datos para crear una postulación (el id y la fecha los pone la base de datos). */
export type NewApplication = Omit<Application, "id" | "created_at">;

/** true si el usuario ya se postuló a la oferta. */
export async function hasApplied(userId: string, offerId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("offer_id", offerId);
  if (error) throw new Error(`No se pudo comprobar la postulación: ${error.message}`);
  return (count ?? 0) > 0;
}

/** Postulaciones del usuario con los datos de su oferta, de la más reciente a la más antigua. */
export async function listApplicationsByUser(userId: string): Promise<ApplicationWithOffer[]> {
  const { data, error } = await supabase
    .from("applications")
    .select("*, offer:offers(id, title, company, location, status)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar las postulaciones: ${error.message}`);
  return data as ApplicationWithOffer[];
}

/** Una postulación o null si no existe. */
export async function getApplication(id: string): Promise<Application | null> {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    if (error.code === "22P02") return null; // id que no es un UUID
    throw new Error(`No se pudo cargar la postulación: ${error.message}`);
  }
  return data;
}

/** Guarda la postulación y devuelve su id. Lanza AlreadyAppliedError si es duplicada. */
export async function createApplication(input: NewApplication): Promise<string> {
  const { data, error } = await supabase.from("applications").insert(input).select("id").single();
  if (error) {
    // 23505 = violación de unique (offer_id, user_id) definida en schema.sql
    if (error.code === "23505") throw new AlreadyAppliedError();
    throw new Error(`No se pudo guardar la postulación: ${error.message}`);
  }
  return data.id;
}
