"use server";

import { redirect } from "next/navigation";
import { getOffer, withdrawOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import type { FormState } from "@/lib/validation/form";

/** Retira una oferta (status "withdrawn"). Se usa con useActionState. */
export async function withdrawOfferAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const offerId = String(formData.get("offerId") ?? "");
  const user = await requireUser(`/ofertas/${offerId}`);

  try {
    // Solo el dueño puede retirar: se comprueba aquí, no solo ocultando el botón
    const offer = await getOffer(offerId);
    if (!offer || offer.owner_id !== user.id) {
      return { status: "error", message: "Solo quien publicó esta oferta puede retirarla." };
    }
    if (offer.status !== "open") {
      return { status: "error", message: "Esta oferta ya estaba retirada." };
    }
    await withdrawOffer(offerId);
  } catch {
    return { status: "error", message: "No se pudo retirar la oferta. Intenta de nuevo." };
  }

  redirect(`/ofertas/${offerId}?retirada=1`);
}
