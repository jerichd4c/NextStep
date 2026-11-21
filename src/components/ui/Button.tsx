import Link from "next/link";
import type { ComponentProps } from "react";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary: "border border-border bg-white text-foreground hover:bg-surface",
  danger: "bg-danger text-white hover:bg-danger-hover",
  ghost: "text-foreground hover:bg-surface",
};

function buttonClasses(variant: Variant, className?: string) {
  return [base, variants[variant], className].filter(Boolean).join(" ");
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  /** Muestra un spinner y desactiva el botón (por ejemplo, mientras se envía un formulario). */
  pending?: boolean;
};

/** Botón para acciones. Para navegar a otra página usa ButtonLink. */
export function Button({
  variant = "primary",
  pending = false,
  type = "button",
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={buttonClasses(variant, className)}
      {...props}
    >
      {pending && <Spinner size="sm" />}
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant };

/** Enlace con forma de botón ("Ver ofertas", "Publicar oferta"). */
export function ButtonLink({ variant = "primary", className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, className)} {...props} />;
}
