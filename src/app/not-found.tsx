import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="flex flex-col items-start gap-4 py-12">
      <h1 className="text-3xl font-bold">Página no encontrada</h1>
      <p className="text-muted">La página que buscas no existe o fue retirada.</p>
      <ButtonLink href="/">Volver al inicio</ButtonLink>
    </section>
  );
}
