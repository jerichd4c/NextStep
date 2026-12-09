import { LoadingState } from "@/components/ui/Spinner";

// Estado de carga y límite Suspense requerido por Cache Components
export default function Loading() {
  return <LoadingState label="Cargando perfil…" />;
}
