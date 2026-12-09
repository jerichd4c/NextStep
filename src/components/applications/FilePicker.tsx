"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { formatFileSize } from "@/lib/format";
import {
  ALLOWED_FILE_TYPES,
  FILE_ACCEPT,
  isAllowedFileType,
  validateAttachment,
} from "@/lib/validation/application";

type FilePickerProps = {
  name: string;
  label: string;
  /** Error que devuelve el servidor: state.fieldErrors?.file */
  error?: string | string[];
};

/*
 * Selector de archivo para la postulación (requisito 9).
 * El <input type="file"> real está oculto pero sigue dentro del formulario,
 * así que el archivo se envía con el FormData. Los botones lo controlan.
 */
export function FilePicker({ name, label, error }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  const id = useId();
  const inputId = `${id}-input`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const serverError = Array.isArray(error) ? error[0] : error;
  // El error del servidor se oculta en cuanto se elige un archivo válido
  const message = clientError ?? (file ? undefined : serverError);

  // React 19 reinicia el formulario después de cada envío y eso vacía el input.
  // Escuchamos ese reset para que el estado no muestre un archivo que ya no está.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const handleReset = () => {
      setFile(null);
      setClientError(null);
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    const validationError = selected ? validateAttachment(selected) : null;

    if (validationError) {
      event.target.value = ""; // no enviar un archivo inválido
      setFile(null);
      setClientError(validationError);
      return;
    }

    setFile(selected);
    setClientError(null);
  }

  function openPicker() {
    inputRef.current?.click();
  }

  function removeFile() {
    if (inputRef.current) inputRef.current.value = "";
    setFile(null);
    setClientError(null);
    // El botón "Quitar" desaparece: el foco pasa a "Elegir archivo"
    requestAnimationFrame(() => chooseRef.current?.focus());
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
        <span className="text-danger" aria-hidden="true">
          {" "}
          *
        </span>
      </label>

      <input
        ref={inputRef}
        id={inputId}
        name={name}
        type="file"
        accept={FILE_ACCEPT}
        tabIndex={-1}
        className="sr-only"
        aria-describedby={[hintId, message && errorId].filter(Boolean).join(" ")}
        aria-invalid={message ? true : undefined}
        onChange={handleChange}
      />

      <div aria-live="polite">
        {file ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-muted">
                {isAllowedFileType(file.type) && ALLOWED_FILE_TYPES[file.type]} ·{" "}
                {formatFileSize(file.size)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={openPicker}>
                Cambiar
              </Button>
              <Button variant="ghost" onClick={removeFile}>
                Quitar
              </Button>
            </div>
          </div>
        ) : (
          <Button ref={chooseRef} variant="secondary" onClick={openPicker}>
            Elegir archivo
          </Button>
        )}
      </div>

      <p id={hintId} className="text-xs text-muted">
        PDF o DOCX, máximo 2 MB.
      </p>
      {message && (
        <p id={errorId} className="text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
