type AvatarProps = {
  src: string | null;
  name: string;
  size?: number;
};

/** Foto de perfil. Si no hay foto, muestra las iniciales. */
export function Avatar({ src, name, size = 40 }: AvatarProps) {
  if (!src) {
    const initials = name
      .split(" ")
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className="inline-flex shrink-0 items-center justify-center self-start rounded-full bg-primary-soft text-sm font-semibold text-primary"
      >
        {initials}
      </span>
    );
  }

  return (
    // Los avatares son SVG externos (DiceBear) y next/image no optimiza SVG,
    // así que aquí se usa <img> directamente.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Foto de ${name}`}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 self-start rounded-full bg-surface object-cover"
    />
  );
}
