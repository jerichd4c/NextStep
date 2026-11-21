import { z } from "zod";

/**
 * Estado que devuelven las Server Actions de formularios y que lee useActionState.
 *
 * - status: "idle" antes de enviar, "error" si algo falló, "success" si terminó bien.
 * - message: mensaje general (se muestra con <Alert>).
 * - fieldErrors: errores por campo; se pasan al prop `error` de TextField, SelectField, etc.
 * - values: lo que escribió el usuario. React vacía el formulario después de cada envío,
 *   así que se devuelve para volver a ponerlo como defaultValue cuando hay errores.
 */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

/** Convierte un error de Zod en un FormState con los errores de cada campo. */
export function validationError(error: z.ZodError, values?: Record<string, string>): FormState {
  return {
    status: "error",
    message: "Revisa los campos marcados.",
    fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[] | undefined>,
    values,
  };
}

/** Lee los campos de texto de un FormData como un objeto { nombre: valor }. */
export function formValues(formData: FormData, names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? "").trim()]));
}
