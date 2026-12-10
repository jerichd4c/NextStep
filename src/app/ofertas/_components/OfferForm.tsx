"use client";

import { useActionState } from "react";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { MODALITY_LABELS } from "@/lib/types";
import { initialFormState, type FormState } from "@/lib/validation/form";

type OfferFormProps = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  /** Valores iniciales (al editar, los datos actuales de la oferta). */
  defaults?: Record<string, string>;
  /** Campos ocultos extra, por ejemplo el id de la oferta al editar. */
  hidden?: Record<string, string>;
  submitLabel: string;
};

const modalityOptions = Object.entries(MODALITY_LABELS).map(([value, label]) => ({ value, label }));

/** Formulario de ofertas: lo usan /ofertas/nueva y /ofertas/[id]/editar. */
export function OfferForm({ action, defaults = {}, hidden = {}, submitLabel }: OfferFormProps) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const formRef = useFocusFirstError(state);
  // Si hubo errores se recupera lo que escribió el usuario; si no, los valores iniciales.
  const values = state.values ?? defaults;

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="flex flex-col gap-4 card p-5 sm:p-6"
    >
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}

      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      <TextField
        label="Título del puesto"
        name="title"
        required
        defaultValue={values.title}
        error={state.fieldErrors?.title}
      />
      <TextField
        label="Empresa o responsable"
        name="company"
        required
        defaultValue={values.company}
        error={state.fieldErrors?.company}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Ubicación"
          name="location"
          required
          defaultValue={values.location}
          error={state.fieldErrors?.location}
        />
        <SelectField
          // key: al cambiar, el select se vuelve a crear con el valor elegido (ver LoginForm)
          key={values.modality}
          label="Modalidad"
          name="modality"
          required
          placeholder="Elige una modalidad"
          options={modalityOptions}
          defaultValue={values.modality ?? ""}
          error={state.fieldErrors?.modality}
        />
      </div>
      <TextField
        label="Resumen"
        name="summary"
        required
        maxLength={160}
        hint="Una línea que se muestra en el listado de ofertas (20 a 160 caracteres)."
        defaultValue={values.summary}
        error={state.fieldErrors?.summary}
      />
      <TextAreaField
        label="Descripción"
        name="description"
        required
        rows={6}
        defaultValue={values.description}
        error={state.fieldErrors?.description}
      />
      <TextAreaField
        label="Requisitos"
        name="requirements"
        required
        rows={5}
        hint="Escribe un requisito por línea."
        defaultValue={values.requirements}
        error={state.fieldErrors?.requirements}
      />

      <Button type="submit" pending={pending} className="self-start">
        {submitLabel}
      </Button>
    </form>
  );
}
