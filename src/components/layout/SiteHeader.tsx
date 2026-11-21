import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "./NavLink";
import { UserMenu, UserMenuFallback } from "./UserMenu";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="text-lg font-bold text-primary">
            NextStep
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap items-center gap-1">
            <NavLink href="/ofertas" exact>
              Ofertas
            </NavLink>
            <NavLink href="/perfiles">Perfiles</NavLink>
          </nav>
        </div>
        <Suspense fallback={<UserMenuFallback />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
