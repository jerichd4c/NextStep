import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { OfferForm } from "../_components/OfferForm";
import { createOfferAction } from "./actions";

export const metadata: Metadata = { title: "Publicar oferta" };

export default async function NewOfferPage() {
  await requireUser("/ofertas/nueva");

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link href="/ofertas" className="text-sm text-primary hover:underline">
        ← Volver a las ofertas
      </Link>
      <h1 className="text-3xl font-bold">Publicar oferta</h1>
      <OfferForm action={createOfferAction} submitLabel="Publicar oferta" />
    </section>
  );
}
