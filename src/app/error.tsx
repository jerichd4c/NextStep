"use client"; // Los error boundaries tienen que ser Client Components

import { useEffect } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

// Se muestra cuando una página lanza un error (por ejemplo, si falla Supabase).
// Cada ruta puede tener su propio error.tsx; este es el de respaldo para toda la app.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex flex-col items-start gap-4 py-12">
      <h1 className="text-3xl font-bold">Algo salió mal</h1>
      <Alert variant="error">
        No pudimos cargar esta página. Intenta de nuevo en unos segundos.
      </Alert>
      <Button onClick={() => retry()}>Reintentar</Button>
    </section>
  );
}
