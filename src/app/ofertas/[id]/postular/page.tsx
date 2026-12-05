import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { hasApplied } from "@/lib/data/applications";
import { getOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import { MODALITY_LABELS } from "@/lib/types";
import { ApplicationForm } from "./ApplicationForm";

export const metadata: Metadata = { title: "Postularme" };

export default async function ApplyPage({ params }: PageProps<"/ofertas/[id]/postular">) {
  const { id } = await params;
  const user = await requireUser(`/ofertas/${id}/postular`);
  const offer = await getOffer(id);
  if (!offer) notFound();

  // Casos en los que no se muestra el formulario
  let notice: string | null = null;
  if (offer.owner_id === user.id) {
    notice = "No puedes postularte a una oferta que publicaste tú.";
  } else if (offer.status !== "open") {
    notice = "Esta oferta fue retirada y ya no recibe postulaciones.";
  }
  const alreadyApplied = !notice && (await hasApplied(user.id, offer.id));

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href={`/ofertas/${offer.id}`} className="text-sm text-primary hover:underline">
        ← Volver a la oferta
      </Link>

      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">Postularme</h1>
        <p className="text-muted">
          {offer.title} · {offer.company} · {offer.location} · {MODALITY_LABELS[offer.modality]}
        </p>
      </div>

      {notice && <Alert variant="info">{notice}</Alert>}

      {alreadyApplied && (
        <Alert variant="info" title="Ya te postulaste a esta oferta">
          La encuentras en{" "}
          <Link href="/postulaciones" className="underline">
            Mis postulaciones
          </Link>
          .
        </Alert>
      )}

      {!notice && !alreadyApplied && <ApplicationForm offerId={offer.id} />}
    </section>
  );
}
