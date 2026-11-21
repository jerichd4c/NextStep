"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";

type NavLinkProps = {
  href: string;
  children: ReactNode;
  /** Si es true, solo se marca activo en la ruta exacta (no en sus subrutas). */
  exact?: boolean;
};

const linkClasses =
  "rounded-md px-3 py-2 text-sm font-medium text-muted hover:bg-surface hover:text-foreground aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary";

/**
 * Enlace de la barra de navegación. Marca la página actual con aria-current.
 *
 * usePathname() lee la URL, y con Cache Components eso tiene que estar dentro
 * de un <Suspense> (si no, falla el build en las rutas dinámicas como /ofertas/[id]).
 * Mientras tanto se muestra el mismo enlace sin marcar.
 */
export function NavLink(props: NavLinkProps) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className={linkClasses}>
          {props.children}
        </Link>
      }
    >
      <ActiveNavLink {...props} />
    </Suspense>
  );
}

function ActiveNavLink({ href, children, exact = false }: NavLinkProps) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={linkClasses}>
      {children}
    </Link>
  );
}
