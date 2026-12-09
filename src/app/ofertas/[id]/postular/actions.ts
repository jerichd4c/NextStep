"use server";

import { redirect } from "next/navigation";
import { AlreadyAppliedError, createApplication, hasApplied } from "@/lib/data/applications";
import { removeAttachment, uploadAttachment } from "@/lib/data/attachments";
import { getOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import { applicationSchema, validateAttachment } from "@/lib/validation/application";
import { formValues, validationError, type FormState } from "@/lib/validation/form";

/** Envía la postulación con su archivo adjunto. Se usa con useActionState. */
export async function applyToOffer(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["offerId", "message"]);
  const user = await requireUser(`/ofertas/${values.offerId}/postular`);

  // Se validan el mensaje y el archivo juntos para mostrar todos los errores de una vez
  const parsed = applicationSchema.safeParse(values);
  const file = formData.get("file");
  const attachment = file instanceof File ? file : null;
  const fileError = validateAttachment(attachment);

  if (!parsed.success || fileError || !attachment) {
    const base = parsed.success ? { fieldErrors: {} } : validationError(parsed.error, values);
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors: { ...base.fieldErrors, ...(fileError ? { file: [fileError] } : {}) },
      values,
    };
  }

  let applicationId: string;
  try {
    const offer = await getOffer(values.offerId);
    if (!offer || offer.status !== "open") {
      return { status: "error", message: "Esta oferta ya no recibe postulaciones.", values };
    }
    if (offer.owner_id === user.id) {
      return { status: "error", message: "No puedes postularte a tu propia oferta.", values };
    }
    // Se revisa antes de subir el archivo para no subirlo de más.
    // Si dos envíos llegan a la vez, el unique de la base de datos frena el segundo.
    if (await hasApplied(user.id, offer.id)) {
      return { status: "error", message: "Ya te postulaste a esta oferta.", values };
    }

    const path = `${user.id}/${offer.id}/${crypto.randomUUID()}-${safeFileName(attachment.name)}`;
    await uploadAttachment(path, attachment);

    try {
      applicationId = await createApplication({
        offer_id: offer.id,
        user_id: user.id,
        message: parsed.data.message,
        file_path: path,
        file_name: attachment.name,
        file_size: attachment.size,
        file_type: attachment.type,
      });
    } catch (error) {
      // Si no se guardó la postulación, se borra el archivo para no dejarlo huérfano
      await removeAttachment(path).catch(() => {});
      throw error;
    }
  } catch (error) {
    if (error instanceof AlreadyAppliedError) {
      return { status: "error", message: error.message, values };
    }
    return {
      status: "error",
      message: "No se pudo enviar la postulación. Intenta de nuevo.",
      values,
    };
  }

  // redirect() lanza una excepción especial, por eso va fuera del try
  redirect(`/postulaciones?enviada=${applicationId}`);
}

// "Mi CV (final).pdf" -> "Mi-CV-final-.pdf": Storage no acepta tildes, espacios ni paréntesis.
// El nombre original se guarda aparte en file_name para mostrarlo tal cual.
function safeFileName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-");
}
