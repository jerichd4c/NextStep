"use server";

import { redirect } from "next/navigation";
import { withdrawOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import type { FormState } from "@/lib/validation/form";

/** Retira una oferta (status "withdrawn"). Se usa con useActionState. */
export async function withdrawOfferAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const offerId = String(formData.get("offerId") ?? "");
  await requireUser(`/ofertas/${offerId}`);

  try {
    await withdrawOffer(offerId);
  } catch {
    return { status: "error", message: "No se pudo retirar la oferta. Intenta de nuevo." };
  }

  redirect(`/ofertas/${offerId}?retirada=1`);
}
