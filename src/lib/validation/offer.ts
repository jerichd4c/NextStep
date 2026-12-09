import { z } from "zod";

/** Campos del formulario de ofertas (crear y editar). */
export const OFFER_FIELDS = [
  "title",
  "company",
  "location",
  "modality",
  "summary",
  "description",
  "requirements",
] as const;

export const offerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, { error: "El título debe tener al menos 5 caracteres." })
    .max(100, { error: "El título no puede tener más de 100 caracteres." }),
  company: z
    .string()
    .trim()
    .min(2, { error: "Escribe el nombre de la empresa o responsable." })
    .max(100, { error: "La empresa no puede tener más de 100 caracteres." }),
  location: z
    .string()
    .trim()
    .min(2, { error: "Escribe la ubicación (por ejemplo, Caracas)." })
    .max(80, { error: "La ubicación no puede tener más de 80 caracteres." }),
  modality: z.enum(["onsite", "remote", "hybrid"], { error: "Elige una modalidad." }),
  summary: z
    .string()
    .trim()
    .min(20, { error: "El resumen debe tener al menos 20 caracteres." })
    .max(160, { error: "El resumen no puede tener más de 160 caracteres." }),
  description: z
    .string()
    .trim()
    .min(50, { error: "La descripción debe tener al menos 50 caracteres." })
    .max(3000, { error: "La descripción no puede tener más de 3000 caracteres." }),
  // Un requisito por línea en un <textarea> -> arreglo de textos
  requirements: z
    .string()
    .transform((value) =>
      value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .pipe(
      z
        .array(z.string().max(200, { error: "Cada requisito puede tener hasta 200 caracteres." }))
        .min(1, { error: "Agrega al menos un requisito (uno por línea)." })
        .max(15, { error: "Puedes agregar hasta 15 requisitos." }),
    ),
});

export type OfferFormInput = z.infer<typeof offerSchema>;
