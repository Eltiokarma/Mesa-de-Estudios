# Propuesta: «Extrapolación y lectura crítica» (`razonamiento-verbal.extrapolacion`)

10 dic 2026 · Etapa 16 · Encargo: `docs/metodo/unidad/etapa-delegada.md` (criterio delegado). Modelo: `inferencias` (Etapa 14).
El constructor anterior se cortó por límite de uso; un segundo constructor terminó las fases 1 a 5 el mismo día y completó
este documento. El guion detallado sigue en la cabecera de `contenido/teoria/razonamiento-verbal/extrapolacion.js`.

## Ideas (cuatro, todas con pieza `rv-soporte`)
| # | id | Título | Objeto (juego) | Misión | Predice |
| --- | --- | --- | --- | --- | --- |
| 1 | `caso-nuevo` (rehecha) | Llevar la relación a otro caso | Folleto de la totora (muelle de Puno) contra tres casos: laguna baja, río, laguna honda | El caso al que sí se lleva el folleto (laguna baja) | El chuño en un pueblo que hiela y del que no se dice el sol: «depende» |
| 2 | `condicional` (rehecha) | Si pasa esto, pasa aquello | Aviso de la feria del libro (biblioteca de Lampa); motor de tabla de casos | El caso en que el aviso deja algo seguro (llueve) | Puente colgante abierto: el río no creció (contrarrecíproco; el juego no lo muestra) |
| 3 | `mundos-posibles` (rehecha) | Qué queda en otro mundo | La escuela de Huancho; motor de dependencias (sigue, cambia, sin apoyo) | El cambio que deja tres oraciones en pie | Feria con dos causas: sin la subida del pasaje, «igual pudieron llegar menos» |
| 4 | `criterio-del-autor` (nueva) | Lo que el autor aprobaría | Celulares en clase (periódico mural), cuatro propuestas | La propuesta que la alumna aprobaría | Tareas breves también en Robótica |

Cada idea: Lee (4 tarjetas, la primera con el soporte), Juega, Predice, Mira, regla con «Vale si», «En el mundo», 15 ejemplos
(5 de nivel 1 con Sí/No, 5 de nivel 2 con 3 opciones, 5 de nivel 3 de simulacro con A–E), «Así se resuelve» (4 hojas,
preguntas 16 a 19) y «Ahora tú» (6 textos). Colores de lectura: turquesa `c-i`, naranja `c-o`, violeta `c-f`.

## Glosario, historia y laboratorio
- Glosario (10): extrapolación, caso nuevo, condición, condicional, requisito, solo si, mundo posible, subjuntivo, principio, extremo.
- Historia: David Lewis (1973) y los canguros sin cola.
- Laboratorio (4 mesas, una por idea): Totora en otro lugar, «Si» y «solo si», La escuela de Huancho, Celulares en clase.

## «En el mundo» (uno por idea)
1. Papas del CIP en un «Marte» armado en Lima (CIP, 8 mar 2017: «indicios», no certeza).
2. Regla 12 del fútbol (IFAB): dos amarillas dan roja; una roja no dice dos amarillas.
3. Los simulacros nacionales del Indeci como mundo posible.
4. Constitución de 1993, art. 2, inc. 10, y la sentencia 1058-2004-AA/TC (el correo que la regla no nombra).

## Práctica (`plantillas/extrapolacion/`)
- Formato «predicciones», `TIPOS_POR_IDEA`: caso-nuevo `llevar`/`llevar-examen`; condicional `condicion`/`condicion-examen`;
  mundos-posibles `cambio`/`cambio-examen`; criterio-del-autor `autor`/`autor-examen`. Nivel 2: correcta y 3 de sus 4
  trampas; examen: las 5.
- Banco: 24 textos propios, 6 por idea (ninguno de la teoría). Cada trampa es de una familia con su código (RVX1–RVX3 de
  esta unidad, más RV7, RV8, RV9, RV11, RV12, RV33, RV34, RV36, RV63, RVR2, RVR3, RVD3, RVK3, RVS3); el generador rechaza
  un texto si la respuesta trae una palabra absoluta que el texto no tiene, si dos trampas son de la misma familia, etc.
- `casos.json`: 24 casos, uno por texto, con la respuesta escrita aparte. Papel: 8 problemas con Datos, la correcta en
  C, A, D, B, E, B, D, C (el generador la fija para las semillas del papel).
- Prueba: juez aparte (un trozo que solo trae la correcta, releído a mano), 600 semillas, fugas en total y por idea con
  la vara de azar ± 10 en las dos direcciones.

## Avance
`prediccionEX`/`estudiadaEX` en `REHECHAS_E6` (`nucleo/avance.js`): conservó caso-nuevo, condicional y mundos-posibles,
los tres con otra Predice, y sumó criterio-del-autor. Prueba en `nucleo/avance.test.js`.

## Ítems para la prueba del curso
`ex-01` y `ex-02` quedan reservados sin crear: razonamiento verbal no tiene prueba en `catalogo/pruebas/`.

## Decisiones tomadas (Gerson revisa después)
1. Cuatro ideas; la cuarta es nueva (San Marcos pregunta «qué medida aprobaría el autor»). Descartado: voces, fuentes y argumentos de la investigación (son de otras unidades).
2. Tres códigos nuevos, hipótesis: RVX1, RVX2 y RVX3 (fila en el informe; `herramientas/codigos-verbal.js` acepta «RVX»).
3. «Supuesto» no se usa con otro sentido que el de Inferencias; se dice «caso», «cambio», «imagina».
4. Sin ítems `ex-01`/`ex-02`: razonamiento verbal no tiene prueba en `catalogo/pruebas/`.
5. Historia: David Lewis, 1973 (los canguros). «En el mundo»: papas del CIP en un «Marte» simulado, regla 12 del fútbol, simulacros del Indeci y la sentencia 1058-2004-AA/TC (verificados por búsqueda web el 10 dic; conviene releer las fuentes primarias).
6. Práctica con 6 textos por idea (24) y vara de fugas de azar ± 10 por idea en las dos direcciones; para reequilibrar se
   reescribieron respuestas de textos viejos («Tomás queda fuera de la final.», «Depende de si muestra su recibo de
   luz.», etc.). Decidido por la sesión, Gerson revisa después. Descartado: dejar la vara en ≤ 50 %.
7. En el papel, la letra de la correcta se fija por semilla (C, A, D, B, E, B, D, C) en vez de salir del barajado, que
   dejaba seis «A» de ocho. Decidido por la sesión, Gerson revisa después.
8. En las ecuaciones de la unidad, la flecha va pegada a lo que sigue (`' →\u00a0'`), como en Inferencias, para que no
   quede sola al final del renglón. Decidido por la sesión.

## Estado al cerrar el constructor (10 dic)
- **Fases 1 a 5 cerradas.** Lo que faltaba al parar se hizo en esta sesión.
- **Fugas de la teoría** (ejemplos, Predice, «Así se resuelve» y «Ahora tú»; prueba propia, azar ± 10 por idea): quedaban
  fuera idea 2 «la que niega» (35 %) e idea 4 «la más larga en palabras» (35 %). Se cambiaron tres respuestas o
  trampas: horno → «Al horno todavía le falta calentar.»; congelador → «La puerta siguió cerrada en la tarde.»; sendero
  de Tinajani, trampa «Que pague una multa por salir a tomar la foto.». Ahora ninguna regla se aparta más de 8 puntos
  del azar, en la unidad ni por idea. La prueba propia: 43 de 43.
- **Práctica:** el banco pasó de 3 a 6 textos por idea (12 nuevos: quinua, bus, alpaca, riego, sala, leche, tejedoras,
  dental, techo, bicicletas, cajones, pantalla) y se reequilibraron largo, repetición y marcas (duda, niega, «no se
  sabe», coma, «igual», conector) en los viejos. Peor desvío por idea: 7,7 puntos (1500 semillas por idea). La prueba
  volvió a la vara de azar ± 10 por idea, en las dos direcciones (antes, ≤ 50 %). 34 pruebas en verde.
- **Claves releídas a mano:** las 60 de los ejemplos, las 4 hojas, los 6 «Ahora tú» y la Predice de cada idea, y los 24
  textos de la práctica. Ninguna con dos respuestas defendibles.
- **Capturas miradas** (Juega, Predice, regla de cada idea; ejemplos y «Ahora tú» de muestra): sin rótulos encimados ni
  pantallas de error; el juego de la idea 2 no muestra el contrarrecíproco que pide la Predice. 92 capturas, sin md5
  repetidos.
- **Ecuaciones a 390 px:** salían 5 renglones partidos después de «→»; la flecha va pegada a lo que sigue
  (`' →\u00a0'`). `herramientas/ecuaciones-ancho.js`: todo cabe.
- **Validador con `calidad: 2` simulada, 400 semillas:** 0 problemas, 0 pendientes. Regla del papel simulada: sin fallas.
- **Códigos RVX1–RVX3:** filas en el informe; `herramientas/codigos-verbal.js` no ordenaba los RVX (daba NaN y movía
  RV67 y RV68 al final del JSON): se agregó RVX a la clave de orden y se regeneró `codigos.json` (solo suma los tres).
- **Falta (cierre delegado):** lector en frío y auditoría; releer las fuentes primarias de «En el mundo».
