import type { Metadata } from "next";
import { listProfiles } from "@/lib/data/profiles";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Iniciar sesión" };

// Página de referencia: Server Component que carga datos y se los pasa a un
// formulario de cliente (LoginForm) que usa una Server Action.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const profiles = await listProfiles();

  return (
    <section className="mx-auto flex max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Iniciar sesión</h1>
        <p className="text-muted">
          El inicio de sesión es una simulación: elige una persona de demostración. No se piden
          contraseñas ni datos reales.
        </p>
      </div>
      <LoginForm
        users={profiles.map((profile) => ({
          value: profile.id,
          label: `${profile.name} · ${profile.headline}`,
        }))}
        next={typeof next === "string" ? next : ""}
      />
    </section>
  );
}
