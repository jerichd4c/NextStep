import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { hasApplied } from "@/lib/data/applications";
import type { Offer, Profile } from "@/lib/types";

type ApplyActionProps = {
  offer: Pick<Offer, "id" | "owner_id">;
  user: Pick<Profile, "id"> | null;
};

/**
 * Acceso a la postulación según "Contratos entre módulos" (CONTRIBUTING.md):
 * - Sin sesión: lleva a /login y vuelve a esta oferta.
 * - Quien publicó la oferta no ve el botón.
 * - Si ya se postuló, se muestra "Ya te postulaste" en vez del botón.
 */
export async function ApplyAction({ offer, user }: ApplyActionProps) {
  if (!user) {
    return (
      <ButtonLink
        href={`/login?next=${encodeURIComponent(`/ofertas/${offer.id}`)}`}
        className="self-start"
      >
        Postularme
      </ButtonLink>
    );
  }

  if (offer.owner_id === user.id) return null;

  if (await hasApplied(user.id, offer.id)) {
    return (
      <p className="self-start rounded-md bg-surface px-4 py-2 text-sm font-medium">
        Ya te postulaste.{" "}
        <Link href="/postulaciones" className="text-primary hover:underline">
          Ver mis postulaciones
        </Link>
      </p>
    );
  }

  return (
    <ButtonLink href={`/ofertas/${offer.id}/postular`} className="self-start">
      Postularme
    </ButtonLink>
  );
}
