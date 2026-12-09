import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ProfileEditForm } from "./_components/ProfileEditForm";

export const metadata: Metadata = { title: "Editar perfil" };

// Carga el perfil del usuario activo en el servidor para editarlo
export default async function EditProfilePage() {
  const user = await requireUser("/perfil/editar");

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        href={`/perfiles/${user.id}`}
        className="self-start text-sm text-primary hover:underline"
      >
        ← Volver al perfil
      </Link>

      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">Editar perfil</h1>
        <p className="text-sm text-muted">
          Actualiza tu información pública para que se refleje en tu perfil profesional.
        </p>
      </div>

      <ProfileEditForm profile={user} />
    </section>
  );
}
