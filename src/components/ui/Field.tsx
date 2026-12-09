import type { ComponentProps, ReactNode } from "react";

/*
 * Campos de formulario con label, texto de ayuda y mensaje de error asociados
 * al control (aria-describedby / aria-invalid). Úsalos siempre en lugar de
 * <input>, <textarea> o <select> sueltos.
 *
 * El prop `error` acepta directamente state.fieldErrors?.campo (un arreglo de
 * mensajes); se muestra el primero.
 */

type FieldProps = {
  label: string;
  name: string;
  error?: string | string[];
  hint?: string;
};

const controlClasses =
  "w-full rounded-md border border-border bg-white px-3 py-2 text-sm aria-[invalid=true]:border-danger";

function getFieldIds(
  name: string,
  id: string | undefined,
  error: string | undefined,
  hint?: string,
) {
  const controlId = id ?? `field-${name}`;
  const errorId = `${controlId}-error`;
  const hintId = `${controlId}-hint`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  return { controlId, errorId, hintId, describedBy };
}

function firstError(error?: string | string[]) {
  return Array.isArray(error) ? error[0] : error;
}

type ShellProps = {
  label: string;
  controlId: string;
  errorId: string;
  hintId: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
};

function FieldShell({
  label,
  controlId,
  errorId,
  hintId,
  error,
  hint,
  required,
  children,
}: ShellProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={controlId} className="text-sm font-medium">
        {label}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = FieldProps & Omit<ComponentProps<"input">, "name">;

export function TextField({ label, name, error, hint, id, className, ...props }: TextFieldProps) {
  const message = firstError(error);
  const ids = getFieldIds(name, id, message, hint);
  return (
    <FieldShell label={label} {...ids} error={message} hint={hint} required={props.required}>
      <input
        id={ids.controlId}
        name={name}
        aria-invalid={message ? true : undefined}
        aria-describedby={ids.describedBy}
        className={[controlClasses, className].filter(Boolean).join(" ")}
        {...props}
      />
    </FieldShell>
  );
}

type TextAreaFieldProps = FieldProps & Omit<ComponentProps<"textarea">, "name">;

export function TextAreaField({
  label,
  name,
  error,
  hint,
  id,
  className,
  rows = 4,
  ...props
}: TextAreaFieldProps) {
  const message = firstError(error);
  const ids = getFieldIds(name, id, message, hint);
  return (
    <FieldShell label={label} {...ids} error={message} hint={hint} required={props.required}>
      <textarea
        id={ids.controlId}
        name={name}
        rows={rows}
        aria-invalid={message ? true : undefined}
        aria-describedby={ids.describedBy}
        className={[controlClasses, className].filter(Boolean).join(" ")}
        {...props}
      />
    </FieldShell>
  );
}

type SelectFieldProps = FieldProps &
  Omit<ComponentProps<"select">, "name" | "children"> & {
    options: { value: string; label: string }[];
    /** Opción vacía inicial, por ejemplo "Elige una modalidad". */
    placeholder?: string;
  };

export function SelectField({
  label,
  name,
  error,
  hint,
  id,
  className,
  options,
  placeholder,
  ...props
}: SelectFieldProps) {
  const message = firstError(error);
  const ids = getFieldIds(name, id, message, hint);
  return (
    <FieldShell label={label} {...ids} error={message} hint={hint} required={props.required}>
      <select
        id={ids.controlId}
        name={name}
        aria-invalid={message ? true : undefined}
        aria-describedby={ids.describedBy}
        className={[controlClasses, className].filter(Boolean).join(" ")}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
