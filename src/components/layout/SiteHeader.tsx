import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "./NavLink";
import { UserMenu, UserMenuFallback } from "./UserMenu";

export function SiteHeader() {
  return (
    <header className="z-40 border-b border-border-soft bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75 sm:sticky sm:top-0">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-foreground">
            <LogoMark />
            <span>
              Next<span className="text-primary">Step</span>
            </span>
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

/** Logo: escalones que suben, en un cuadro con el color principal. Decorativo. */
function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-white"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 15h4v-4h4V7h4V3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
