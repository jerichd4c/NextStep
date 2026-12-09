"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getProfile } from "@/lib/data/profiles";
import { SESSION_COOKIE } from "@/lib/session";
import { formValues, validationError, type FormState } from "@/lib/validation/form";

const signInSchema = z.object({
  userId: z.string().min(1, "Elige un usuario para continuar."),
  next: z.string(),
});

/** Inicia la sesión simulada con el perfil elegido. Se usa con useActionState. */
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["userId", "next"]);
  const parsed = signInSchema.safeParse(values);
  if (!parsed.success) return validationError(parsed.error, values);

  let userId: string;
  try {
    const user = await getProfile(parsed.data.userId);
    if (!user) {
      return {
        status: "error",
        message: "Revisa los campos marcados.",
        fieldErrors: { userId: ["Ese usuario no existe."] },
        values,
      };
    }
    userId = user.id;
  } catch {
    return { status: "error", message: "No se pudo iniciar sesión. Intenta de nuevo.", values };
  }

  (await cookies()).set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 días
    secure: process.env.NODE_ENV === "production",
  });

  // redirect() lanza una excepción especial, por eso va fuera del try.
  redirect(safeRedirect(parsed.data.next));
}

/** Cierra la sesión simulada. */
export async function signOut(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}

// Solo se permite volver a rutas internas ("/ofertas/123"), nunca a otro sitio.
function safeRedirect(next: string): string {
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
