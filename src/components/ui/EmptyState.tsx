import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description?: string;
  /** Acción opcional, por ejemplo un ButtonLink a "Publicar oferta". */
  action?: ReactNode;
};

/** Ausencia de resultados: "No hay ofertas que coincidan", "Aún no te has postulado", etc. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="max-w-md text-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
