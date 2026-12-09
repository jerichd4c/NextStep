"use client";

import { useEffect, useRef } from "react";
import type { FormState } from "@/lib/validation/form";

/**
 * Cuando el formulario vuelve con errores, mueve el foco al primer campo inválido.
 * Mientras se envía, el botón queda deshabilitado y pierde el foco; sin esto quien
 * usa teclado vuelve al inicio de la página y tiene que buscar el error.
 *
 * Uso: const formRef = useFocusFirstError(state); <form ref={formRef} ...>
 */
export function useFocusFirstError(state: FormState) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status !== "error") return;
    let target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    // El input de archivo está oculto (FilePicker): se enfoca su botón visible
    if (target instanceof HTMLInputElement && target.type === "file") {
      target = target.parentElement?.querySelector("button") ?? target;
    }
    target?.focus();
  }, [state]);

  return formRef;
}
