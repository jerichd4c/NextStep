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
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-white/60 px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-4.5-4.5" strokeLinecap="round" />
        </svg>
      </span>
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="max-w-md text-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
