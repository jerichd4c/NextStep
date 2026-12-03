import "server-only";
import { supabase } from "@/lib/supabase/server";

// Bucket privado creado en supabase/schema.sql (PDF o Word, hasta 2 MB).
const BUCKET = "attachments";

/** Sube un archivo al bucket. Falla si ya existe un archivo en esa ruta. */
export async function uploadAttachment(path: string, file: File): Promise<void> {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`No se pudo subir el archivo: ${error.message}`);
}

/** Borra un archivo del bucket. */
export async function removeAttachment(path: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw new Error(`No se pudo borrar el archivo: ${error.message}`);
}

/**
 * Devuelve un enlace temporal (60 segundos) para abrir un archivo.
 * El bucket es privado: sin este enlace firmado nadie puede descargarlo.
 */
export async function getAttachmentUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60);
  if (error) throw new Error(`No se pudo abrir el archivo: ${error.message}`);
  return data.signedUrl;
}
