import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { getProfile } from "@/lib/data/profiles";
import { getCurrentUser } from "@/lib/session";
import { ProfileSections } from "./_components/ProfileSections";

// Genera el título de la pestaña con el nombre del perfil
export async function generateMetadata({ params }: PageProps<"/perfiles/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = await getProfile(id);
  return { title: profile?.name ?? "Perfil no encontrado" };
}

// Renderiza el perfil profesional público en el servidor en cada solicitud
export default async function ProfilePage({ params, searchParams }: PageProps<"/perfiles/[id]">) {
  const { id } = await params;
  const { editado } = await searchParams;
  const [profile, currentUser] = await Promise.all([getProfile(id), getCurrentUser()]);
  if (!profile) notFound();

  const isOwner = currentUser?.id === profile.id;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href="/perfiles" className="self-start text-sm text-primary hover:underline">
        ← Volver a perfiles
      </Link>

      {editado === "1" && isOwner && (
        <Alert variant="success">Los cambios de tu perfil se guardaron.</Alert>
      )}

      <header className="overflow-hidden card">
        {/* Franja decorativa de color sobre la que se apoya la foto */}
        <div aria-hidden="true" className="relative h-24 overflow-hidden bg-primary sm:h-28">
          <span className="absolute -top-16 -right-10 size-48 rounded-full bg-white/10" />
          <span className="absolute -bottom-20 left-1/3 size-40 rounded-full bg-white/5" />
        </div>
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
            <span className="relative -mt-12 inline-flex self-start rounded-full bg-white p-1 shadow-sm">
              <Avatar src={profile.photo_url} name={profile.name} size={96} />
            </span>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold sm:text-3xl">{profile.name}</h1>
              <p className="text-base text-muted">{profile.headline}</p>
              {profile.location && <p className="text-sm text-muted">{profile.location}</p>}
            </div>
          </div>
          {isOwner && (
            <ButtonLink
              href="/perfil/editar"
              variant="secondary"
              className="self-start sm:self-end"
            >
              Editar perfil
            </ButtonLink>
          )}
        </div>
      </header>

      <section aria-labelledby="about-heading" className="card p-6">
        <h2 id="about-heading" className="text-lg font-semibold">
          Presentación
        </h2>
        {profile.about.trim() ? (
          <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">{profile.about}</p>
        ) : (
          <p className="mt-3 text-sm text-muted">Sin presentación registrada.</p>
        )}
      </section>

      <ProfileSections profile={profile} />
    </article>
  );
}
