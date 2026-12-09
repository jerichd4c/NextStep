"use server";

import { redirect } from "next/navigation";
import { createOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import { formValues, validationError, type FormState } from "@/lib/validation/form";
import { OFFER_FIELDS, offerSchema } from "@/lib/validation/offer";

/** Publica una oferta del usuario activo. Se usa con useActionState. */
export async function createOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/ofertas/nueva"); // siempre volver a comprobar la sesión
  const values = formValues(formData, [...OFFER_FIELDS]);

  const parsed = offerSchema.safeParse(values);
  if (!parsed.success) return validationError(parsed.error, values);

  let id: string;
  try {
    id = await createOffer(user.id, parsed.data);
  } catch {
    return { status: "error", message: "No se pudo publicar la oferta. Intenta de nuevo.", values };
  }

  redirect(`/ofertas/${id}`); // fuera del try: redirect() lanza una excepción especial
}
