import type { Metadata } from "next";
import Link from "next/link";
import { getOffer } from "@/lib/data/offers";

export const metadata: Metadata = { title: "Oferta" };

// SSR por solicitud: getOffer lee de Supabase sin caché, así que el HTML que envía
// el servidor ya trae el título y la descripción de la oferta (requisito 13).
export default async function OfferPage({ params }: PageProps<"/ofertas/[id]">) {
  const { id } = await params;
  const offer = await getOffer(id);
  if (!offer) return null;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href="/ofertas" className="text-sm text-primary hover:underline">
        ← Volver a las ofertas
      </Link>

      <h1 className="text-3xl font-bold">{offer.title}</h1>

      <section aria-labelledby="offer-description" className="flex flex-col gap-2">
        <h2 id="offer-description" className="text-xl font-semibold">
          Descripción
        </h2>
        <p className="whitespace-pre-line">{offer.description}</p>
      </section>
    </article>
  );
}
