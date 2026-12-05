# Guía para colaborar

Este documento explica cómo está construido el proyecto, qué convenciones seguimos y cómo trabajamos con Git. Si es tu primera vez en el proyecto, léelo completo antes de escribir código.

Para instalar y ejecutar la aplicación, y para ver quién es responsable de cada módulo, revisa el [README](README.md).

## Arquitectura

No hay backend propio: Next.js hace de servidor y los datos viven en Supabase (Postgres + Storage). Todo el acceso a Supabase ocurre **en el servidor**; el navegador nunca habla con Supabase directamente.

### Cómo viajan los datos

```
Leer:      page.tsx (Server Component)  ->  lib/data/*.ts  ->  Supabase
Escribir:  Form (Client Component)  ->  actions.ts (Server Action)  ->  lib/data/*.ts  ->  Supabase
```

1. La **página** (`page.tsx`) es un Server Component `async`: llama a una función de `lib/data/` y genera el HTML en el servidor.
2. **`lib/data/`** es lo único que conoce Supabase. Cada archivo agrupa las funciones de una tabla (`profiles.ts`, `offers.ts`, `applications.ts`).
3. Los **formularios** son Client Components que envían a una **Server Action** (`actions.ts`). La acción valida con Zod, comprueba la sesión y llama a `lib/data/`.

Las páginas y componentes nunca importan `supabase` directamente; siempre pasan por `lib/data/`.

### SSR por solicitud (requisito 13 y regla "SSR obligatorio")

El proyecto usa Next.js 16 con **Cache Components** activado (`next.config.ts`). Con este modo:

- Las consultas a Supabase **no tienen caché**, así que toda página que lee datos se genera en el servidor **en cada solicitud**. No hay que configurar nada para que sea SSR.
- Esa lectura tiene que estar dentro de un `<Suspense>`. La forma más simple es poner un **`loading.tsx` en la carpeta de la ruta**: Next lo usa como `<Suspense>` y además es el estado de carga (requisito 14).
- El contenido llega en el mismo HTML que envía el servidor. Para comprobarlo, abre la página y mira el código fuente (Ctrl+U), o usa `curl http://localhost:3000/ofertas/<id>`: el título de la oferta tiene que aparecer en el HTML.

### Reglas de Next.js 16 (importante)

Esta versión cambió mucho respecto a los tutoriales que hay en internet. Si encuentras un ejemplo con `getServerSideProps`, `export const dynamic`, `export const revalidate` o la carpeta `pages/`, **es de una versión vieja y no sirve aquí**.

| Regla                                                                                | Por qué                                                                    |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| No usar `export const dynamic` ni `export const revalidate`                          | Dan error de compilación con Cache Components                              |
| No usar `"use cache"`                                                                | Los datos cambian (perfiles, ofertas) y siempre queremos los más recientes |
| Toda ruta que lea datos, `params`, `searchParams` o la sesión tiene su `loading.tsx` | Cache Components lo exige; sin él falla el build                           |
| `params` y `searchParams` son promesas: `const { id } = await params`                | Cambió en Next 15+                                                         |
| `usePathname`, `useSearchParams` y `useParams` van dentro de un `<Suspense>`         | Si no, falla `npm run build` en las rutas dinámicas                        |
| No leer la sesión al principio de un layout                                          | Bloquearía toda la página; va en un componente dentro de `<Suspense>`      |
| `error.tsx` recibe `retry` (no `reset`)                                              | Cambió en Next 16                                                          |
| Si dudas de una API, búscala en `node_modules/next/dist/docs/`                       | Es la documentación exacta de la versión instalada                         |

`npm run dev` es más permisivo que la compilación. **Corre `npm run build` antes de abrir un Pull Request**: varios errores de estas reglas solo aparecen ahí.

### Sesión simulada

La sesión es una cookie (`nextstep_user`) que guarda el id del perfil activo. No es un mecanismo de seguridad; así lo pide el enunciado.

| Función             | Dónde                    | Qué hace                                                       |
| ------------------- | ------------------------ | -------------------------------------------------------------- |
| `getCurrentUser()`  | `lib/session.ts`         | Devuelve el `Profile` activo o `null`                          |
| `requireUser(ruta)` | `lib/session.ts`         | Devuelve el `Profile` activo o redirige a `/login?next=<ruta>` |
| `signIn`            | `lib/session-actions.ts` | Server Action del formulario de `/login`                       |
| `signOut()`         | `lib/session-actions.ts` | Server Action del botón "Cerrar sesión"                        |

- En páginas que necesitan sesión (editar perfil, publicar oferta, mis postulaciones), llama a `requireUser("/la/ruta")` al principio.
- **Toda Server Action que modifica datos vuelve a llamar a `requireUser()`** y comprueba que el usuario sea el dueño (por ejemplo, `offer.owner_id === user.id`). Ocultar un botón en la interfaz no protege nada.

### Base de datos

El esquema está en [`supabase/schema.sql`](supabase/schema.sql) y los tipos equivalentes en [`src/lib/types.ts`](src/lib/types.ts). Los nombres de los campos usan `snake_case` igual que en la base de datos, para no tener que convertirlos.

| Tabla          | Notas                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `profiles`     | El `id` es un slug (`ana-torres`). `experience` y `education` son listas en JSON                |
| `offers`       | `modality`: `onsite`, `remote`, `hybrid`. Retirar = `status: "withdrawn"`, nunca borrar la fila |
| `applications` | `unique (offer_id, user_id)` impide postular dos veces a la misma oferta                        |

Los valores de la base de datos van en inglés (`remote`) y en la interfaz se muestran en español con `MODALITY_LABELS` de `types.ts`.

Si cambias el esquema: escribe el SQL en `supabase/schema.sql`, ejecútalo en Supabase, actualiza `types.ts` y **avisa al equipo**, porque la base de datos es compartida.

### Contratos entre módulos

Estas son las funciones que un módulo usa de otro. Si necesitas cambiar un contrato, coméntalo primero con el responsable.

**Perfiles** (`lib/data/profiles.ts`, Jesús)

| Función                    | Estado    | Qué hace                                      |
| -------------------------- | --------- | --------------------------------------------- |
| `listProfiles()`           | Hecha     | Todos los perfiles ordenados por nombre       |
| `getProfile(id)`           | Hecha     | Un perfil o `null`                            |
| `updateProfile(id, datos)` | Por hacer | Actualiza el perfil (lo usa `/perfil/editar`) |

**Ofertas** (`lib/data/offers.ts`, Gianpaolo)

| Función                                 | Qué hace                                                              |
| --------------------------------------- | --------------------------------------------------------------------- |
| `listOffers({ q, location, modality })` | Ofertas abiertas que coinciden con los filtros, más recientes primero |
| `getOffer(id)`                          | Una oferta (abierta o retirada) o `null`                              |
| `listOffersByOwner(ownerId)`            | Ofertas publicadas por un usuario                                     |
| `createOffer(ownerId, datos)`           | Crea la oferta y devuelve su `id`                                     |
| `updateOffer(id, datos)`                | Actualiza la oferta                                                   |
| `withdrawOffer(id)`                     | Cambia `status` a `withdrawn`                                         |

**Postulaciones** (`lib/data/applications.ts`, Sebastián)

| Función                          | Qué hace                                       |
| -------------------------------- | ---------------------------------------------- |
| `hasApplied(userId, offerId)`    | `true` si el usuario ya se postuló a la oferta |
| `listApplicationsByUser(userId)` | Postulaciones del usuario con su oferta        |
| `createApplication(datos)`       | Guarda la postulación                          |

**Enlace entre ofertas y postulaciones:** el detalle de la oferta (`/ofertas/[id]`) muestra el botón "Postularme" que lleva a `/ofertas/[id]/postular`:

- Si no hay sesión: el botón lleva a `/login?next=/ofertas/<id>`.
- Si la oferta está retirada o el usuario es el dueño: no se muestra.
- Con `hasApplied(user.id, offer.id)`: si ya se postuló, se muestra "Ya te postulaste" en vez del botón.

## Estructura de carpetas

```
src/
  app/
    layout.tsx                 layout general (no tocar sin avisar)
    page.tsx                   inicio
    error.tsx, not-found.tsx   error general y 404
    login/                     sesión simulada (referencia de formulario)
    perfiles/
      page.tsx                 listado (referencia de página SSR)
      loading.tsx
      [id]/                    perfil público                (Jesús)
    perfil/editar/             edición del perfil activo      (Jesús)
    ofertas/                   listado, búsqueda y filtros    (Gianpaolo)
      [id]/                    detalle                        (Gianpaolo)
        editar/                editar oferta                  (Gianpaolo)
        postular/              formulario de postulación      (Sebastián)
      nueva/                   publicar oferta                (Gianpaolo)
    postulaciones/             mis postulaciones              (Sebastián)
  components/
    layout/                    SiteHeader, NavLink, UserMenu
    ui/                        kit compartido
  lib/
    data/                      acceso a Supabase, un archivo por tabla
    validation/                esquemas Zod, un archivo por formulario o tabla
```

### Dónde va cada cosa

| Si vas a crear...                        | Va en...                                          |
| ---------------------------------------- | ------------------------------------------------- |
| Una página                               | `src/app/<ruta>/page.tsx` + su `loading.tsx`      |
| Un componente que solo usa una ruta      | `src/app/<ruta>/_components/NombreComponente.tsx` |
| Un componente que usan dos módulos o más | `src/components/ui/` (avisar al equipo)           |
| Una Server Action                        | `src/app/<ruta>/actions.ts`                       |
| Una consulta a Supabase                  | `src/lib/data/<tabla>.ts`                         |
| Un esquema de validación                 | `src/lib/validation/<tema>.ts`                    |
| Una función de formato que usan varios   | `src/lib/format.ts`                               |

Las carpetas que empiezan con `_` (como `_components`) no generan rutas.

## Patrones

### Página de detalle con SSR

```tsx
// src/app/ofertas/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOffer } from "@/lib/data/offers";

export async function generateMetadata({ params }: PageProps<"/ofertas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const offer = await getOffer(id);
  return { title: offer?.title ?? "Oferta no encontrada" };
}

export default async function OfferPage({ params }: PageProps<"/ofertas/[id]">) {
  const { id } = await params;
  const offer = await getOffer(id);
  if (!offer) notFound(); // muestra not-found.tsx

  return <h1>{offer.title}</h1>;
}
```

```tsx
// src/app/ofertas/[id]/loading.tsx
import { LoadingState } from "@/components/ui/Spinner";

export default function Loading() {
  return <LoadingState label="Cargando oferta…" />;
}
```

`PageProps<"/ruta">` es un tipo global que genera Next (no hay que importarlo). Si TypeScript no lo reconoce, corre `npm run typecheck`.

Ejemplo funcionando: [`src/app/perfiles/page.tsx`](src/app/perfiles/page.tsx).

### Función de `lib/data`

```ts
// src/lib/data/offers.ts
import "server-only";
import { supabase } from "@/lib/supabase/server";
import type { Offer } from "@/lib/types";

export async function getOffer(id: string): Promise<Offer | null> {
  const { data, error } = await supabase.from("offers").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`No se pudo cargar la oferta: ${error.message}`);
  return data;
}
```

Convención:

- Si Supabase devuelve un error, la función **lanza** una excepción (la muestra `error.tsx`).
- Si no encuentra el registro, devuelve **`null`** (la página llama a `notFound()`).
- Todos los archivos de `lib/data/` empiezan con `import "server-only"`.

### Formulario con Server Action

Son tres piezas. Ejemplo funcionando: [`src/app/login/`](src/app/login) y [`src/lib/session-actions.ts`](src/lib/session-actions.ts).

**1. Esquema Zod** (`src/lib/validation/offer.ts`):

```ts
import { z } from "zod";

export const offerSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres."),
  modality: z.enum(["onsite", "remote", "hybrid"], { error: "Elige una modalidad." }),
  // Un requisito por línea en un <textarea> -> arreglo de textos
  requirements: z.string().transform((value) =>
    value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  ),
});
```

**2. Server Action** (`src/app/ofertas/nueva/actions.ts`):

```ts
"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { createOffer } from "@/lib/data/offers";
import { offerSchema } from "@/lib/validation/offer";
import { formValues, validationError, type FormState } from "@/lib/validation/form";

export async function createOfferAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/ofertas/nueva"); // siempre volver a comprobar la sesión
  const values = formValues(formData, ["title", "modality", "requirements"]);

  const parsed = offerSchema.safeParse(values);
  if (!parsed.success) return validationError(parsed.error, values);

  let id: string;
  try {
    id = await createOffer(user.id, parsed.data);
  } catch {
    return { status: "error", message: "No se pudo publicar la oferta. Intenta de nuevo.", values };
  }

  redirect(`/ofertas/${id}`); // fuera del try: redirect() lanza una excepción especial
}
```

**3. Formulario** (`src/app/ofertas/nueva/_components/OfferForm.tsx`):

```tsx
"use client";

import { useActionState } from "react";
import { createOfferAction } from "../actions";
import { initialFormState } from "@/lib/validation/form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

export function OfferForm() {
  const [state, formAction, pending] = useActionState(createOfferAction, initialFormState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}
      <TextField
        label="Título"
        name="title"
        required
        defaultValue={state.values?.title}
        error={state.fieldErrors?.title}
      />
      <Button type="submit" pending={pending}>
        Publicar
      </Button>
    </form>
  );
}
```

Detalles que importan:

- **`noValidate`** en el `<form>`: así todos los errores se muestran igual, junto a su campo (requisito 11), en vez de las burbujas del navegador.
- **`defaultValue={state.values?.campo}`**: React vacía el formulario después de cada envío. Si hubo errores, así se recupera lo que escribió el usuario. En los `<select>`, agrega también `key={state.values?.campo}` (ver `LoginForm.tsx`).
- **Después de guardar**: si te vas a otra página, usa `redirect()`. Si te quedas en la misma página, llama a `refresh()` de `next/cache` y devuelve `{ status: "success", message: "Cambios guardados." }` para mostrar un `<Alert variant="success">`.

### Búsqueda y filtros

Los filtros van en la URL (`/ofertas?q=react&modality=remote`), así el listado también se genera en el servidor y la URL se puede compartir:

- La página lee `searchParams` (`const { q } = await searchParams`) y se los pasa a `listOffers`.
- El formulario de filtros puede ser un `<form>` normal con `method="get"`: funciona incluso sin JavaScript.
- Si un Client Component usa `useSearchParams()`, tiene que estar dentro de un `<Suspense>`.

## Convenciones de código

### Reglas generales

- Cada quien trabaja dentro de su módulo. Si necesitas cambiar algo en `components/`, `lib/` (fuera de tu archivo de `lib/data`), `layout.tsx` o `supabase/`, avísalo al equipo antes.
- Usar los componentes de `components/ui/` en lugar de crear botones o campos nuevos.
- Usar los colores del tema (`bg-primary`, `text-muted`, `border-border`, `bg-surface`, `text-danger`...) definidos en `src/app/globals.css`. No usar colores sueltos como `bg-blue-600`.
- Los textos de la interfaz van en español; el código (variables, funciones, archivos) en inglés.

### Kit de componentes (`components/ui/`)

| Componente                                  | Para qué                                                                      |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| `Button`                                    | Acciones. Variantes `primary`, `secondary`, `danger`, `ghost`; prop `pending` |
| `ButtonLink`                                | Enlace con forma de botón                                                     |
| `TextField`, `TextAreaField`, `SelectField` | Campos con label, ayuda y error asociados                                     |
| `Alert`                                     | Resultado: `success`, `error`, `info`                                         |
| `EmptyState`                                | Sin resultados                                                                |
| `LoadingState`, `Spinner`                   | Cargando                                                                      |
| `Avatar`                                    | Foto de perfil (con iniciales si no hay foto)                                 |

### React y Next

- Server Components por defecto. Agrega `"use client"` solo si el componente necesita estado, eventos o hooks (`useActionState`, `useState`, `usePathname`).
- Un Client Component no puede importar archivos de `lib/data/` ni `lib/session.ts` (dan error de compilación por `server-only`). Pásale los datos por props desde la página.
- Cada página define su título: `export const metadata = { title: "Ofertas" }` (o `generateMetadata` si depende de los datos). El layout agrega " | NextStep".
- Usar `<Link>` de `next/link` para navegar, nunca `<a href>` para rutas internas.
- `key` en las listas con un id único, nunca el índice.

### Nombres

| Qué                | Formato                    | Ejemplo                           |
| ------------------ | -------------------------- | --------------------------------- |
| Componentes        | PascalCase                 | `OfferCard.tsx`                   |
| Otros archivos TS  | camelCase o kebab-case     | `offers.ts`, `session-actions.ts` |
| Server Actions     | verbo + `Action`           | `createOfferAction`               |
| Funciones de datos | verbo + entidad            | `getOffer`, `listOffers`          |
| Carpetas de rutas  | español, minúscula         | `ofertas`, `perfil/editar`        |
| Ramas              | `feature/<modulo>-<tarea>` | `feature/ofertas-filtros`         |

### Formato

Prettier formatea el código automáticamente (comillas dobles, punto y coma, 100 caracteres por línea) y ordena las clases de Tailwind. Con VS Code y las extensiones recomendadas se aplica solo al guardar. Si no, corre `npm run format`.

### Estados de la interfaz (requisito 14)

Toda vista que cargue o envíe datos maneja estos casos, cada uno con su aspecto propio:

1. **Cargando**: `loading.tsx` con `LoadingState`, o `Button pending` mientras se envía un formulario.
2. **Sin resultados**: `EmptyState` ("No hay ofertas que coincidan con tu búsqueda").
3. **Operación completada**: `Alert variant="success"` o redirección a la página del resultado.
4. **Error**: `Alert variant="error"` en formularios; `error.tsx` si falla la carga de la página.

### Accesibilidad (requisito 15)

- Cada página tiene un único `<h1>`.
- Todo campo con su label (los componentes de `Field` ya lo hacen) y el error asociado con `aria-describedby`.
- Toda imagen con `alt` que describa lo que muestra.
- `<button>` para acciones y `<Link>` para navegar. No poner `onClick` en un `<div>`.
- Todo debe poder usarse solo con el teclado (Tab, Enter, Espacio). No quitar el contorno de foco.
- Diseñar primero para celular y ampliar con los prefijos de Tailwind (`sm:`, `md:`).

### Variables de entorno

| Variable                   | Valor                                         |
| -------------------------- | --------------------------------------------- |
| `SUPABASE_URL`             | URL del proyecto (`https://xxxx.supabase.co`) |
| `SUPABASE_PUBLISHABLE_KEY` | Clave pública (`sb_publishable_...`)          |

Van en `.env.local`, que no se sube al repositorio. **Nunca uses la `secret key` de Supabase** ni pongas el prefijo `NEXT_PUBLIC_` a estas variables. Si agregas una variable nueva, agrégala también a `.env.example`.

## Herramientas

| Herramienta  | Para qué                                             | Archivo de configuración |
| ------------ | ---------------------------------------------------- | ------------------------ |
| ESLint       | Detecta errores y malas prácticas                    | `eslint.config.mjs`      |
| Prettier     | Formato del código y orden de clases de Tailwind     | `.prettierrc.json`       |
| EditorConfig | Sangría y fin de línea iguales en todos los editores | `.editorconfig`          |
| TypeScript   | Tipos                                                | `tsconfig.json`          |

### Editor recomendado

Visual Studio Code con estas extensiones (VS Code las sugiere al abrir el proyecto): ESLint, Prettier, Tailwind CSS IntelliSense y EditorConfig. El proyecto ya trae activado "formatear al guardar" en `.vscode/settings.json`.

### Alias `@`

`@` apunta a `src/`: `import { Button } from "@/components/ui/Button"`. Dentro de la misma ruta se usan rutas relativas (`./actions`).

### Si usas un asistente de IA

El archivo `AGENTS.md` lo genera `next dev` y le indica a los asistentes que lean la documentación de la versión instalada. Revisa siempre que el código sugerido cumpla las reglas de Next.js 16 de arriba.

## Flujo de trabajo con Git

### Ramas

- `main`: versión estable, la que se entrega. Nadie trabaja aquí directamente.
- `develop`: donde se junta el trabajo de todos.
- `feature/<modulo>-<tarea>`: una rama por tarea. Ejemplo: `feature/ofertas-listado`. Para correcciones, `fix/<tema>`; para documentación, `docs/<tema>`.

### Pasos para cada tarea

1. Actualizar `develop`:

   ```bash
   git switch develop
   git pull
   ```

2. Crear la rama de la tarea:

   ```bash
   git switch -c feature/ofertas-listado
   ```

3. Trabajar y hacer commits pequeños (cada vez que algo funcione y se pueda describir en una línea).

4. Antes de subir, comprobar que todo pasa:

   ```bash
   npm run format
   npm run check
   npm run build
   ```

5. Subir la rama:

   ```bash
   git push -u origin feature/ofertas-listado
   ```

6. Abrir un Pull Request en GitHub hacia **`develop`** (no hacia `main`). La plantilla trae el checklist.

7. Esperar una aprobación y luego hacer merge.

8. Borrar la rama cuando ya esté unida, en GitHub y en tu computadora (`git branch -d feature/ofertas-listado`).

### Mensajes de commit

Formato [Conventional Commits](https://www.conventionalcommits.org/), en inglés: `type: short description in lowercase`

| Tipo       | Cuándo                                     |
| ---------- | ------------------------------------------ |
| `feat`     | Algo nuevo                                 |
| `fix`      | Corrección de un error                     |
| `style`    | Cambios visuales o de CSS                  |
| `refactor` | Reorganizar código sin cambiar lo que hace |
| `docs`     | Documentación                              |
| `test`     | Pruebas                                    |
| `chore`    | Configuración o mantenimiento              |

Ejemplos:

```
feat: add offers list with search and filters
fix: keep form values after validation error
docs: mark offer detail as done in readme
```

### Pull Requests

- Un Pull Request por tarea, no uno gigante por módulo.
- En la descripción, explicar qué se hizo y cómo probarlo.
- Si el PR resuelve un issue, escribir `Closes #N` en la descripción.
- Toda rama necesita **una aprobación** de otro integrante antes de unirse a `develop`. Nadie aprueba su propio PR.
- Si hay conflictos, los resuelve quien abrió el PR.
- Al terminar un requisito, actualizar la tabla "Estado de los requisitos" del README en el mismo PR.
