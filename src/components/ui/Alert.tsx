import type { ReactNode } from "react";

type Variant = "success" | "error" | "info";

const styles: Record<Variant, string> = {
  success: "border-success bg-success-soft text-success",
  error: "border-danger bg-danger-soft text-danger",
  info: "border-primary bg-primary-soft text-primary",
};

type AlertProps = {
  variant?: Variant;
  title?: string;
  children?: ReactNode;
};

/**
 * Mensaje de resultado: operación completada, error o información.
 * Los errores usan role="alert" para que el lector de pantalla los anuncie de inmediato.
 */
export function Alert({ variant = "info", title, children }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-md border-l-4 px-4 py-3 text-sm ${styles[variant]}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-1" : undefined}>{children}</div>}
    </div>
  );
}
