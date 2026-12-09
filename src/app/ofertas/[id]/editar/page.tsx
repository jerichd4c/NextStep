import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { getOffer } from "@/lib/data/offers";
import { requireUser } from "@/lib/session";
import { OfferForm } from "../../_components/OfferForm";
import { updateOfferAction } from "./actions";

export const metadata: Metadata = { title: "Editar oferta" };

export default async function EditOfferPage({ params }: PageProps<"/ofertas/[id]/editar">) {
  const { id } = await params;
  const user = await requireUser(`/ofertas/${id}/editar`);
  const offer = await getOffer(id);
  if (!offer) notFound();

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href={`/ofertas/${offer.id}`} className="text-sm text-primary hover:underline">
        ← Volver a la oferta
      </Link>
      <h1 className="text-3xl font-bold">Editar oferta</h1>

      {offer.owner_id !== user.id ? (
        <Alert variant="info">Solo quien publicó esta oferta puede editarla.</Alert>
      ) : offer.status === "withdrawn" ? (
        <Alert variant="info">Esta oferta fue retirada y ya no se puede editar.</Alert>
      ) : (
        <OfferForm
          action={updateOfferAction}
          hidden={{ offerId: offer.id }}
          defaults={{
            title: offer.title,
            company: offer.company,
            location: offer.location,
            modality: offer.modality,
            summary: offer.summary,
            description: offer.description,
            requirements: offer.requirements.join("\n"),
          }}
          submitLabel="Guardar cambios"
        />
      )}
    </section>
  );
}
