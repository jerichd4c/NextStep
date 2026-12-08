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
export async function listOffers({ location, modality }: OfferFilters = {}): Promise<Offer[]> {
  let query = supabase.from("offers").select("*").eq("status", "open");
  if (location) query = query.eq("location", location);
  if (modality) query = query.eq("modality", modality);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar las ofertas: ${error.message}`);
  return data;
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
