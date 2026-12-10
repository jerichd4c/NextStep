"use client";

import { useActionState } from "react";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";
import { FilePicker } from "@/components/applications/FilePicker";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";
import { initialFormState } from "@/lib/validation/form";
import { applyToOffer } from "./actions";

export function ApplicationForm({ offerId }: { offerId: string }) {
  const [state, formAction, pending] = useActionState(applyToOffer, initialFormState);
  const formRef = useFocusFirstError(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="flex flex-col gap-4 card p-5 sm:p-6"
    >
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}

      <input type="hidden" name="offerId" value={offerId} />

      <TextAreaField
        label="Mensaje de presentación"
        name="message"
        required
        rows={6}
        maxLength={1000}
        hint="Cuéntale a la empresa por qué te interesa el puesto (entre 30 y 1000 caracteres)."
        defaultValue={state.values?.message ?? ""}
        error={state.fieldErrors?.message}
      />

      <FilePicker name="file" label="CV o carta de presentación" error={state.fieldErrors?.file} />

      <Button type="submit" pending={pending} className="self-start">
        Enviar postulación
      </Button>
    </form>
  );
}
