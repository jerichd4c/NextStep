import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { CompanyBadge } from "@/components/ui/CompanyBadge";
import { getOffer } from "@/lib/data/offers";
import { getProfile } from "@/lib/data/profiles";
import { formatDate } from "@/lib/format";
import { getCurrentUser } from "@/lib/session";
import { MODALITY_LABELS } from "@/lib/types";
import { ApplyAction } from "./_components/ApplyAction";
import { WithdrawOfferButton } from "./_components/WithdrawOfferButton";

export async function generateMetadata({ params }: PageProps<"/ofertas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const offer = await getOffer(id);
  return { title: offer?.title ?? "Oferta no encontrada" };
}

// SSR por solicitud: getOffer lee de Supabase sin caché, así que el HTML que envía
// el servidor ya trae el título y la descripción de la oferta (requisito 13).
export default async function OfferPage({ params, searchParams }: PageProps<"/ofertas/[id]">) {
  const { id } = await params;
  const { editada, retirada } = await searchParams;
  const offer = await getOffer(id);
  if (!offer) notFound(); // muestra not-found.tsx
  const [owner, user] = await Promise.all([getProfile(offer.owner_id), getCurrentUser()]);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href="/ofertas" className="text-sm text-primary hover:underline">
        ← Volver a las ofertas
      </Link>

      {editada && user?.id === offer.owner_id && (
        <Alert variant="success">Los cambios de la oferta se guardaron.</Alert>
      )}

      {retirada && user?.id === offer.owner_id && offer.status === "withdrawn" && (
        <Alert variant="success">La oferta se retiró y ya no aparece en el listado.</Alert>
      )}

      <header className="flex flex-col gap-4 card p-6">
        <div className="flex items-start gap-4">
          <CompanyBadge company={offer.company} size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="text-2xl font-bold sm:text-3xl">{offer.title}</h1>
            <p className="text-lg font-medium text-muted">{offer.company}</p>
          </div>
        </div>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span className="rounded-full bg-surface px-2.5 py-1 font-medium">{offer.location}</span>
          <span className="rounded-full bg-primary-soft px-2.5 py-1 font-medium text-primary">
            {MODALITY_LABELS[offer.modality]}
          </span>
          <span>
            Publicada el <time dateTime={offer.created_at}>{formatDate(offer.created_at)}</time>
          </span>
        </p>
        {offer.status === "withdrawn" ? (
          <Alert variant="info" title="Oferta retirada">
            Esta oferta ya no recibe postulaciones.
          </Alert>
        ) : (
          <ApplyAction offer={offer} user={user} />
        )}
        {user?.id === offer.owner_id && offer.status === "open" && (
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/ofertas/${offer.id}/editar`} variant="secondary">
              Editar oferta
            </ButtonLink>
            <WithdrawOfferButton offerId={offer.id} />
          </div>
        )}
      </header>

      <section aria-labelledby="offer-description" className="flex flex-col gap-2 card p-6">
        <h2 id="offer-description" className="text-xl font-semibold">
          Descripción
        </h2>
        <p className="whitespace-pre-line">{offer.description}</p>
      </section>

      {offer.requirements.length > 0 && (
        <section aria-labelledby="offer-requirements" className="flex flex-col gap-2 card p-6">
          <h2 id="offer-requirements" className="text-xl font-semibold">
            Requisitos
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            {offer.requirements.map((requirement) => (
              <li key={requirement}>{requirement}</li>
            ))}
          </ul>
        </section>
      )}

      {owner && (
        <section aria-labelledby="offer-owner" className="flex flex-col gap-3">
          <h2 id="offer-owner" className="text-xl font-semibold">
            Publicada por
          </h2>
          <Link
            href={`/perfiles/${owner.id}`}
            className="flex card-link items-center gap-3 self-start card p-3"
          >
            <Avatar src={owner.photo_url} name={owner.name} size={48} />
            <span className="flex flex-col">
              <span className="font-semibold">{owner.name}</span>
              <span className="text-sm text-muted">{owner.headline}</span>
            </span>
          </Link>
        </section>
      )}
    </article>
  );
}
