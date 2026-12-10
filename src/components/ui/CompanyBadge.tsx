type CompanyBadgeProps = {
  company: string;
  size?: "md" | "lg";
};

// Cada empresa recibe siempre el mismo color según su nombre.
const PALETTES = [
  "bg-primary-soft text-primary",
  "bg-accent-teal text-accent-teal-ink",
  "bg-accent-amber text-accent-amber-ink",
  "bg-accent-rose text-accent-rose-ink",
  "bg-accent-sky text-accent-sky-ink",
];

function paletteFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTES[hash % PALETTES.length];
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Cuadro con las iniciales de la empresa, a modo de logo.
 * Es decorativo: el nombre de la empresa siempre aparece al lado como texto.
 */
export function CompanyBadge({ company, size = "md" }: CompanyBadgeProps) {
  const sizeClasses = size === "lg" ? "size-14 rounded-xl text-lg" : "size-11 rounded-lg text-sm";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center font-bold ${sizeClasses} ${paletteFor(company)}`}
    >
      {initials(company)}
    </span>
  );
}
