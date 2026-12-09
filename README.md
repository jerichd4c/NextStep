# NextStep

Plataforma de perfiles profesionales y ofertas de empleo hecha con Next.js para la materia Manejo de Frameworks (URU). Las personas presentan su experiencia, publican ofertas y se postulan adjuntando un archivo. Los perfiles y el detalle de las ofertas se generan en el servidor en cada solicitud (SSR).

Para las reglas del equipo (cómo está organizado el código, convenciones y flujo con Git) lee el [CONTRIBUTING.md](CONTRIBUTING.md) antes de escribir código.

## Requisitos

- Node.js 20.9 o superior
- npm
- Git
- Las credenciales de Supabase del proyecto (te las pasa Sebastián por privado)

## Instalación y ejecución

1. Clonar el repositorio y entrar a `develop`:

   ```bash
   git clone https://github.com/jerichd4c/nextstep.git
   cd nextstep
   git switch develop
   ```

2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Crear el archivo de variables de entorno a partir del ejemplo:

   ```bash
   cp .env.example .env.local
   ```

   En PowerShell: `Copy-Item .env.example .env.local`

   Luego completar `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` con los valores del proyecto. **Nunca subas `.env.local` al repositorio.**

4. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   La aplicación queda en http://localhost:3000

### Base de datos desde cero

La base de datos ya está creada en el proyecto de Supabase del equipo. Solo si necesitas crear otra (por ejemplo, un proyecto de Supabase propio para probar), ejecuta en el **SQL Editor** de Supabase, en este orden:

1. [`supabase/schema.sql`](supabase/schema.sql): tablas, permisos y políticas.
2. [`supabase/seed.sql`](supabase/seed.sql): usuarios y ofertas de demostración.

## Usuarios de demostración

El inicio de sesión es simulado: en `/login` se elige una persona de la lista y no se piden contraseñas.

| Usuario     | Rol                     | Tiene ofertas publicadas |
| ----------- | ----------------------- | ------------------------ |
| Ana Torres  | Desarrolladora Frontend | 1                        |
| Luis Méndez | Reclutador técnico      | 3                        |
| María Pérez | Desarrolladora Backend  | 2                        |

## Comandos

| Comando                | Para qué sirve                                              |
| ---------------------- | ----------------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo                                      |
| `npm run build`        | Compila la versión de producción (detecta errores de SSR)   |
| `npm run start`        | Sirve la versión compilada                                  |
| `npm run lint`         | Revisa el código con ESLint                                 |
| `npm run typecheck`    | Revisa los tipos de TypeScript                              |
| `npm run format`       | Formatea todo el código con Prettier                        |
| `npm run format:check` | Comprueba el formato sin cambiar nada                       |
| `npm run check`        | Lint + tipos + formato juntos (correr antes de cada commit) |

## Tecnologías

| Herramienta             | Para qué                                                  |
| ----------------------- | --------------------------------------------------------- |
| Next.js 16 (App Router) | Framework: rutas, SSR, Server Components y Server Actions |
| React 19                | Componentes, `useActionState` para formularios            |
| TypeScript              | Tipos compartidos entre módulos                           |
| Tailwind CSS 4          | Estilos y diseño adaptable                                |
| Supabase (Postgres)     | Perfiles, ofertas y postulaciones                         |
| Supabase Storage        | Archivos adjuntos de las postulaciones                    |
| Zod                     | Validación de formularios en el servidor                  |
| ESLint, Prettier        | Calidad y formato del código                              |

## Estructura del proyecto

```
src/
  app/                    rutas (cada carpeta es una URL)
    layout.tsx            barra de navegación, <main> y pie de página
    page.tsx              inicio
    login/                inicio de sesión simulado (formulario de referencia)
    perfiles/             listado de perfiles (página SSR de referencia)
    error.tsx             error general
    not-found.tsx         página 404
  components/
    layout/               SiteHeader, NavLink, UserMenu
    ui/                   kit compartido: Button, Field, Alert, EmptyState, Spinner, Avatar
  lib/
    types.ts              tipos de Profile, Offer, Application
    session.ts            getCurrentUser() y requireUser()
    session-actions.ts    signIn() y signOut()
    format.ts             formatMonth, formatDate, formatFileSize
    supabase/server.ts    cliente de Supabase (solo servidor)
    data/                 funciones que leen y escriben en Supabase
    validation/           esquemas Zod y tipo FormState
supabase/
  schema.sql              tablas, permisos y políticas
  seed.sql                datos de demostración
```

## Equipo y responsabilidades

### Sebastián Cohen (jerichd4c) - Líder técnico

Hecho (base del proyecto):

- Configuración: Next.js, Supabase, Tailwind, ESLint, Prettier
- Modelo de datos, datos de demostración y capa de datos
- **Inicio y cierre de sesión simulados** (requisito 1)
- Layout, navegación, kit de componentes y páginas de error y 404
- Listado de perfiles (`/perfiles`)

Módulo **Postulaciones**:

- Postulación con mensaje y archivo adjunto en `/ofertas/[id]/postular` (requisito 8)
- Adjuntos: agregar, cambiar, quitar, validar tipo y tamaño, y abrir después (requisito 9)
- Mis postulaciones en `/postulaciones`, sin duplicados (requisito 10)

### Jesús Quintero (JesusQG)

Módulo: **Perfil**

- Perfil público en `/perfiles/[id]` con nombre, foto, presentación, experiencia, formación y habilidades (requisito 2)
- Edición del perfil del usuario activo en `/perfil/editar` (requisito 3)

### Gianpaolo Strada (GianpaoloStrad)

Módulo: **Ofertas**

- Listado en `/ofertas` (requisito 4)
- Búsqueda por texto y filtros por ubicación y modalidad (requisito 5)
- Detalle en `/ofertas/[id]` con acceso a la postulación (requisito 6)
- Crear, editar y retirar ofertas del usuario activo (requisito 7)

### Todos

Cada quien aplica en su módulo los requisitos transversales: formularios validados (11), rutas que funcionan al abrirse directamente (12), SSR en las páginas de detalle (13), estados de interfaz (14) y diseño adaptable y accesible (15).

## Estado de los requisitos

| #   | Requisito                    | Responsable | Estado    |
| --- | ---------------------------- | ----------- | --------- |
| 1   | Inicio y cierre de sesión    | Sebastián   | Hecho     |
| 2   | Perfil profesional           | Jesús       | Pendiente |
| 3   | Edición del perfil           | Jesús       | Pendiente |
| 4   | Listado de ofertas           | Gianpaolo   | Hecho     |
| 5   | Búsqueda y filtros           | Gianpaolo   | Hecho     |
| 6   | Detalle de oferta            | Gianpaolo   | Hecho     |
| 7   | Publicación de ofertas       | Gianpaolo   | Hecho     |
| 8   | Postulación                  | Sebastián   | Hecho     |
| 9   | Archivos adjuntos            | Sebastián   | Hecho     |
| 10  | Mis postulaciones            | Sebastián   | Hecho     |
| 11  | Formularios validados        | Todos       | En curso  |
| 12  | Navegación                   | Todos       | En curso  |
| 13  | SSR funcional                | Todos       | En curso  |
| 14  | Estados de interfaz          | Todos       | En curso  |
| 15  | Diseño adaptable y accesible | Todos       | En curso  |

Cada requisito tiene su issue en GitHub. Al terminar uno, actualiza esta tabla en el mismo Pull Request.
