import Link from "next/link";
import { listOffersByOwner } from "@/lib/data/offers";
import { formatDate } from "@/lib/format";

/**
 * Ofertas publicadas por el usuario activo, abiertas y retiradas.
 * Lee de Supabase en cada solicitud, así los cambios (crear, editar, retirar)
 * se ven al volver al listado y se mantienen al recargar.
 */
export async function MyOffers({ userId }: { userId: string }) {
  const offers = await listOffersByOwner(userId);
  if (offers.length === 0) return null;

  return (
    <section aria-labelledby="my-offers" className="flex flex-col gap-3">
      <h2 id="my-offers" className="text-xl font-semibold">
        Tus ofertas publicadas
      </h2>
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-white">
        {offers.map((offer) => (
          <li key={offer.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <div className="flex flex-col">
              <Link href={`/ofertas/${offer.id}`} className="font-medium hover:underline">
                {offer.title}
              </Link>
              <span className="text-sm text-muted">
                Publicada el {formatDate(offer.created_at)}
              </span>
            </div>
            {offer.status === "withdrawn" ? (
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                Retirada
              </span>
            ) : (
              <Link
                href={`/ofertas/${offer.id}/editar`}
                className="text-sm font-medium text-primary hover:underline"
              >
                Editar
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
