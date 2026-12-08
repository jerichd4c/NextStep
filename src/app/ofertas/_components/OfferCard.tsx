import Link from "next/link";
import { MODALITY_LABELS, type Offer } from "@/lib/types";

type OfferCardProps = {
  offer: Pick<Offer, "id" | "title" | "company" | "location" | "modality" | "summary">;
};

/** Tarjeta del listado: título, empresa, ubicación, modalidad y resumen. Enlaza al detalle. */
export function OfferCard({ offer }: OfferCardProps) {
  return (
    <Link
      href={`/ofertas/${offer.id}`}
      className="flex h-full flex-col gap-2 rounded-lg border border-border p-4 hover:border-primary"
    >
      <h2 className="text-lg font-semibold">{offer.title}</h2>
      <p className="font-medium">{offer.company}</p>
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>{offer.location}</span>
        <span aria-hidden="true">·</span>
        <span className="rounded-full border border-border px-2 py-0.5">
          {MODALITY_LABELS[offer.modality]}
        </span>
      </p>
      <p className="text-sm">{offer.summary}</p>
    </Link>
  );
}
