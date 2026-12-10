import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { listOffers } from "@/lib/data/offers";
import { OfferCard } from "./ofertas/_components/OfferCard";

const STEPS = [
  {
    title: "Crea tu perfil",
    text: "Muestra tu experiencia, tu formación y tus habilidades en una página pública.",
  },
  {
    title: "Encuentra ofertas",
    text: "Busca por puesto o empresa y filtra por ubicación y modalidad.",
  },
  {
    title: "Postúlate",
    text: "Envía un mensaje y tu CV en PDF o DOCX, y sigue tus postulaciones en un solo lugar.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-12">
      <section className="relative overflow-hidden rounded-2xl bg-primary px-6 py-12 text-white sm:px-10 sm:py-16">
        {/* Círculos decorativos del fondo */}
        <span
          aria-hidden="true"
          className="absolute -top-24 -right-16 size-72 rounded-full bg-white/10"
        />
        <span
          aria-hidden="true"
          className="absolute right-32 -bottom-32 size-64 rounded-full bg-white/5"
        />
        <div className="relative flex max-w-2xl flex-col items-start gap-6">
          <p className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
            Perfiles profesionales y ofertas de empleo
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Muestra tu camino, encuentra el siguiente.
          </h1>
          <p className="text-lg text-white/90">
            NextStep reúne perfiles profesionales y ofertas de empleo. Presenta tu experiencia,
            publica oportunidades y postúlate en pocos pasos.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/ofertas" variant="secondary">
              Ver ofertas
            </ButtonLink>
            <Link
              href="/perfiles"
              className="inline-flex items-center justify-center rounded-md border border-white/60 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-white"
            >
              Explorar perfiles
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="flex flex-col gap-4">
        <h2 id="how-heading" className="text-2xl font-bold">
          Cómo funciona
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-2 card p-5">
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary"
              >
                {index + 1}
              </span>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="recent-heading" className="text-2xl font-bold">
            Ofertas recientes
          </h2>
          <Link href="/ofertas" className="text-sm font-medium text-primary hover:underline">
            Ver todas las ofertas →
          </Link>
        </div>
        {/* Las ofertas se leen de Supabase en cada visita; mientras llegan se ve el esqueleto. */}
        <Suspense fallback={<RecentOffersSkeleton />}>
          <RecentOffers />
        </Suspense>
      </section>
    </div>
  );
}

async function RecentOffers() {
  const offers = (await listOffers()).slice(0, 3);
  if (offers.length === 0) {
    return <p className="text-muted">Todavía no hay ofertas publicadas.</p>;
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((offer) => (
        <li key={offer.id}>
          <OfferCard offer={offer} />
        </li>
      ))}
    </ul>
  );
}

function RecentOffersSkeleton() {
  return (
    <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Cargando ofertas recientes…</span>
      {[0, 1, 2].map((n) => (
        <div
          key={n}
          aria-hidden="true"
          className="h-44 animate-pulse rounded-xl border border-border-soft bg-white/70"
        />
      ))}
    </div>
  );
}
