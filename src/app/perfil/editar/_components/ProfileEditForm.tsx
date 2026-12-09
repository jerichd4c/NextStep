"use client";

import { useActionState } from "react";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import type { Education, Experience, Profile } from "@/lib/types";
import { initialFormState } from "@/lib/validation/form";
import { parseProfileList } from "@/lib/validation/profile";
import { updateProfileAction } from "../actions";
import { EducationEditor } from "./EducationEditor";
import { ExperienceEditor } from "./ExperienceEditor";

type ProfileEditFormProps = {
  profile: Profile;
};

// Formulario completo para editar los datos básicos, experiencia y formación del perfil
export function ProfileEditForm({ profile }: ProfileEditFormProps) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialFormState);
  const formRef = useFocusFirstError(state);
  const values = state.values ?? {
    name: profile.name,
    photo_url: profile.photo_url ?? "",
    headline: profile.headline,
    location: profile.location ?? "",
    about: profile.about,
    skills: profile.skills.join(", "),
  };

  const initialExperience = parseProfileList<Experience>(values.experience, profile.experience);
  const initialEducation = parseProfileList<Education>(values.education, profile.education);

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="flex flex-col gap-6 rounded-lg border border-border bg-white p-6"
    >
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}

      <div className="flex flex-col gap-4">
        <TextField
          label="Nombre completo"
          name="name"
          required
          defaultValue={values.name}
          error={state.fieldErrors?.name}
        />

        <TextField
          label="Titular profesional"
          name="headline"
          required
          hint="Ejemplo: Desarrolladora Frontend"
          defaultValue={values.headline}
          error={state.fieldErrors?.headline}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Ubicación"
            name="location"
            hint="Opcional. Ejemplo: Maracaibo"
            defaultValue={values.location}
            error={state.fieldErrors?.location}
          />
          <TextField
            label="Foto de perfil (URL)"
            name="photo_url"
            type="url"
            placeholder="https://..."
            hint="Opcional. Enlace público http:// o https://."
            defaultValue={values.photo_url}
            error={state.fieldErrors?.photo_url}
          />
        </div>

        <TextAreaField
          label="Presentación"
          name="about"
          rows={4}
          hint="Resume tu experiencia e intereses profesionales."
          defaultValue={values.about}
          error={state.fieldErrors?.about}
        />

        <TextField
          label="Habilidades"
          name="skills"
          hint="Sepáralas por comas, por ejemplo: React, TypeScript, CSS."
          defaultValue={values.skills}
          error={state.fieldErrors?.skills}
        />
      </div>

      <ExperienceEditor initialItems={initialExperience} fieldErrors={state.fieldErrors} />

      <EducationEditor initialItems={initialEducation} fieldErrors={state.fieldErrors} />

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <Button type="submit" pending={pending}>
          Guardar cambios
        </Button>
        <ButtonLink href={`/perfiles/${profile.id}`} variant="secondary">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
