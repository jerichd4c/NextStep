"use server";

import { redirect } from "next/navigation";
import { updateProfile } from "@/lib/data/profiles";
import { requireUser } from "@/lib/session";
import { formValues, type FormState } from "@/lib/validation/form";
import { PROFILE_FIELDS, profileSchema, profileValidationError } from "@/lib/validation/profile";

// Valida y guarda los cambios del perfil del usuario activo
export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser("/perfil/editar");
  const values = formValues(formData, [...PROFILE_FIELDS]);

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return profileValidationError(parsed.error, values);

  try {
    await updateProfile(user.id, parsed.data);
  } catch {
    return {
      status: "error",
      message: "No se pudieron guardar los cambios. Intenta de nuevo.",
      values,
    };
  }

  // redirect lanza una excepción especial de Next.js, por eso va fuera del try
  redirect(`/perfiles/${user.id}?editado=1`);
}
