import { formatMonth } from "@/lib/format";
import type { Profile } from "@/lib/types";

type ProfileSectionsProps = {
  profile: Profile;
};

// Secciones detalladas del perfil público: experiencia, formación y habilidades
export function ProfileSections({ profile }: ProfileSectionsProps) {
  return (
    <>
      <section
        aria-labelledby="experience-heading"
        className="rounded-lg border border-border bg-white p-6"
      >
        <h2 id="experience-heading" className="text-lg font-semibold">
          Experiencia
        </h2>
        {profile.experience.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Sin experiencia registrada.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-5">
            {profile.experience.map((item) => (
              <li
                key={`${item.company}-${item.role}-${item.start}-${item.end ?? "current"}`}
                className="border-b border-border pb-4 last:border-b-0 last:pb-0"
              >
                <h3 className="font-semibold">{item.role}</h3>
                <p className="text-sm text-muted">
                  {item.company} · {formatMonth(item.start)} – {formatMonth(item.end)}
                </p>
                {item.description.trim() && (
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="education-heading"
        className="rounded-lg border border-border bg-white p-6"
      >
        <h2 id="education-heading" className="text-lg font-semibold">
          Formación
        </h2>
        {profile.education.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Sin formación registrada.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-4">
            {profile.education.map((item) => (
              <li
                key={`${item.institution}-${item.degree}-${item.start}-${item.end ?? "current"}`}
                className="border-b border-border pb-4 last:border-b-0 last:pb-0"
              >
                <h3 className="font-semibold">{item.degree}</h3>
                <p className="text-sm text-muted">
                  {item.institution} · {formatMonth(item.start)} – {formatMonth(item.end)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="skills-heading"
        className="rounded-lg border border-border bg-white p-6"
      >
        <h2 id="skills-heading" className="text-lg font-semibold">
          Habilidades
        </h2>
        {profile.skills.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Sin habilidades registradas.</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary"
              >
                {skill}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
