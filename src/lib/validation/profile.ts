import { z } from "zod";
import type { FormState } from "@/lib/validation/form";

export const PROFILE_FIELDS = [
  "name",
  "photo_url",
  "headline",
  "location",
  "about",
  "skills",
  "experience",
  "education",
] as const;

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

// Verifica que una URL externa use protocolo http o https
function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const requiredMonthSchema = z
  .string()
  .trim()
  .regex(MONTH_PATTERN, { error: "Elige una fecha de inicio válida (AAAA-MM)." });

const optionalMonthSchema = z
  .union([z.string(), z.null()])
  .transform((value) => {
    const trimmed = typeof value === "string" ? value.trim() : "";
    return trimmed || null;
  })
  .refine((value) => value === null || MONTH_PATTERN.test(value), {
    error: "La fecha de fin debe tener formato AAAA-MM.",
  });

export const experienceItemSchema = z
  .object({
    role: z
      .string()
      .trim()
      .min(2, { error: "Escribe el cargo (mínimo 2 caracteres)." })
      .max(100, { error: "El cargo no puede tener más de 100 caracteres." }),
    company: z
      .string()
      .trim()
      .min(2, { error: "Escribe la empresa (mínimo 2 caracteres)." })
      .max(100, { error: "La empresa no puede tener más de 100 caracteres." }),
    start: requiredMonthSchema,
    end: optionalMonthSchema,
    description: z
      .string()
      .trim()
      .max(600, { error: "La descripción no puede tener más de 600 caracteres." }),
  })
  .refine((item) => !item.end || item.end >= item.start, {
    error: "La fecha de fin no puede ser anterior al inicio.",
    path: ["end"],
  });

export const educationItemSchema = z
  .object({
    degree: z
      .string()
      .trim()
      .min(2, { error: "Escribe el título o carrera (mínimo 2 caracteres)." })
      .max(120, { error: "El título no puede tener más de 120 caracteres." }),
    institution: z
      .string()
      .trim()
      .min(2, { error: "Escribe la institución (mínimo 2 caracteres)." })
      .max(120, { error: "La institución no puede tener más de 120 caracteres." }),
    start: requiredMonthSchema,
    end: optionalMonthSchema,
  })
  .refine((item) => !item.end || item.end >= item.start, {
    error: "La fecha de fin no puede ser anterior al inicio.",
    path: ["end"],
  });

// Convierte una cadena JSON del formulario en un arreglo validado por Zod
function jsonArraySchema<T extends z.ZodTypeAny>(itemSchema: T, maxItems: number, label: string) {
  return z
    .string()
    .transform((raw, ctx) => {
      try {
        const parsed: unknown = JSON.parse(raw || "[]");
        if (!Array.isArray(parsed)) {
          ctx.addIssue({ code: "custom", message: `Formato inválido en ${label}.` });
          return z.NEVER;
        }
        return parsed;
      } catch {
        ctx.addIssue({ code: "custom", message: `Formato inválido en ${label}.` });
        return z.NEVER;
      }
    })
    .pipe(
      z
        .array(itemSchema)
        .max(maxItems, { error: `Puedes registrar hasta ${maxItems} elementos en ${label}.` }),
    );
}

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "El nombre debe tener al menos 2 caracteres." })
    .max(100, { error: "El nombre no puede tener más de 100 caracteres." }),
  photo_url: z
    .string()
    .trim()
    .max(500, { error: "La URL de la foto no puede tener más de 500 caracteres." })
    .transform((value) => value || null)
    .refine((value) => value === null || isValidHttpUrl(value), {
      error: "Ingresa una URL válida que empiece con http:// o https://.",
    }),
  headline: z
    .string()
    .trim()
    .min(2, { error: "El titular debe tener al menos 2 caracteres." })
    .max(120, { error: "El titular no puede tener más de 120 caracteres." }),
  location: z
    .string()
    .trim()
    .max(80, { error: "La ubicación no puede tener más de 80 caracteres." })
    .transform((value) => value || null),
  about: z
    .string()
    .trim()
    .max(1500, { error: "La presentación no puede tener más de 1500 caracteres." }),
  skills: z
    .string()
    .transform((value) => {
      const items = value
        .split(/[,\n]+/)
        .map((skill) => skill.trim())
        .filter(Boolean);
      return [...new Set(items)];
    })
    .pipe(
      z
        .array(z.string().max(50, { error: "Cada habilidad puede tener hasta 50 caracteres." }))
        .max(30, { error: "Puedes agregar hasta 30 habilidades." }),
    ),
  experience: jsonArraySchema(experienceItemSchema, 20, "experiencia"),
  education: jsonArraySchema(educationItemSchema, 20, "formación"),
});

export type ProfileFormInput = z.infer<typeof profileSchema>;

// Mapea rutas de error anidadas (ej. "experience.0.role") para mostrarlas junto a cada campo
export function profileValidationError(
  error: z.ZodError,
  values: Record<string, string>,
): FormState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!key) continue;
    fieldErrors[key] ??= [];
    fieldErrors[key].push(issue.message);
  }
  return {
    status: "error",
    message: "Revisa los campos marcados.",
    fieldErrors,
    values,
  };
}

// Recupera un arreglo JSON desde FormState.values tras un error de validación
export function parseProfileList<T>(raw: string | undefined, fallback: T[]): T[] {
  if (raw === undefined) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}
