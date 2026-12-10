// Funciones de formato que usan varios módulos. Todas usan UTC para que el
// servidor y el navegador muestren lo mismo.

const monthYear = new Intl.DateTimeFormat("es", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const fullDate = new Intl.DateTimeFormat("es", { dateStyle: "long", timeZone: "UTC" });

/** "2023-02" -> "feb 2023". null -> "Actualidad" (para experiencia en curso). */
export function formatMonth(value: string | null): string {
  if (!value) return "Actualidad";
  const [year, month] = value.split("-").map(Number);
  return monthYear.format(new Date(Date.UTC(year, month - 1)));
}

/** Fecha ISO (created_at) -> "20 de noviembre de 2026". */
export function formatDate(iso: string): string {
  return fullDate.format(new Date(iso));
}

/** 1536 -> "1.5 KB". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const shortDate = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Fecha ISO (created_at) -> "20 nov 2026" (para tarjetas). */
export function formatShortDate(iso: string): string {
  return shortDate.format(new Date(iso)).replace(/\./g, "");
}
