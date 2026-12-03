import "server-only";
import { supabase } from "@/lib/supabase/server";
import type { Offer } from "@/lib/types";

// Gianpaolo agrega aquí el resto de funciones de ofertas (listOffers, createOffer, etc.).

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
