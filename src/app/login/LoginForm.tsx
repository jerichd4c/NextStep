"use client";

import { useActionState } from "react";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";
import { signIn } from "@/lib/session-actions";
import { initialFormState } from "@/lib/validation/form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";

type LoginFormProps = {
  users: { value: string; label: string }[];
  next: string;
};

// Formulario de referencia: useActionState + Server Action + errores por campo.
// noValidate desactiva las burbujas del navegador para que todos los errores
// se muestren igual, junto a su campo (requisito 11).
export function LoginForm({ users, next }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(signIn, initialFormState);
  const formRef = useFocusFirstError(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="flex flex-col gap-4 card p-5 sm:p-6"
    >
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}

      <input type="hidden" name="next" value={next} />

      <SelectField
        // key: React vacía el formulario después de cada envío; al cambiar la key
        // el select se vuelve a crear con el valor que había elegido el usuario.
        key={state.values?.userId}
        label="Usuario de demostración"
        name="userId"
        required
        placeholder="Elige una persona"
        options={users}
        defaultValue={state.values?.userId ?? ""}
        error={state.fieldErrors?.userId}
      />

      <Button type="submit" pending={pending} className="self-start">
        Entrar
      </Button>
    </form>
  );
}
