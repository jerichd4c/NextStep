import type { Metadata } from "next";
import { listOffers } from "@/lib/data/offers";
import { OfferCard } from "./_components/OfferCard";

export const metadata: Metadata = { title: "Ofertas" };

// SSR por solicitud: listOffers lee de Supabase sin caché, así que el HTML
// se genera en el servidor en cada visita. loading.tsx cubre el estado de carga.
export default async function OffersPage() {
  const offers = await listOffers();

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Ofertas</h1>

      <ul className="grid gap-4 sm:grid-cols-2">
        {offers.map((offer) => (
          <li key={offer.id}>
            <OfferCard offer={offer} />
          </li>
        ))}
      </ul>
    </section>
  );
}
