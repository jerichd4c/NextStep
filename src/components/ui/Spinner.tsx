type SpinnerProps = { size?: "sm" | "md" };

/** Círculo girando. Es decorativo: el texto de carga lo pone quien lo usa. */
export function Spinner({ size = "md" }: SpinnerProps) {
  const sizeClasses = size === "sm" ? "size-4 border-2" : "size-8 border-[3px]";
  return (
    <span
      aria-hidden="true"
      className={`inline-block animate-spin rounded-full border-current border-r-transparent ${sizeClasses}`}
    />
  );
}

/** Estado de carga de una página o sección. Úsalo en los loading.tsx. */
export function LoadingState({ label = "Cargando…" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-muted">
      <Spinner />
      <p>{label}</p>
    </div>
  );
}
