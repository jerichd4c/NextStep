"use client";

import { TextAreaField, TextField } from "@/components/ui/Field";
import type { Experience } from "@/lib/types";
import { DateRangeFields, ProfileListSection, useListEditor } from "./ProfileListSection";

type ExperienceEditorProps = {
  initialItems: Experience[];
  fieldErrors?: Record<string, string[] | undefined>;
};

const createEmptyExperience = (): Experience => ({
  role: "",
  company: "",
  start: "",
  end: null,
  description: "",
});

// Editor dinámico para agregar, editar y quitar entradas de experiencia
export function ExperienceEditor({ initialItems, fieldErrors }: ExperienceEditorProps) {
  const { rows, addItem, removeItem, updateItem } = useListEditor(
    initialItems,
    createEmptyExperience,
  );

  return (
    <ProfileListSection
      name="experience"
      title="Experiencia"
      itemLabel="Experiencia"
      addLabel="Agregar experiencia"
      emptyText="Sin experiencia registrada. Puedes agregar tus puestos anteriores o actuales."
      rows={rows}
      error={fieldErrors?.experience}
      onAdd={addItem}
      onRemove={removeItem}
      renderRow={(item, index) => (
        <div className="flex flex-col gap-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Cargo"
              name={`experience-${index}-role`}
              required
              value={item.role}
              onChange={(event) => updateItem(index, "role", event.target.value)}
              error={fieldErrors?.[`experience.${index}.role`]}
            />
            <TextField
              label="Empresa"
              name={`experience-${index}-company`}
              required
              value={item.company}
              onChange={(event) => updateItem(index, "company", event.target.value)}
              error={fieldErrors?.[`experience.${index}.company`]}
            />
          </div>
          <DateRangeFields
            prefix={`experience-${index}`}
            start={item.start}
            end={item.end}
            startError={fieldErrors?.[`experience.${index}.start`]}
            endError={fieldErrors?.[`experience.${index}.end`]}
            onStartChange={(value) => updateItem(index, "start", value)}
            onEndChange={(value) => updateItem(index, "end", value)}
          />
          <TextAreaField
            label="Descripción"
            name={`experience-${index}-description`}
            rows={3}
            value={item.description}
            onChange={(event) => updateItem(index, "description", event.target.value)}
            error={fieldErrors?.[`experience.${index}.description`]}
          />
        </div>
      )}
    />
  );
}
