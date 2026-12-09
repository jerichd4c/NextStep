import "server-only";
import { supabase } from "@/lib/supabase/server";
import type { Modality, Offer } from "@/lib/types";

/** Filtros del listado; vienen de la URL (/ofertas?q=…&location=…&modality=…). */
export type OfferFilters = {
  q?: string;
  location?: string;
  modality?: Modality;
};

/** Ofertas abiertas que coinciden con los filtros, las más recientes primero. */
export async function listOffers({ q, location, modality }: OfferFilters = {}): Promise<Offer[]> {
  let query = supabase.from("offers").select("*").eq("status", "open");

  // Búsqueda por texto en título, empresa y resumen (sin distinguir mayúsculas).
  // Se quitan los caracteres que tienen significado en el filtro de Supabase.
  const text = q?.replace(/[,()%*\\]/g, " ").trim();
  if (text) {
    query = query.or(`title.ilike.%${text}%,company.ilike.%${text}%,summary.ilike.%${text}%`);
  }
  if (location) query = query.eq("location", location);
  if (modality) query = query.eq("modality", modality);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar las ofertas: ${error.message}`);
  return data;
}

/** Ubicaciones de las ofertas abiertas, sin repetir y en orden alfabético (para el filtro). */
export async function listOfferLocations(): Promise<string[]> {
  const { data, error } = await supabase.from("offers").select("location").eq("status", "open");
  if (error) throw new Error(`No se pudieron cargar las ubicaciones: ${error.message}`);
  return [...new Set(data.map((offer) => offer.location))].sort((a, b) => a.localeCompare(b, "es"));
}

export async function getOffer(id: string): Promise<Offer | null> {
  const { data, error } = await supabase.from("offers").select("*").eq("id", id).maybeSingle();
  if (error) {
    // Un id que no es un UUID (por ejemplo /ofertas/abc) no es un error del servidor:
    // la oferta simplemente no existe.
    if (error.code === "22P02") return null;
    throw new Error(`No se pudo cargar la oferta: ${error.message}`);
  }
  return data;
}

/** Datos que se escriben al crear o editar una oferta (el resto lo pone la base de datos). */
export type OfferInput = Pick<
  Offer,
  "title" | "company" | "location" | "modality" | "summary" | "description" | "requirements"
>;

/** Ofertas publicadas por un usuario (abiertas y retiradas), las más recientes primero. */
export async function listOffersByOwner(ownerId: string): Promise<Offer[]> {
  const { data, error } = await supabase
    .from("offers")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar tus ofertas: ${error.message}`);
  return data;
}

/** Crea la oferta y devuelve su id. */
export async function createOffer(ownerId: string, input: OfferInput): Promise<string> {
  const { data, error } = await supabase
    .from("offers")
    .insert({ ...input, owner_id: ownerId })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo publicar la oferta: ${error.message}`);
  return data.id;
}

/** Actualiza los datos de la oferta. */
export async function updateOffer(id: string, input: OfferInput): Promise<void> {
  const { error } = await supabase
    .from("offers")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(`No se pudo actualizar la oferta: ${error.message}`);
}

/** Retira la oferta: cambia status a "withdrawn" (nunca se borra la fila). */
export async function withdrawOffer(id: string): Promise<void> {
  const { error } = await supabase
    .from("offers")
    .update({ status: "withdrawn", updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(`No se pudo retirar la oferta: ${error.message}`);
}
