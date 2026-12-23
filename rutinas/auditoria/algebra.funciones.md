# Auditoría de contenido: «Funciones y sus gráficas» (algebra.funciones)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`5-auditor.md` y de la tanda B1), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del
constructor: `docs/tanda-b1/propuesta-algebra.md`. Lector en frío: `rutinas/frio/algebra.funciones.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno en el código, con la cuenta rehecha a mano: respuesta, letra y el valor de cada
  distractor de los 30 de nivel 3. Sin errores.
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (2 400 preguntas, los 25 tipos), con un script
  propio que lee el texto que ve el alumno con un analizador de expresiones aparte y tantea en grillas (dominios,
  rangos, pisos), busca extremos, mira el signo a cada lado de una raíz y sigue un punto con una f de prueba. La
  marcada es la única que cumple y ningún distractor cumple: 0 fallas.
- Las 6 Predice con sus distractores, las 6 misiones, las reglas con su caso, las 6 preguntas de «En el mundo».
- Práctica `plantillas/funciones-practica/`: una muestra de los 18 tipos y los 8 problemas de papel, a mano; y los 10
  de papel de `funciones-dominio-rango`. Sin errores.
- Validador simulando `calidad: 2` (60 semillas) y reglas de papel: 0 y 0. Pruebas de la unidad, la pieza, la práctica,
  `funciones-dominio-rango`, `grafica-perillas` y la mesa 3D: 133 en verde.
- Mesa 3D (Mesa 7): `nucleo/kit/piezas/alg-recipiente-3d.js` y su prueba, sin diferencias con `origin/main`; la mesa
  dentro de la unidad es idéntica a la de `main` (en el laboratorio solo cambió una frase de la consigna de otra mesa,
  «La discontinua» por «La línea cortada»). Captura del laboratorio en claro y oscuro: se ve bien y nada se encima.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Idea 6, «Ahora tú» (tipo extremos) y ejemplo 8 | «¿Qué hace la gráfica … muy lejos hacia la izquierda?» con respuesta «Sube»: leyendo de izquierda a derecha la curva baja. Dos lecturas defendibles | Opciones «Se va hacia arriba / hacia abajo sin parar»; el ejemplo pregunta «¿se va hacia arriba o hacia abajo?» |
| M2 | Idea 2, «Ahora tú» | La voz («¿dónde está el vértice o a qué altura?») sale también en la recta y el taxi | «¿Es una recta o una parábola? Después, mira qué te piden.» |
| M3 | Idea 6, «Ahora tú» | La voz («Mira los exponentes y el signo de adelante») no sirve en el corte con el eje y ni en hallar a | «¿Te piden un corte, un rebote o lo que pasa lejos?» |
| M4 | Idea 2, título | «El vértice de la parábola», y la mitad de la idea es la función lineal | «Recta y vértice de la parábola» |
| M5 | Idea 6, título | «extremos» se lee como máximos y mínimos, que la idea no trae | «Raíces y término principal» |

## Menores
- Corregidas: sgn(−12) se comparaba con un 3 que no está; la regla de la idea 3 no decía cuándo sgn da cada valor; en
  Traslaciones 8 quedaba un renglón suelto «x + 3»; la rapidez del viento iba sin unidad; en el Juega de la idea 5 «la
  curva cortada» no se ve al abrir (ahora se dice que la turquesa empieza encima).
- Sin corregir: (a) rótulos de puntos como «(0; 0)» pisan un eje en Predice y Mira de la idea 5 (se leen); (b) «Arrastra
  los círculos» cuando hay uno solo es texto de la app, no de la unidad; (c) en el ejemplo 5 de la idea 2 la figura
  deja ver el vértice (no trae rótulo; nivel 1); (d) en tres ejemplos de nivel 1 el dato es la regla misma (es la
  aplicación directa); (e) el «Vale si» de la idea 4 menciona la división de funciones, que solo se ve en un ejemplo;
  (f) la cabecera de la tabla de Mira en la idea 4 trae √(x − 4) (es Mira, después de la Predice).

## «En el mundo»
No pude abrir las páginas (sin navegador hacia fuera en mi encargo): comparé cada texto con la cita que el constructor
dejó en el comentario de su bloque, y las cuentas las rehíce (10 °C y 5 km/h; 400 m; −7 // 2 = −4; 283,15 K y 161,75;
3:50 p. m.; 1,2³ = 1,728 y 2³ = 8). Lo que el texto afirma más allá de la cita:
- Golden Gate: la fuente da solo los 1280 m. «En los cálculos el cable se trata como una parábola» es el modelo de los
  libros (carga repartida a lo ancho), cierto y dicho con cautela, y la ficha de fuente dice qué respalda. Queda.
- Mareas: «la gráfica de mañana es casi la misma» está dicho con cautela. Queda.

## Qué no comprobé
- Las fuentes en línea (arriba). El tema oscuro de los momentos (solo el laboratorio). Las 75 capturas una por una: vi
  dos hojas de contacto (ideas 5 y 6) y el laboratorio; el resto lo cubre el lector en frío.
- La práctica en todas sus semillas: tiene su camino aparte en `generador.test.js`; yo solo rehíce una muestra.
- No corrí `teoria.test.js` ni la suite entera (los corre la sesión).

## Correcciones (23 dic)
Archivos: `contenido/teoria/algebra/funciones.js` y `funciones.test.js` (dos pruebas nuevas, «auditoría: …», que fallan
con la versión anterior; el comprobador de extremos acepta los dos textos, porque la Predice conserva el suyo).
Cambian dos títulos de idea: hay que correr `npm run catalogo` (lo hace la sesión).

## Decisiones para Gerson
1. Los dos títulos nuevos (ideas 2 y 6): decidido por la sesión, Gerson revisa después.
2. El dato del Golden Gate, con una fuente que solo respalda la distancia: se deja, con el modelo dicho como modelo.
3. La Predice de la idea 6 conserva «Sube sin parar / Baja sin parar» (pregunta hacia la derecha, sin ambigüedad) y
   «Ahora tú» dice «Se va hacia arriba…»: si se quiere un solo texto, hay que tocar la Predice y su registro de avance.

## Reglas que propondría para el validador
| Regla | ¿Automática? |
|---|---|
| La voz de «Ahora tú» no nombra un concepto que solo aparece en parte de sus tipos | Parcial (palabras clave por tipo) |
| «Sube/baja» como respuesta cuando el enunciado dice «hacia la izquierda» | Sí |
