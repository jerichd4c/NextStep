import Link from "next/link";
import { CompanyBadge } from "@/components/ui/CompanyBadge";
import { formatShortDate } from "@/lib/format";
import { MODALITY_LABELS, type Offer } from "@/lib/types";

type OfferCardProps = {
  offer: Pick<
    Offer,
    "id" | "title" | "company" | "location" | "modality" | "summary" | "created_at"
  >;
};

/** Tarjeta del listado: empresa, título, ubicación, modalidad, resumen y fecha. Enlaza al detalle. */
export function OfferCard({ offer }: OfferCardProps) {
  const modality = MODALITY_LABELS[offer.modality];
  // Si la ubicación es "Remoto" y la modalidad también, no se repite.
  const showLocation = offer.location.trim().toLowerCase() !== modality.toLowerCase();

  return (
    <Link href={`/ofertas/${offer.id}`} className="flex h-full card-link flex-col gap-3 card p-5">
      <div className="flex items-start gap-3">
        <CompanyBadge company={offer.company} />
        <div className="flex min-w-0 flex-col">
          <h2 className="text-lg leading-snug font-semibold">{offer.title}</h2>
          <p className="text-sm font-medium text-muted">{offer.company}</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed">{offer.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-xs font-medium">
        {showLocation && (
          <span className="rounded-full bg-surface px-2.5 py-1 text-muted">{offer.location}</span>
        )}
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-primary">{modality}</span>
        <span className="ml-auto text-muted">
          <time dateTime={offer.created_at}>Publicada el {formatShortDate(offer.created_at)}</time>
        </span>
      </div>
    </Link>
  );
}
