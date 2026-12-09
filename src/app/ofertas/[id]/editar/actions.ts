"use server";

import { redirect } from "next/navigation";
import { updateOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import { formValues, validationError, type FormState } from "@/lib/validation/form";
import { OFFER_FIELDS, offerSchema } from "@/lib/validation/offer";

/** Guarda los cambios de una oferta. Se usa con useActionState. */
export async function updateOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const offerId = String(formData.get("offerId") ?? "");
  await requireUser(`/ofertas/${offerId}/editar`);
  const values = formValues(formData, [...OFFER_FIELDS]);

  const parsed = offerSchema.safeParse(values);
  if (!parsed.success) return validationError(parsed.error, values);

  try {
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
