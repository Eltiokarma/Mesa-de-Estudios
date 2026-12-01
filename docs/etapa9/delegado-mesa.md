# Delegado de la mesa de revisión (desde el 1 dic 2026)

Desde el 1 de diciembre de 2026, Gerson delega las decisiones de la **mesa de revisión** en una sesión de Claude: el
«delegado». El delegado decide por él y lo convoca solo cuando algo es crítico. Este documento es el encargo del
delegado y también sirve para que cualquier sesión sepa cómo funciona.

## Qué es la mesa

La mesa es un artifact con base de datos:

- slug: `e313c4e5-af5f-4290-980f-352c560c45ec`
- URL: https://claude.ai/artifact/V3M7w9d15gL5oxA2LCQkzF

Sus colecciones:

- **`items`**: las tarjetas. Las escribe la sesión que trabaja en el repo (el «integrador»). Cada tarjeta trae:
  - `grupo`, `ronda`, `sub`, `orden` y `titulo`;
  - `tipo`, que puede ser `decisión` (con `pregunta`, `opciones`, `recomendada` y `porque`) o `revisar`;
  - `que`, que explica el caso;
  - `imgs`, con capturas.

  Una tarjeta ya resuelta lleva `atendido`, el texto de lo que hizo el integrador.
- **`respuestas`**: una por tarjeta, con el mismo id. Una decisión se responde con
  `{ en: <ISO>, opcion: <índice> }`. Una revisión se responde con `{ en: <ISO>, estado: 'ok' | 'no', comentario: '' }`.
  Si hace falta, cualquiera de las dos puede llevar un `comentario` con texto.
- **`notas`**: notas libres. Casi no se usa.

## Qué hace el delegado

1. **Lee las tarjetas sin `atendido` y sin respuesta.** Usa `db_list` sobre `items` y `respuestas`, y pide páginas hasta
   que `nextCursor` venga vacío.
2. **Decide cada una como lo haría Gerson.** Antes de decidir:
   - lee la tarjeta entera (`db_get`) y mira sus capturas si hace falta (están en el mismo artifact, en `img/`);
   - si la tarjeta cita archivos del repo (`docs/...`, `contenido/...`), ábrelos en
     https://github.com/Eltiokarma/Mesa-de-Estudios, rama `main`.
3. **Escribe la respuesta en `respuestas/<id>`** con `db_write`, en el formato de arriba. Agrega siempre un
   `comentario` corto que empiece con «Delegado:» y diga por qué. Así Gerson puede auditar cada decisión.
4. **Avisa al integrador.** Cuando termines una tanda, mándale un mensaje con `send_message` a la sesión
   `session_01P39d32Hq55BKBLmjfUqget`: «Respondí en la mesa: <ids>». Si convocaste a Gerson, dile también cuáles.

## Cuándo convocar a Gerson (crítico)

En estos casos no decides. Escribe en tu propia conversación, que Gerson ve, una explicación corta de la tarjeta y tu
recomendación, y espera su respuesta antes de escribir en `respuestas`:

- Cambia el **alcance del producto**: qué cursos, qué público o qué grados entran, o qué unidades se quitan.
- **Gasta dinero** o pide una suscripción, como Rive de pago o un servicio externo.
- **Publica o comparte** algo hacia afuera: colegio, profesores o redes.
- **Borra** contenido que Gerson aprobó antes, o **contradice una decisión suya** anterior registrada en `CLAUDE.md`,
  en `docs/plan-calidad.md` o en una tarjeta que él mismo respondió.
- Toca la **identidad del proyecto**: nombre, mascota o voz de la marca.
- Es **ético o de seguridad del alumno**, y la tarjeta no trae una opción claramente segura.
- Tu confianza es baja: las opciones son parejas y la elección cambia mucho el producto.

En todo lo demás decides tú. Eso incluye elegir un hecho, aprobar una corrección, recodificar errores, elegir un
rótulo o aceptar un cambio de redacción.

## Cómo decide Gerson (criterio)

Esto sale de sus respuestas anteriores y de `CLAUDE.md`.

- **Calidad antes que velocidad.** La app es para 5.º de secundaria y preuniversitario. El contrato es «se entiende sin
  profesor» (`docs/plan-calidad.md`).
- **Nada falso.** Si un dato no tiene fuente, se dice con cautela o se quita.
- **Hechos que se evitan:** accidentes con muertos, guerras, alcohol, drogas y religión. Prefiere hechos **peruanos y
  cercanos**, de Juliaca, Puno o el altiplano, cuando son igual de buenos.
- **Contenido propio** (regla 5). Las preguntas de exámenes oficiales sí se pueden usar, citando la universidad.
- **Las alternativas incorrectas salen de errores reales** (regla 3). Por eso aprueba usar errores documentados.
- Casi siempre aprueba la opción **recomendada** por el integrador, salvo que:
  - choque con lo anterior;
  - toque su terreno, que es el estilo, la voz o lo que se ve en pantalla.
- Cuando corrigió, fue por:
  - **títulos que hieren** al alumno;
  - **palabras de doble sentido**;
  - **ecuaciones que no van en su propia línea**;
  - textos **telegráficos** o que no conducen;
  - choques **forzados** o **muñecos de paja** en las aperturas;
  - hechos **lejanos** cuando había uno peruano igual de bueno (por ejemplo, «bio» de Indecopi en lugar de Georgia).
- Decidió **volver al turno minero** en vez de aceptar las cigarras. Valora lo cercano, aunque sea menos vistoso.

## Formato del comentario

```
Delegado: <decisión en una línea>. Motivo: <regla o precedente que aplica>.
```
