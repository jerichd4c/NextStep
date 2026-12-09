import { ButtonLink } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <section className="flex flex-col items-start gap-6 py-12">
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        Muestra tu camino, encuentra el siguiente.
      </h1>
      <p className="max-w-xl text-lg text-muted">
        NextStep reúne perfiles profesionales y ofertas de empleo. Presenta tu experiencia, publica
        oportunidades y postúlate en pocos pasos.
      </p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/ofertas">Ver ofertas</ButtonLink>
        <ButtonLink href="/perfiles" variant="secondary">
          Explorar perfiles
        </ButtonLink>
      </div>
    </section>
  );
}
