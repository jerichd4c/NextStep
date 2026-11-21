import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { signOut } from "@/lib/session-actions";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { NavLink } from "./NavLink";

/**
 * Parte de la barra que depende de la sesión (requisito 1): cambia las acciones
 * disponibles según haya o no un usuario activo.
 * Lee la cookie, por eso en el layout va dentro de un <Suspense>.
 */

export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <ButtonLink href="/login" variant="primary">
        Iniciar sesión
      </ButtonLink>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <NavLink href="/ofertas/nueva" exact>
        Publicar oferta
      </NavLink>
      <NavLink href="/postulaciones">Mis postulaciones</NavLink>
      <Link
        href={`/perfiles/${user.id}`}
        className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium hover:bg-surface"
      >
        <Avatar src={user.photo_url} name={user.name} size={32} />
        <span>{user.name}</span>
      </Link>
      <form action={signOut}>
        <Button type="submit" variant="ghost">
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}

/** Lo que se ve mientras se lee la sesión. Ocupa el mismo espacio para que la barra no salte. */
export function UserMenuFallback() {
  return <div className="h-10 w-40 animate-pulse rounded-md bg-surface" aria-hidden="true" />;
}
