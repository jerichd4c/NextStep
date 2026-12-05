import { NextResponse, type NextRequest } from "next/server";
import { getApplication } from "@/lib/data/applications";
import { getAttachmentUrl } from "@/lib/data/attachments";
import { requireUser } from "@/lib/session";

/**
 * Abre el archivo de una postulación (requisito 9).
 * El bucket es privado: se genera un enlace firmado en cada clic y se redirige a él.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/postulaciones/[id]/archivo">) {
  const { id } = await ctx.params;
  const user = await requireUser("/postulaciones");

  const application = await getApplication(id);
  // La misma respuesta si no existe o si es de otra persona:
  // así no se puede adivinar qué ids existen
  if (!application || application.user_id !== user.id) {
    return new NextResponse("Archivo no encontrado.", { status: 404 });
  }

  const url = await getAttachmentUrl(application.file_path);
  return NextResponse.redirect(url);
}
