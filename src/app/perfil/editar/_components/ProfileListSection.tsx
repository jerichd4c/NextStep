"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

export type ListRow<T> = {
  uid: string;
  value: T;
};

// Maneja filas dinámicas con claves estables al agregar, editar o quitar elementos
export function useListEditor<T>(initialItems: T[], createEmpty: () => T) {
  const nextId = useRef(0);
  const [rows, setRows] = useState<ListRow<T>[]>(() =>
    initialItems.map((value, index) => ({ uid: `item-${index}`, value })),
  );

  function addItem() {
    const uid = `added-${nextId.current++}`;
    setRows((prev) => [...prev, { uid, value: createEmpty() }]);
  }

  function removeItem(index: number) {
    setRows((prev) => prev.filter((_, current) => current !== index));
  }

  function updateItem<K extends keyof T>(index: number, field: K, value: T[K]) {
    setRows((prev) =>
      prev.map((row, current) =>
        current === index ? { ...row, value: { ...row.value, [field]: value } } : row,
      ),
    );
  }

  return { rows, addItem, removeItem, updateItem };
}

type ProfileListSectionProps<T> = {
  name: string;
  title: string;
  itemLabel: string;
  addLabel: string;
  emptyText: string;
  rows: ListRow<T>[];
  error?: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  renderRow: (item: T, index: number) => ReactNode;
};

// Contenedor reutilizable para listas editables con serialización JSON y errores
export function ProfileListSection<T>({
  name,
  title,
  itemLabel,
  addLabel,
  emptyText,
  rows,
  error,
  onAdd,
  onRemove,
  renderRow,
}: ProfileListSectionProps<T>) {
  const headingId = `${name}-section-heading`;
  const serialized = JSON.stringify(rows.map((row) => row.value));

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 border-t border-border pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="text-lg font-semibold">
          {title}
        </h2>
        <Button variant="secondary" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>

      <input type="hidden" name={name} value={serialized} />
      {error?.[0] && <p className="text-sm text-danger">{error[0]}</p>}

      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          {emptyText}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((row, index) => (
            <li
              key={row.uid}
              className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {itemLabel} #{index + 1}
                </span>
                <Button
                  variant="ghost"
                  onClick={() => onRemove(index)}
                  aria-label={`Quitar ${itemLabel.toLowerCase()} ${index + 1}`}
                >
                  Quitar
                </Button>
              </div>
              {renderRow(row.value, index)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type DateRangeFieldsProps = {
  prefix: string;
  start: string;
  end: string | null;
  startError?: string[];
  endError?: string[];
  onStartChange: (value: string) => void;
  onEndChange: (value: string | null) => void;
};

// Campos de mes de inicio/fin con opción de "Actualmente en curso"
export function DateRangeFields({
  prefix,
  start,
  end,
  startError,
  endError,
  onStartChange,
  onEndChange,
}: DateRangeFieldsProps) {
  const isCurrent = end === null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="Inicio"
        name={`${prefix}-start`}
        type="month"
        required
        placeholder="AAAA-MM"
        value={start}
        onChange={(event) => onStartChange(event.target.value)}
        error={startError}
      />
      <div className="flex flex-col gap-2">
        <TextField
          label="Fin"
          name={`${prefix}-end`}
          type="month"
          placeholder="AAAA-MM"
          disabled={isCurrent}
          value={end ?? ""}
          onChange={(event) => onEndChange(event.target.value)}
          error={endError}
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={isCurrent}
            onChange={(event) => onEndChange(event.target.checked ? null : "")}
            className="size-4 accent-primary"
          />
          Actualmente en curso
        </label>
      </div>
    </div>
  );
}
