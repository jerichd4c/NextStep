"use server";

import { redirect } from "next/navigation";
import { getOffer, updateOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import { formValues, validationError, type FormState } from "@/lib/validation/form";
import { OFFER_FIELDS, offerSchema } from "@/lib/validation/offer";

/** Guarda los cambios de una oferta. Se usa con useActionState. */
export async function updateOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const offerId = String(formData.get("offerId") ?? "");
  const user = await requireUser(`/ofertas/${offerId}/editar`);
  const values = formValues(formData, [...OFFER_FIELDS]);

  const parsed = offerSchema.safeParse(values);
  if (!parsed.success) return validationError(parsed.error, values);

  try {
    // Solo el dueño puede editar: se comprueba aquí, no solo ocultando el botón
    const offer = await getOffer(offerId);
    if (!offer || offer.owner_id !== user.id) {
      return { status: "error", message: "Solo quien publicó esta oferta puede editarla.", values };
    }
    if (offer.status !== "open") {
      return {
        status: "error",
        message: "Esta oferta fue retirada y ya no se puede editar.",
        values,
      };
    }
    await updateOffer(offerId, parsed.data);
  } catch {
    return {
      status: "error",
      message: "No se pudieron guardar los cambios. Intenta de nuevo.",
      values,
    };
  }

  redirect(`/ofertas/${offerId}?editada=1`);
}
