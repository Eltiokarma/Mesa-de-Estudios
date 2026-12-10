# Propuesta de ideas: «Ángulo doble, mitad y triple»

`trigonometria.arcos-multiples` · Etapa 16 del plan de calidad, rama «Identidades» · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md` y las reglas comunes de la etapa) ·
10 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), la
propuesta de «Identidades fundamentales» (`docs/etapa14/propuesta-trigonometria.md`) y su idea 1 entera en código, con
sus ayudas, glosario, laboratorio y prueba propia; las piezas `trig-pos`, `trig-ct` y `trig-plano`; la teoría actual de
esta unidad (v0.1.0); su ficha del catálogo; sus plantillas (`trig-identidades`, `identidades-trig`); la investigación
previa (`docs/investigacion/etapa16/trigonometria.arcos-multiples.md`, por secciones); las once preguntas de San Marcos
de la unidad (`docs/datos/admision-unmsm.csv`) y la lista de hechos ya usados en «En el mundo».

---

## Lo que pregunta la admisión

San Marcos, 2019-I a 2027-I: once preguntas de la unidad. Nueve son de ángulo doble (seno del doble con una razón dada,
coseno del doble en una figura, tangente del doble, las auxiliares cot x − tan x y tan x + cot x, máximo de una
expresión reducida al doble), una de ángulo triple (producto de tres cosenos) y ninguna de ángulo mitad sola. CEPRE-UNI
(semanas 7 y 8) pide además degradación, mitad, triple y los ángulos 18° y 36°. Por eso el doble ocupa dos ideas y la
degradación una propia.

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cuatro ideas (`angulo-doble`, `degradacion`, `angulo-mitad`, `angulo-triple`) sin misión, leyenda, aprendizaje,
   actividad, ejemplos, «En el mundo» ni datos en los ejercicios.
2. **Punto 1:** ninguna idea abre con un objeto: la circunferencia sola (`trig-plano`) o curvas en ejes.
3. **Colores contra la rama:** θ naranja, 2θ carmín, θ/2 turquesa y 3θ verde. La rama decidió (Etapa 14): el ángulo en
   carmín, lo vertical naranja, lo horizontal turquesa, sin verde.
4. La tangente del doble no está, y es de lo que más pide San Marcos.
5. La práctica de la ficha no es por idea: `trig-identidades` mezcla arcos compuestos y múltiples sin `TIPOS_POR_IDEA`.

**Se quedan** los cuatro `id` y la mesa `doble-y-mitad` del laboratorio (rehecha con la rueda). **Entra**
`tangente-doble`. **Salen** las mesas `punto-a-punto` y `tres-candidatos` (curvas en ejes sin objeto); entra `dos-lados`.

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `angulo-doble` | El doble del ángulo | sen 2x = 2 sen x cos x y cos 2x = cos²x − sen²x: duplicar el ángulo no duplica el seno ni el coseno. |
| 2 | `tangente-doble` (nueva) | La tangente del doble | tan 2x = 2 tan x / (1 − tan²x); no existe si tan²x = 1; con tan x también salen sen 2x y cos 2x. |
| 3 | `degradacion` | Bajar la potencia | sen²x = (1 − cos 2x)/2 y cos²x = (1 + cos 2x)/2: un cuadrado se cambia por el coseno del doble, sin exponente. |
| 4 | `angulo-mitad` | El signo de la mitad | sen(x/2) = ±√((1 − cos x)/2) y cos(x/2) = ±√((1 + cos x)/2); el signo lo pone el cuadrante de x/2, no el de x. |
| 5 | `angulo-triple` | El triple y su cubo | sen 3x = 3 sen x − 4 sen³x y cos 3x = 4 cos³x − 3 cos x: el triple del ángulo trae un cubo, y no es el triple del seno. |

**Por qué este orden.** La 1 da el seno y el coseno del doble; la 2 los divide y cuida el denominador; la 3 despeja el
cuadrado de las tres formas del coseno del doble; la 4 es la 3 leída con x/2 y agrega el signo; la 5 suma el doble y el
simple, y cierra con problemas que mezclan todo.

**Lo que se da por sabido** (`requiere`: «Suma y diferencia de ángulos», que pide «Identidades fundamentales»): la
circunferencia de radio 1, los signos por cuadrante, la reducción al primer cuadrante, la pitagórica, tan x = sen x/cos x
y las fórmulas de la suma. «Suma y diferencia de ángulos» todavía no está rehecha: por eso las fórmulas de la suma se
escriben completas en «Mira» y van en los Datos cada vez que se usan (decisión 2).
**Lo que no entra:** suma a producto y producto a suma (unidad siguiente), ecuaciones con ángulo doble (ya está en
«Ecuaciones trigonométricas») y la tangente del triple.

## 2. Objeto de la primera pantalla (piezas sin cambios; dibujos de prueba)

| Idea | Objeto | Pieza | Qué mide del objeto |
| --- | --- | --- | --- |
| 1 | La rueda de la fortuna de radio 1 con dos canastillas: P gira x y D, el doble | `trig-pos`, rueda | La altura de P (sen x) y la de D (sen 2x) |
| 2 | La lámpara frente a la pared a 1 m: alumbra T y, al girar otra vez lo mismo, U | `trig-ct`, pared | La altura de T (tan x) y la de U (tan 2x) |
| 3 | La rueda con P y D | `trig-pos`, rueda | El cuadrado de la altura de P y el avance de D (cos 2x) |
| 4 | La rueda con P y M, que gira la mitad | `trig-pos`, rueda | El avance de P (cos x) y el de M (cos(x/2)) |
| 5 | La rueda con P y R, que gira el triple | `trig-pos`, rueda | La altura de P y la de R (sen 3x) |

La rueda y la lámpara son las de «Identidades fundamentales»: el alumno ya las conoce y aquí ganan una segunda
canastilla o un segundo haz. Ningún caso de esa unidad se repite.

## 3. Misión de «Juega»

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | x de 5° a 45°, de 5° en 5° | Sube la canastilla D hasta lo más alto de la rueda | 45° (D en 90°) |
| 2 | x de 10° a 30°, de 5° en 5° | Haz que la mancha U quede tres veces más alta que T | 30° |
| 3 | x de 0° a 90°, de 5° en 5° | Deja el cuadrado de la altura de P en 0,25 | 30° |
| 4 | x de 0° a 360°, de 20° en 20° | Deja a M con un avance de 0,5 | 120° (M en 60°) |
| 5 | x de 0° a 30°, de 5° en 5° | Sube la canastilla R hasta lo más alto de la rueda | 30° (R en 90°) |

## 4. La predicción de cada idea

Ninguna se ve en el juego (cada una usa un giro fuera del recorrido del control).

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | P gira hasta 60° y D llega a 120°. ¿Cómo queda la altura de D frente a la de P? | Igual | El doble (TRAM-LINEAL, hip.); más alta, pero menos del doble (TRAM-SIGUE, hip.); más baja (TRAM-BAJA, hip.) |
| 2 | La lámpara gira 60° y después otros 60°: el haz apunta a 120°. ¿Qué pasa con tan 2x? | Es negativa | Es el doble, 3,46 (TRAM-LINEAL); es positiva y mayor que 3,46 (TRAM-SIGUE); no existe (TRAM-NO-EXISTE, hip.) |
| 3 | P da una vuelta entera. ¿Cuántas veces sen²x llega a 1? | Dos | Una, como sen x (TRAM-CUADRADO-SIGNO, hip.); cuatro (TRAM-CUENTA-CEROS, hip.) |
| 4 | P está en 40° y M en 20°. P da una vuelta más y vuelve a su sitio. ¿Dónde queda M? | En el punto opuesto | En el mismo sitio (TRAM-VUELTA, hip.: E09 de la investigación); un cuarto de vuelta adelante (TRAM-MITAD-DE-MITAD, hip.) |
| 5 | P gira hasta 60° y R llega a 180°. ¿Cuánto vale sen 3x? | 0 | 2,6, el triple (TRAM-LINEAL); 0,65, el cubo (TRAM-POTENCIA, hip.); 0,87, igual que P (TRAM-IGUAL, hip.) |

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| x | el ángulo: el giro de la canastilla P o de la lámpara (como en «Identidades fundamentales») |
| P | la canastilla que gira x |
| D | la canastilla que gira el doble, 2x |
| M | la canastilla que gira la mitad, x/2 |
| R | la canastilla que gira el triple, 3x |
| O | el centro de la rueda o la lámpara |
| A | el punto (1; 0): donde parten las canastillas y el pie de la pared |
| T | la mancha del haz girado x en la pared (como en «Identidades fundamentales») |
| U | la mancha del haz girado 2x en la pared |
| n | un número entero |
| E | la expresión que se calcula o se simplifica |
| a, b | dos números cualesquiera en una identidad de álgebra |
| c | el número cos 20° (solo en «En el mundo» de la idea 5) |

2x, x/2 y 3x no son letras nuevas: son el doble, la mitad y el triple de x, y se leen así la primera vez.

## 6. Mapa de colores (§5b, la regla de la rama)

| Color | Magnitud |
| --- | --- |
| carmín (h) | los ángulos: x, 2x, x/2 y 3x, y sus arcos |
| naranja (o) | lo vertical: la altura (sen x, sen 2x, sen 3x, sen(x/2)) y las manchas en la pared (tan x, tan 2x) |
| turquesa (i) | lo horizontal: el avance (cos x, cos 2x, cos 3x, cos(x/2)) |
| violeta (f) | lo que se pide: el resultado y la respuesta |
| tinta | el radio 1, n, E, ejes y objetos |

Verde: no se usa. En una pantalla con dos alturas (la de P y la de D), cada una lleva su rótulo: el color dice la
dirección; la letra, de quién es.

## 7. Práctica y datos del mundo

**Práctica:** plantilla nueva `trig-multiples` (formato «predicciones»), con `TIPOS_POR_IDEA` (15 tipos, tres por idea,
del nivel 1 al de examen), `casos.json` verificado con un juez aparte (`plantillas/trig-multiples/juez.js`, que lee el
texto que ve el alumno) y `papel.json` con datos. `trig-identidades` (compartida con arcos compuestos, sin tipos por
idea) e `identidades-trig` (escena de tres unidades) van a «Más mesas del tema» con `rehacer` para esta unidad.

**«En el mundo»** (hechos nuevos, fuera de la lista de usados):
1. Galileo (1638): dos tiros con elevaciones que se pasan o se quedan cortas de 45° en lo mismo llegan igual de lejos,
   porque el alcance va con sen 2x.
2. John Machin (1706) calculó 100 cifras de π duplicando dos veces un ángulo de tangente 1/5.
3. Hay dos pleamares por día lunar: la marea de equilibrio depende de cos²x, que se repite cada media vuelta (NOAA).
4. La fórmula del semiverseno, sen²(x/2), con la que se calculan distancias entre dos puntos del mapa (Sinnott, 1984).
5. La trisección del ángulo: cos 3x = 4 cos³x − 3 cos x da una ecuación cúbica que regla y compás no resuelven (Wantzel, 1837).

## 8. Riesgos de orden con otras unidades

- «Identidades fundamentales» dejó el producto como sen x cos x: aquí se nombra sen 2x por primera vez y la idea 1 lo
  une con (sen x + cos x)² = 1 + sen 2x.
- «Ecuaciones trigonométricas» (calidad 2, otra rama) ya resuelve ecuaciones con sen 2x: aquí no se resuelven ecuaciones.
- «Funciones trigonométricas» usa el foco que parpadea 120 veces: no se repite; la degradación usa las mareas.
- La Predice de la idea 2 no repite la de «Circunferencia trigonométrica» (tan 90°): pregunta por el signo en 120°.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas; entra `tangente-doble`.** Motivo: San Marcos la pregunta sola y con sus auxiliares, y tiene una
   condición propia (el denominador). La investigación proponía seis (una más para las rutas de la tangente de la
   mitad y otra para elegir ruta): esas dos quedan dentro de las ideas 4 y 5 y de los ejemplos de nivel 3. Descartado:
   seis ideas (dos de ellas sin objeto propio ni predicción que no fuera de método).
2. **Las fórmulas de la suma van escritas en «Mira» y en los Datos**, porque «Suma y diferencia de ángulos» aún no
   está rehecha y un alumno puede llegar sin ellas. El seno del doble se demuestra además con un triángulo en la rueda
   (dos maneras de medir un área), sin la suma.
3. **El ángulo se llama x** (antes θ), en carmín; **sin verde**; colores por dirección, como en «Identidades
   fundamentales». Descartado: un color por ángulo (θ, 2θ, θ/2, 3θ), que dejaba al seno sin color fijo.
4. **Objetos:** la rueda de la fortuna con una segunda canastilla (D, M o R) y la lámpara con un segundo haz. Son los
   objetos de la unidad anterior de la rama; si Gerson quiere uno propio, la bicicleta (pedal y rueda) es el reemplazo.
5. **La tangente de la mitad entra sin raíz**, como (1 − cos x)/sen x; la forma con ± se menciona solo en un ejemplo.
6. **Práctica:** `trig-multiples` nueva; `trig-identidades` e `identidades-trig` pasan a «Más mesas del tema». El papel
   de `trig-identidades` (compartida con arcos compuestos) pasa a ser papel propio: cada problema dice su unidad.
7. **Errores:** TR12 (signo por cuadrante, de `docs/investigacion/trigonometria-ideas-erroneas.md`); los TRAM-* son
   hipótesis (E01, E02, E07, E08 y E09 de la investigación de la etapa, que tampoco los mide).
8. **Prueba del curso, a la reserva:** `am-01` (tan 2x desde tan x) y `am-02` (sen(x/2) con el cuadrante de x/2). El
   par `id-01` que ya está en las formas (cos 2x desde sen x) no se toca.
9. **Historia:** se queda la de al-Kashi y el seno de 1° (ecuación del ángulo triple), con fuente MacTutor.
10. **Avance:** los cuatro ids conservados cambian su Predice (marca `prediccionAM`); entra una idea, así que quien
    terminó las cuatro de antes conserva «Ya la estudié» (marca `estudiadaAM`).
11. **«En el mundo» sin volver a abrir las fuentes:** los cinco hechos son de fuentes conocidas y se citan por su
    título; no se pudieron abrir en esta sesión. Están dichos con cautela («en el modelo más simple», «sin aire»). El
    cierre debe verificarlos antes de publicar.

12. **El caso de la Predice de la mitad tampoco se ve en el juego** (decidido por la sesión del cierre del
    constructor, Gerson revisa después): el control de la idea 4 llega a 340° y no a 360°. Con 360°, P volvía a su
    sitio y M quedaba en el punto opuesto, que es justo lo que pregunta la Predice. La tarjeta «Qué mirar al jugar» dice
    «casi una vuelta entera». Descartado: dejar 360° (el juego respondía la predicción).
13. **Los rótulos de una altura van afuera del aro cuando adentro no caben** (misma sesión): en «Así se resuelve» de la
    idea 1, en el ejemplo 6 y en la regla de la idea 3, el rótulo de la altura chocaba con el radio, el aro o una
    cabina; ahora va a su lado, afuera de la rueda. En las Predice de las ideas 1 y 5, «0,87» va junto al pie de la
    altura, y el punto A se quitó de esas dos figuras (no hacía falta y se encimaba con el rótulo).
14. **La regla de la tangente del doble usa el caso del dibujo** (misma sesión): x = 30°, tan 60° = (2√3/3) ÷ (1 − 1/3) = √3.
    Antes la cuenta era la de 120° con un dibujo de 30°.
15. **Sin consejos de método en la práctica y el papel** (misma sesión): las frases de entrada de `trig-multiples`
    («la fórmula se usa dos veces», «el signo lo decide el cuadrante de x/2», «no hace falta hallar x»…) se cambiaron
    por el objeto (la rueda, la lámpara) o por «Un problema de examen sobre el ángulo x».
16. **«En el mundo»:** la marea ya no da en el párrafo la respuesta de su pregunta (12 h 25 min); el título del
    semiverseno pasa a «Distancias en el mapa con medio ángulo» (no consta que el celular use esa fórmula). Los cinco
    hechos siguen sin abrir en su fuente desde aquí (decisión 11): Galileo, Machin, NOAA, Sinnott y Wantzel son
    citas conocidas y los datos que se usan coinciden con ellas; el cierre debe confirmarlos.

## 10. Estado al cerrar el constructor (10 dic)

El primer constructor se cortó sin reporte final; una segunda sesión hizo el inventario completo y cerró la fase.

- Unidad rehecha en `contenido/teoria/trigonometria/arcos-multiples.js` (0.2.0, sin marca de calidad: se pone al
  integrar). Cinco ideas completas, con 15 ejemplos cada una, «En el mundo», «Así se resuelve» y «Ahora tú». El
  validador con `calidad: 2` simulada y 200 semillas no da ningún aviso.
- Cuentas recalculadas dos veces: con el juez de la plantilla (prueba de la unidad) y con un traductor propio en el
  scratchpad que no usa ni la unidad ni el juez (lee el texto, busca por barrido los ángulos que cumplen y evalúa con
  Math): 59 ejemplos, «Ahora tú» en 400 semillas por idea, «Así se resuelve» en 40, 600 problemas de práctica y los 8 de
  papel; los 16 ejemplos que el traductor no lee se rehicieron a mano. Todas las respuestas cuadran; ningún distractor
  queda a menos del 2 % de la correcta.
- Ecuaciones a 390 px (`herramientas/ecuaciones-ancho.js`): todo cabe y nada se parte mal (había 15 renglones partidos
  después de «=» o dentro de un paréntesis; se pasaron a dos líneas). Las cuentas que iban en la prosa de las soluciones
  de «Ahora tú» pasaron a su ecuación.
- Capturas miradas: Juega, Predice y La regla de las cinco ideas, «Así se resuelve», «En el mundo» y ejemplos de muestra.
  Se corrigieron rótulos encimados (decisión 13), la regla de la tangente (14), el juego de la mitad (12) y el «Vale si»
  de la mitad, que ahora empieza por la condición.
- Práctica: `trig-multiples` (15 tipos, tres por idea), 30 casos, papel de 8 problemas con datos y sin consejos de
  método (decisión 15). Regla del papel sin fallas en toda la ficha.
- Prueba del curso: `am-01` y `am-02` en la reserva, con sus verificadores y los TRAM-* (hipótesis).
- Avance: `prediccionAM` y `estudiadaAM` en `nucleo/avance.js` (bloque `REHECHAS_E6`), con su prueba.
- Solo un ejemplo de 75 trae figura (el 6 de la idea 1); los demás son cuentas con datos. El lector en frío dirá si
  hacen falta más.
- Sin hacer: el lector en frío y el auditor (cierre delegado); verificar en su fuente los cinco hechos de «En el mundo»
  (decisiones 11 y 16); la apertura PISA de la unidad no se tocó.
