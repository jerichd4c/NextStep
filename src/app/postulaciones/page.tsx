import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { listApplicationsByUser } from "@/lib/data/applications";
import { formatDate, formatFileSize } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { ALLOWED_FILE_TYPES, isAllowedFileType } from "@/lib/validation/application";

export const metadata: Metadata = { title: "Mis postulaciones" };

export default async function ApplicationsPage({ searchParams }: PageProps<"/postulaciones">) {
  const user = await requireUser("/postulaciones");
  const { enviada } = await searchParams;
  const applications = await listApplicationsByUser(user.id);

  // Solo se confirma si el id de la URL es de una postulación de este usuario
  const sent = applications.find((application) => application.id === enviada);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">Mis postulaciones</h1>
        <p className="text-muted">Las ofertas a las que te postulaste y el archivo que enviaste.</p>
      </div>

      {sent && (
        <Alert variant="success" title="Postulación enviada">
          Tu postulación a {sent.offer.title} en {sent.offer.company} se envió correctamente.
        </Alert>
      )}

      {applications.length === 0 ? (
        <EmptyState
          title="Aún no te has postulado"
          description="Cuando te postules a una oferta, la verás aquí con el archivo que adjuntaste."
          action={<ButtonLink href="/ofertas">Ver ofertas</ButtonLink>}
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {applications.map((application) => (
            <li key={application.id}>
              <article className="flex flex-col gap-3 card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold">
                      <Link href={`/ofertas/${application.offer.id}`} className="hover:underline">
                        {application.offer.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted">
                      {application.offer.company} · {application.offer.location}
                    </p>
                  </div>
                  {application.offer.status === "withdrawn" && (
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                      Oferta retirada
                    </span>
                  )}
                </div>

                <p className="line-clamp-3 text-sm whitespace-pre-line">{application.message}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                  <a
                    href={`/postulaciones/${application.id}/archivo`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    {application.file_name}
                    <span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                  <span className="text-muted">
                    {fileLabel(application.file_type)} · {formatFileSize(application.file_size)} ·
                    Enviada el {formatDate(application.created_at)}
                  </span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function fileLabel(type: string): string {
  return isAllowedFileType(type) ? ALLOWED_FILE_TYPES[type] : "Archivo";
}
