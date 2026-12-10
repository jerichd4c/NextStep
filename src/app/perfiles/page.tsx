import type { Metadata } from "next";
import Link from "next/link";
import { listProfiles } from "@/lib/data/profiles";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Perfiles" };

// Página de referencia para SSR por solicitud:
// - Es un Server Component async que lee de Supabase con una función de lib/data.
// - Esa lectura no tiene caché, así que Next genera el HTML en el servidor en cada solicitud.
// - loading.tsx (en esta misma carpeta) es el <Suspense> que pide Cache Components
//   y además cubre el estado de carga (requisito 14).
// - Si Supabase falla, listProfiles lanza un error y lo muestra error.tsx.
export default async function ProfilesPage() {
  const profiles = await listProfiles();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">Perfiles</h1>
        <p className="text-muted">Conoce a las personas de la comunidad y su trayectoria.</p>
      </div>

      {profiles.length === 0 ? (
        <EmptyState
          title="Todavía no hay perfiles"
          description="Cuando alguien cree su perfil aparecerá aquí."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => (
            <li key={profile.id}>
              <Link
                href={`/perfiles/${profile.id}`}
                className="flex h-full card-link gap-4 card p-5"
              >
                <Avatar src={profile.photo_url} name={profile.name} size={56} />
                <div className="flex flex-col gap-1">
                  <h2 className="font-semibold">{profile.name}</h2>
                  <p className="text-sm text-muted">{profile.headline}</p>
                  {profile.location && <p className="text-sm text-muted">{profile.location}</p>}
                  {profile.skills.length > 0 && (
                    <ul aria-label="Habilidades" className="mt-2 flex flex-wrap gap-1.5">
                      {profile.skills.slice(0, 4).map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
