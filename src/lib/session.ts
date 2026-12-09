import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/data/profiles";
import type { Profile } from "@/lib/types";

// Sesión simulada: la cookie solo guarda el id del perfil activo.
// No es un mecanismo de seguridad (lo pide así el enunciado).
export const SESSION_COOKIE = "nextstep_user";

/**
 * Devuelve el usuario activo, o null si no hay sesión.
 *
 * Lee una cookie, así que con Cache Components solo puede usarse dentro de un
 * <Suspense> o en una página que tenga loading.tsx.
 * `cache` evita repetir la consulta si se llama varias veces en la misma solicitud.
 */
export const getCurrentUser = cache(async (): Promise<Profile | null> => {
  const userId = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!userId) return null;
  return getProfile(userId);
});

/**
 * Igual que getCurrentUser, pero si no hay sesión redirige a /login.
 * `returnTo` es la ruta a la que se vuelve después de iniciar sesión.
 */
export async function requireUser(returnTo?: string): Promise<Profile> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : "/login");
  }
  return user;
}
