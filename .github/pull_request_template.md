## Qué hace este PR

<!-- Una o dos líneas. Ejemplo: "Agrega el listado de ofertas con búsqueda por texto." -->

Closes #

## Cómo probarlo

1. Iniciar sesión como …
2. Ir a …
3. Debería verse …

## Checklist

- [ ] El PR va hacia `develop`
- [ ] `npm run check` pasa (lint, tipos y formato)
- [ ] `npm run build` termina sin errores
- [ ] Las rutas nuevas tienen su `loading.tsx`
- [ ] Las páginas de detalle traen el contenido en el HTML del servidor (Ctrl+U o `curl`)
- [ ] Muestra los estados de cargando, sin resultados, completado y error
- [ ] Los formularios muestran los errores junto a cada campo
- [ ] Probado en tamaño celular y computadora
- [ ] Probado solo con el teclado
- [ ] Las Server Actions vuelven a comprobar la sesión con `requireUser()`
- [ ] No hay `console.log` olvidados ni credenciales en el código
- [ ] Actualicé la tabla de requisitos del README (si terminé uno)
