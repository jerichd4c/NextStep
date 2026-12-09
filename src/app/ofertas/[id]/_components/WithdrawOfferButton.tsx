"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { initialFormState } from "@/lib/validation/form";
import { withdrawOfferAction } from "../actions";

/**
 * Botón "Retirar oferta" con un paso de confirmación en la misma página
 * (sin ventanas emergentes del navegador, así se puede usar con el teclado).
 */
export function WithdrawOfferButton({ offerId }: { offerId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(withdrawOfferAction, initialFormState);

  if (!confirming) {
    return (
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Retirar oferta
      </Button>
    );
  }

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-3 rounded-md border border-danger bg-danger-soft p-4"
    >
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}
      <p className="text-sm font-medium">
        ¿Seguro que quieres retirar esta oferta? Dejará de aparecer en el listado y nadie más podrá
        postularse.
      </p>
      <input type="hidden" name="offerId" value={offerId} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="danger" pending={pending}>
          Sí, retirar oferta
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)} disabled={pending}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
