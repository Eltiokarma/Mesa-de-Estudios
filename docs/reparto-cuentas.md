# Reparto entre las dos cuentas

Regla de Gerson (22 dic 2026): cada cuenta trabaja solo lo suyo. Antes de empezar algo, mira en qué lista está. Lo que no esté en ninguna no se empieza sin que Gerson lo asigne.

## Cuenta A

- Mesas 1 a 6 (rama `integracion/mesas-1-a-6`).
- Tabla periódica.
- «Ver el camino» (`docs/ver-el-camino.md`, `contenido/camino/`, `app/camino.js`, `nucleo/camino.js`).
- Mesa 8 (22 mesas 3D, ramas `mesa8/*`; ya en `main`).

## Cuenta B

- Mesa 7 (52 mesas; ya en `main`).
- Pantalla y auditoría del laboratorio (`docs/laboratorio.md`, `docs/auditoria-laboratorio.md`, `herramientas/laboratorio/`).
- «Juega» y «Mira» de la teoría.
- Las otras pestañas de la unidad.
- Práctica y simulacro.
- Los casos guardados.

## Archivos con dueño

Estos son de la cuenta B. La cuenta A no los reescribe: si necesita algo ahí, solo agrega lo necesario y lo dice en su tarjeta.

`app/app.js`, `app/estilos.css`, `app/teoria.js`, `nucleo/teoria.js`, `nucleo/kit/vivo3d.js`, `nucleo/avance.js` y `herramientas/laboratorio/`.

## Orden de entrada a `main`

1. «Ver el camino» (A).
2. Casos guardados (B).
3. Mesas 1 a 6 (A).
4. Tabla periódica (A).

## Cómo se entra

1. Trae el `main` más reciente a tu rama y conserva lo que trae.
2. Regenera el catálogo y los glosarios con `npm run catalogo`.
3. Usa la siguiente versión libre en `app/sw.js`.
4. Corre la suite completa y `herramientas/laboratorio/barrer.js` con `--que laboratorio`, `juega` y `mira`.
5. Deja la rama subida y las tarjetas listas en la Mesa de revisión. Nada se publica en `main` sin el visto bueno de Gerson.

Una sesión del modelo de frontera audita cada bloque antes de que entre; las demás avanzan y dejan sus apuntes en la Mesa de revisión (`herramientas/revision/LEEME.md`).
