import { z } from "zod";

// Tienen que coincidir con el bucket "attachments" de supabase/schema.sql
export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_FILE_TYPES = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
} as const;

// Para el atributo accept del <input type="file">
export const FILE_ACCEPT = ".pdf,.docx";

export type AllowedFileType = keyof typeof ALLOWED_FILE_TYPES;

export function isAllowedFileType(type: string): type is AllowedFileType {
  return Object.hasOwn(ALLOWED_FILE_TYPES, type);
}

/**
 * Valida el adjunto en el cliente y en el servidor.
 * Devuelve el mensaje de error, o null si el archivo es válido.
 */
export function validateAttachment(file: File | null | undefined): string | null {
  // Si no se elige archivo, el navegador igual envía un File vacío (nombre "", tamaño 0)
  if (!file || file.size === 0) return "Adjunta tu CV en formato PDF o DOCX.";
  if (!isAllowedFileType(file.type)) return "El archivo debe ser PDF o DOCX.";
  if (file.size > MAX_FILE_SIZE) return "El archivo no puede pesar más de 2 MB.";
  return null;
}

export const applicationSchema = z.object({
  message: z
    .string()
    .trim()
    .min(30, { error: "El mensaje debe tener al menos 30 caracteres." })
    .max(1000, { error: "El mensaje no puede tener más de 1000 caracteres." }),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
