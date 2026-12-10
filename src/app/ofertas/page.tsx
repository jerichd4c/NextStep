import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { listOfferLocations, listOffers, type OfferFilters } from "@/lib/data/offers";
import { getCurrentUser } from "@/lib/session";
import { MODALITY_LABELS, type Modality } from "@/lib/types";
import { OfferCard } from "./_components/OfferCard";
import { MyOffers } from "./_components/MyOffers";
import { OfferFiltersForm } from "./_components/OfferFiltersForm";

export const metadata: Metadata = { title: "Ofertas" };

// SSR por solicitud: listOffers lee de Supabase sin caché, así que el HTML
// se genera en el servidor en cada visita. loading.tsx cubre el estado de carga.
export default async function OffersPage({ searchParams }: PageProps<"/ofertas">) {
  const filters = parseFilters(await searchParams);
  const hasFilters = Boolean(filters.q || filters.location || filters.modality);
  const [offers, locations, user] = await Promise.all([
    listOffers(filters),
    listOfferLocations(),
    getCurrentUser(),
  ]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Ofertas</h1>
          <p className="text-muted">Encuentra tu próximo empleo y postúlate en pocos pasos.</p>
        </div>
        <ButtonLink href="/ofertas/nueva">Publicar oferta</ButtonLink>
      </div>

      {/*
        key: "Limpiar filtros" y atrás/adelante navegan del lado del cliente y React
        reutiliza el formulario, pero un select no aplica un defaultValue nuevo.
        Al cambiar la key con los filtros, el formulario se vuelve a crear con los
        valores de la URL.
      */}
      <OfferFiltersForm
        key={`${filters.q ?? ""}|${filters.location ?? ""}|${filters.modality ?? ""}`}
        filters={filters}
        locations={locations}
      />

      {offers.length > 0 && (
        <p role="status" className="text-sm text-muted">
          {resultsLabel(offers.length, hasFilters)}
        </p>
      )}

      {offers.length === 0 && hasFilters ? (
        <EmptyState
          title="No hay ofertas que coincidan con tu búsqueda"
          description="Prueba con otras palabras o quita algún filtro."
          action={
            <ButtonLink href="/ofertas" variant="secondary">
              Ver todas las ofertas
            </ButtonLink>
          }
        />
      ) : offers.length === 0 ? (
        <EmptyState
          title="Todavía no hay ofertas"
          description="Cuando alguien publique una oferta de empleo aparecerá aquí."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {offers.map((offer) => (
            <li key={offer.id}>
              <OfferCard offer={offer} />
            </li>
          ))}
        </ul>
      )}

      {user && <MyOffers userId={user.id} />}
    </section>
  );
}

type SearchParams = Awaited<PageProps<"/ofertas">["searchParams"]>;

// Los filtros vienen en la URL (/ofertas?q=react&modality=remote), así el listado
// filtrado también se genera en el servidor y la URL se puede compartir.
function parseFilters(params: SearchParams): OfferFilters {
  const q = firstValue(params.q);
  const location = firstValue(params.location);
  const modality = firstValue(params.modality);
  return {
    q: q || undefined,
    location: location || undefined,
    modality: isModality(modality) ? modality : undefined,
  };
}

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function isModality(value: string): value is Modality {
  return Object.hasOwn(MODALITY_LABELS, value);
}

// "1 oferta disponible", "3 ofertas encontradas"…
function resultsLabel(count: number, hasFilters: boolean): string {
  const noun = count === 1 ? "oferta" : "ofertas";
  const verb = hasFilters
    ? count === 1
      ? "encontrada"
      : "encontradas"
    : count === 1
      ? "disponible"
      : "disponibles";
  return `${count} ${noun} ${verb}`;
}
