"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { initialFormState } from "@/lib/validation/form";
import { withdrawOfferAction } from "../actions";

/**
 * Botón "Retirar oferta" con un paso de confirmación en la misma página
 * (sin ventanas emergentes del navegador, así se puede usar con el teclado).
 * Al abrir la confirmación el foco pasa a "Sí, retirar oferta"; al cancelar vuelve
 * a "Retirar oferta", para que quien usa el teclado no pierda su lugar.
 */
export function WithdrawOfferButton({ offerId }: { offerId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(withdrawOfferAction, initialFormState);
  const openRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
    else if (wasConfirming.current) openRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  if (!confirming) {
    return (
      <Button ref={openRef} variant="danger" onClick={() => setConfirming(true)}>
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
        <Button ref={confirmRef} type="submit" variant="danger" pending={pending}>
          Sí, retirar oferta
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)} disabled={pending}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
