import { LoadingState } from "@/components/ui/Spinner";

// Estado de carga y límite Suspense para la edición de perfil
export default function Loading() {
  return <LoadingState label="Cargando editor de perfil…" />;
}
