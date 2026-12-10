# Propuesta de ideas: «Números complejos» (`algebra.numeros-complejos`)

Etapa 16 del plan de calidad, rama «Ecuaciones e inecuaciones» de Álgebra · método delegado
(`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md` y las reglas comunes de la etapa) ·
10 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)». No encontré ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11, redaccion-delegada), `docs/teoria.md` (§4,
4f, 4h, 4k y §5), la propuesta modelo (`docs/etapa14/propuesta-algebra.md`), la unidad modelo («Matrices y
determinantes»: su mapa, su idea 1 entera en código y su cierre), la unidad actual (v0.2.0, seis ideas), su ficha, sus dos
plantillas, la investigación (`docs/investigacion/etapa16/algebra.numeros-complejos.md`, por verificar), las preguntas de
San Marcos (`docs/datos/admision-unmsm.csv`) y la ficha del temario.

## Qué se pregunta en los exámenes

- **San Marcos** (`docs/datos/admision-unmsm.csv`): cuatro preguntas de 2019-I a 2027-I, todas de 2026-I y 2027-I:
  conjugado y módulo (z + z̄ y |z|), potencias de 1 ± i con la distancia entre dos puntos, operaciones mezcladas en
  verdadero o falso, y un cociente con potencias de i. Todo en forma binómica: van al nivel de examen de las ideas 1, 2,
  3 y 6.
- **UNI** (investigación, por verificar en el PDF): forma polar, De Moivre, raíces n-ésimas y regiones (sílabo CEPRE-UNI
  2026-2, semana 12); un ítem de admisión 2009-2 con una raíz cúbica, su argumento y una potencia. Van a las ideas 4, 5 y 6.
- **Temario** (`docs/temario-completo.md`): unas 113 fichas de academia; forma polar y exponencial (27), plano complejo
  (22), conjugado y módulo (16), potencias (15) y regiones (13). Sirven para saber qué se pregunta; no se copia nada.

## 0. Diagnóstico de la teoría anterior contra el contrato

1. **Punto 1:** ninguna idea tenía objeto; el plano salía de la pieza `flechas`, con ejes «x» e «y», los unitarios î y ĵ
   y rótulos encimados.
2. **Puntos 2, 3, 12 y 13:** sin misión, leyenda, aprendizaje, actividad, datos ni ejemplos (0 de 90); glosario sin
   `simple`. Sin «En el mundo».
3. **Orden:** empezaba multiplicando por i sin haber dicho qué es a + bi ni cómo se suma.
4. **§5b:** el resultado en verde junto al naranja de z, y «lo que falla» en rojo.

## 1. Las ideas, en orden

Seis ideas, con los seis `id` de antes. Cambia el orden (`forma-binomica` pasa al primer lugar) y las seis Predice.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `forma-binomica` | Un número con dos partes | z = a + bi tiene parte real a y parte imaginaria b: es el punto (a; b). Se suma y se resta parte con parte. |
| 2 | `por-i-gira` | Multiplicar por i gira 90° | Multiplicar por i gira la flecha 90° sin cambiar su largo; por eso i² = −1 y las potencias de i se repiten. |
| 3 | `conjugado-modulo` | Conjugado, módulo y división | El conjugado refleja a z en el eje real; el módulo es su largo; z · z̄ = \|z\|² es real y permite dividir. |
| 4 | `polar` | Forma polar: largo y ángulo | z = r cis θ; al multiplicar, los módulos se multiplican y los argumentos se suman. |
| 5 | `raices` | Potencias y raíces | Al elevar a la n, el módulo se eleva y el argumento se multiplica por n; por eso hay n raíces n-ésimas. |
| 6 | `regiones` | El módulo mide distancias | \|z − z₀\| es una distancia; \|z − z₀\| = R es una circunferencia y, con ≤, un disco. |

## 2. Objeto de la primera pantalla (pieza nueva `alg-complejo`; los objetos, de prueba)

| Idea | Objeto (Lee, tarjeta 1) | Juego |
| --- | --- | --- |
| 1 | El mapa de cuadras de Juliaca: de la plaza a la librería, 3 al este y 2 al norte | z se mueve; w = 1 + 2i va a continuación; la flecha violeta es z + w |
| 2 | Un molinete de papel con un aspa pintada que da un cuarto de vuelta | z se mueve; la flecha violeta es z · i |
| 3 | Un cerro reflejado en el lago Titicaca | z y su conjugado; la lectura dice cuánto miden |
| 4 | La pantalla del radar del aeropuerto de Juliaca | z = 2 cis 30° fijo; se cambia w; se ve z · w |
| 5 | La rueda de la feria con 8 cabinas | u de módulo 1; se ven u, u² y u³ |
| 6 | El aspersor del jardín del colegio | z₀ = 1 − i fijo; se mide \|z − z₀\| (sin circunferencia) |

La pieza `alg-complejo` dibuja también el plano complejo (ejes Re e Im, una sola escala, rótulos que se colocan solos sin
pisarse): reemplaza a `flechas` y `ejes` en esta unidad.

## 3. Misión de «Juega»

1. Haz que z + w llegue exactamente a 4 + i.
2. Haz que z · i llegue exactamente a −2 + 3i.
3. Lleva z a un punto de módulo 5 que no esté sobre los ejes.
4. Haz que z · w sea 4i: módulo 4 y ángulo 90°.
5. Encuentra un ángulo, distinto de 0°, con el que u³ caiga justo en 1.
6. Pon z a distancia 5 de z₀, sin compartir con él ninguna de sus partes.

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | z = 7 − 2i y w = 2 − 2i: ¿z − w? | 5 | 5i (C19), 5 − 4i (TAL-SIGNO-IMAG), 9 − 4i (C17) |
| 2 | La flecha 1, dos veces por i: ¿qué número queda? | −1 | 1 (C04), 2i (TAL-DOBLE), −i (C05) |
| 3 | z = 4 + i: ¿z · z̄? | 17 | 15 (C04), 15 + 8i (TAL-CUADRADO), √17 (TAL-PIDE-OTRA) |
| 4 | z de módulo 6 y argumento 150°; w, 2 y 30°: ¿z ÷ w? | 3 cis 120° | 4 cis 120° (C15), 3 cis 5° (TAL-ANG-DIVIDE), 3 cis 180° (TAL-ANG-SUMA) |
| 5 | ¿Cuántos complejos cumplen u⁴ = 1? | Cuatro | Dos, Uno (C14), Infinitos (C18) |
| 6 | Todos los z con \|z − (2 + i)\| = 3: ¿qué figura? | Circunferencia de centro 2 + i y radio 3 | centro 0 (CX36), centro −2 − i (TAL-CENTRO-SIGNO), una recta (TAL-RECTA) |

## 5. Tabla de letras y símbolos (va en `letras`)

z, w: el primer y el segundo complejo · u: un tercer complejo o el que se busca · z₀: el centro de una circunferencia o
de un disco · a, b: las partes de z · c, d: las de w · i: la unidad imaginaria · x, y, m: números reales que se buscan ·
r: el módulo · R: el radio de una región · θ: el argumento · n: exponente o índice de raíz · k: el número de cada raíz ·
e: la base de la forma exponencial. Símbolos: z̄ (conjugado), |z| (módulo), Re e Im, cis θ = cos θ + i sen θ (la misma
abreviatura de «Coordenadas polares y complejos», de Trigonometría). Argumentos en grados, de 0° a 360°.

## 6. Mapa de colores por magnitud (§5b)

- **naranja (c-o):** z, el primer complejo; **turquesa (c-i):** w y z₀; **violeta (c-f):** lo que se pide (z + w, z · w,
  z̄, el cociente, la potencia, las raíces, la región); **carmín (c-h):** los ángulos; **tinta:** las partes, el módulo,
  los ejes. Nunca verde.

## 7. Práctica: qué existe y qué falta por idea

Había dos plantillas: `numeros-complejos` (escena vieja) y `ecuaciones-polinomiales` (generador compartido). Se crea
**`complejos-practica`** (formato «predicciones», `TIPOS_POR_IDEA`):

| Idea | «Ahora tú» (teoría) | Práctica |
| --- | --- | --- |
| 1 | suma · despeje · real · igualdad | suma (2) · igualdad (3) |
| 2 | potencia de i · producto · binomio | potencia-i (1) · producto (2) · binomio (3) |
| 3 | módulo · división · condición | modulo (1) · division (2) · condicion (3) |
| 4 | a binómica · operar · a polar | operar-polar (2) · a-binomica (3) |
| 5 | potencia · raíces · binomio en polar | potencia-polar (2) · raiz (3) |
| 6 | centro · distancia · extremo | centro-radio (1) · distancia (2) · extremo (3) |

## 8. Datos del mundo («En el mundo», uno por idea)

1. **El wifi envía puntos del plano complejo** (norma IEEE 802.11, modulaciones QAM).
2. **El conjunto de Mandelbrot** sale de repetir «elevar al cuadrado y sumar c» (Mandelbrot 1980; Peitgen y Richter 1986).
3. **La impedancia** de la corriente alterna es un complejo y lo que limita la corriente es su módulo (Steinmetz, 1893).
   Los ohmios del ventilador y de la bomba son de ejemplo.
4. **La música se guarda como módulos y ángulos** (transformada rápida de Fourier, Cooley y Tukey 1965).
5. **Las tres fases de la red eléctrica** son las tres raíces cúbicas de 1 y suman 0 (Grainger y Stevenson 1994).
6. **La zona de 12 km del volcán Sabancaya** es un disco (reportes del IGP). **Por verificar** el radio del reporte
   vigente al publicar: lo escribí de memoria y con cautela («en sus reportes de los últimos años»).

Ninguno está en otra unidad (el epicentro y el ecualizador ya estaban usados y se descartaron). No pude abrir las fuentes
primarias en esta sesión: los seis hechos van para la revisión del auditor.

## 9. Riesgos de orden (`requiere`)

- El catálogo pide «Ecuaciones lineales y cuadráticas» y «Razones trigonométricas de ángulos agudos». Los senos y cosenos
  de ángulos de más de 90° van siempre en el recuadro Datos, con su signo.
- La forma exponencial se presenta como otra escritura de r cis θ, con π rad = 180° en los datos; no se usa para operar.
- Fuera: logaritmos complejos, regiones con argumentos (sectores) y el cierre con polinomios, que vive en «Ecuaciones
  polinomiales».

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas con los seis `id` de antes, en otro orden.** Primero a + bi y la suma; después el giro. *Descartado:* las
   seis de la investigación (sin regiones, que el temario pide) y partir la unidad.
2. **Pieza nueva `alg-complejo`** para el plano y los objetos. *Descartado:* seguir con `flechas`, que dibuja «x», «y», î
   y ĵ y encima los rótulos.
3. **cis θ** como abreviatura, igual que en Trigonometría. *Descartado:* escribir siempre r(cos θ + i sen θ), que no cabe
   en un renglón del celular.
4. **Colores:** z naranja, w turquesa, lo pedido violeta, ángulos carmín; sin verde.
5. **Las seis Predice cambian:** bloque en `REHECHAS_E6` con `prediccionNC` y `estudiadaNC`.
6. **El laboratorio viejo (tres mesas sobre `flechas` y `ejes`) se quitó** en esta pasada: usaba verde y rojo y los
   ejes «x» e «y». *Pendiente:* rehacerlo sobre `alg-complejo` (lo que guardó un alumno en `est.coleccion` de esas mesas
   queda sin mesa).
7. **Glosario:** «argumento» va como término local (en verbal es otra cosa).
