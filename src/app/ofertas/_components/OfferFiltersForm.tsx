import { Button, ButtonLink } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import type { OfferFilters } from "@/lib/data/offers";
import { MODALITY_LABELS } from "@/lib/types";

type OfferFiltersFormProps = {
  filters: OfferFilters;
  locations: string[];
};

const modalityOptions = Object.entries(MODALITY_LABELS).map(([value, label]) => ({ value, label }));

/**
 * Formulario GET: al enviarlo, los filtros quedan en la URL (/ofertas?q=…&location=…)
 * y la página vuelve a generarse en el servidor. Funciona incluso sin JavaScript.
 */
export function OfferFiltersForm({ filters, locations }: OfferFiltersFormProps) {
  const hasFilters = Boolean(filters.q || filters.location || filters.modality);

  return (
    <form
      method="get"
      action="/ofertas"
      role="search"
      aria-label="Buscar ofertas"
      className="grid gap-4 rounded-lg border border-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end"
    >
      <TextField
        label="Buscar"
        name="q"
        type="search"
        placeholder="Puesto, empresa o palabra clave"
        defaultValue={filters.q ?? ""}
      />
      <SelectField
        label="Ubicación"
        name="location"
        placeholder="Todas"
        options={locations.map((location) => ({ value: location, label: location }))}
        defaultValue={filters.location ?? ""}
      />
      <SelectField
        label="Modalidad"
        name="modality"
        placeholder="Todas"
        options={modalityOptions}
        defaultValue={filters.modality ?? ""}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Buscar</Button>
        {hasFilters && (
          <ButtonLink href="/ofertas" variant="secondary">
            Limpiar filtros
          </ButtonLink>
        )}
      </div>
    </form>
  );
}
