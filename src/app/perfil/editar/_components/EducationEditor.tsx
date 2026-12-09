"use client";

import { TextField } from "@/components/ui/Field";
import type { Education } from "@/lib/types";
import { DateRangeFields, ProfileListSection, useListEditor } from "./ProfileListSection";

type EducationEditorProps = {
  initialItems: Education[];
  fieldErrors?: Record<string, string[] | undefined>;
};

const createEmptyEducation = (): Education => ({
  degree: "",
  institution: "",
  start: "",
  end: null,
});

// Editor dinámico para agregar, editar y quitar entradas de formación
export function EducationEditor({ initialItems, fieldErrors }: EducationEditorProps) {
  const { rows, addItem, removeItem, updateItem } = useListEditor(
    initialItems,
    createEmptyEducation,
  );

  return (
    <ProfileListSection
      name="education"
      title="Formación"
      itemLabel="Formación"
      addLabel="Agregar formación"
      emptyText="Sin formación registrada. Puedes agregar tus estudios o certificaciones."
      rows={rows}
      error={fieldErrors?.education}
      onAdd={addItem}
      onRemove={removeItem}
      renderRow={(item, index) => (
        <div className="flex flex-col gap-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Título o carrera"
              name={`education-${index}-degree`}
              required
              value={item.degree}
              onChange={(event) => updateItem(index, "degree", event.target.value)}
              error={fieldErrors?.[`education.${index}.degree`]}
            />
            <TextField
              label="Institución"
              name={`education-${index}-institution`}
              required
              value={item.institution}
              onChange={(event) => updateItem(index, "institution", event.target.value)}
              error={fieldErrors?.[`education.${index}.institution`]}
            />
          </div>
          <DateRangeFields
            prefix={`education-${index}`}
            start={item.start}
            end={item.end}
            startError={fieldErrors?.[`education.${index}.start`]}
            endError={fieldErrors?.[`education.${index}.end`]}
            onStartChange={(value) => updateItem(index, "start", value)}
            onEndChange={(value) => updateItem(index, "end", value)}
          />
        </div>
      )}
    />
  );
}
