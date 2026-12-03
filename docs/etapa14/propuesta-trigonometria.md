# Propuesta de ideas: «Identidades trigonométricas fundamentales»

`trigonometria.identidades-fundamentales` · Etapa 14 del plan de calidad, primera unidad de la rama «Identidades» · fases 1
a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), la
propuesta de «Ecuaciones trigonométricas» (`docs/etapa13/propuesta-trigonometria.md`) y su idea 1 entera en código, con
sus ayudas, glosario, laboratorio y prueba propia; las cabeceras de color de «Circunferencia trigonométrica» y
«Funciones trigonométricas»; las piezas `trig-pos`, `trig-ct`, `trig-plano` y `alg-baldosas`; la teoría actual de esta
unidad (v0.1.0, entera); su ficha del catálogo; sus plantillas (`identidades-trig`, `trig-extremos`, `trig-identidades`);
la investigación de ChatGPT (`docs/investigacion/etapa14/trigonometria.identidades-fundamentales.md`, entera, por
secciones); las cuatro preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`) y la lista de hechos ya
usados en «En el mundo» del curso.

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semana 6; San Marcos, tema 7. **San Marcos, admisión 2019-I a 2027-I:** cuatro preguntas de la unidad:
sen x · cos x **a partir de una condición** (2019-II, con una raíz que se descarta), **simplificar** con diferencia de
cuadrados e identidades pitagóricas (2022), **acotar** una expresión con sen²x (2023-I) y la **identidad de Legendre**
(2025-I). **UNI 2020-1, pregunta 39:** usar una condición entre razones para reducir otra expresión con potencias (de la
investigación). **CEPRE-UNMSM, semana 7:** simplificar fracciones y evaluar con cuadrante más condición.

Pesa: **sen²x + cos²x = 1 y sus despejes**, **el signo por el cuadrante** al volver de un cuadrado, **pasar todo a seno y
coseno**, **las otras dos pitagóricas** (secante con tangente, cosecante con cotangente), **el término doble** y **los
problemas condicionales** (de sen x + cos x = m, el producto sen x cos x sin hallar x).

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cuatro ideas (`pitagoricas`, `reciprocas-division`, `auxiliares`, `simplificar-demostrar`) sin Lee, misión, leyenda,
   aprendizaje, actividad, ejemplos, «Así se resuelve», «En el mundo» ni datos en los ejercicios.
2. **Punto 1:** ninguna idea abre con un objeto: la C.T. sola (`trig-plano`) o dos curvas en ejes.
3. **Colores contra la rama:** θ naranja, seno carmín, tangente y radio verdes. La rama decidió: el ángulo en carmín, lo
   vertical (sen, tan, csc) naranja, lo horizontal (cos, cot, sec) turquesa, sin verde.
4. «Ahora tú» no llega a nivel de examen: no hay condicionales ni simplificaciones largas.
5. La práctica de la ficha no es de la unidad: `trig-extremos` pide rangos de a sen x + b cos x (arcos compuestos) y
   `trig-identidades` es de ángulo doble y triple; la escena `identidades-trig` mezcla arcos compuestos y múltiples.

**Se queda:** los cuatro `id`, las dos mesas del laboratorio con sus `id` (`tres-triangulos`, `dos-miembros`) y la
historia (Abu'l-Wafa). **Entra** `otras-pitagoricas`. **Cambia el orden:** `simplificar-demostrar` pasa antes de
`auxiliares`, porque las auxiliares se demuestran simplificando.

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `pitagoricas` | Pitágoras en la circunferencia | sen²x + cos²x = 1 para todo x: es Pitágoras con radio 1. De un cuadrado salen dos valores; el cuadrante elige el signo. |
| 2 | `reciprocas-division` | Recíprocas y cocientes | tan x = sen x / cos x, cot x = cos x / sen x, sec x = 1/cos x, csc x = 1/sen x; cada par recíproco da 1 donde existe. |
| 3 | `otras-pitagoricas` (nueva) | Otras dos pitagóricas | Dividiendo la pitagórica entre cos²x sale 1 + tan²x = sec²x; entre sen²x, 1 + cot²x = csc²x, cada una con su restricción. |
| 4 | `simplificar-demostrar` | Demostrar no es probar valores | Se demuestra transformando un lado hasta el otro; probar ángulos no basta; un contraejemplo refuta; el dominio no crece al simplificar. |
| 5 | `auxiliares` | El término doble | (sen x ± cos x)² = 1 ± 2 sen x cos x; de ahí salen las cuartas y, con sen x + cos x = m, el producto sin hallar x. |

**Por qué este orden.** La 1 da la identidad madre y el signo; la 2 escribe las otras cuatro razones con seno y coseno y
dice dónde existen; la 3 divide la madre y obtiene las otras dos pitagóricas (necesita los cocientes de la 2); la 4 junta
todo para simplificar y demostrar; la 5 usa la 4 para las auxiliares y los condicionales, que es lo más pedido en examen.

**Lo que se da por sabido** (`requiere`: «Circunferencia trigonométrica», que ya trae posición normal y reducción): la
C.T. de radio 1, P = (cos x, sen x), las líneas tangente (T en x = 1), cotangente (Q en y = 1), secante y cosecante con su
signo, los signos por cuadrante, los valores notables y el álgebra de (a ± b)², a² − b² y fracciones.
**Lo que no entra:** arcos compuestos, ángulo doble y transformaciones (sen 2x no se nombra nunca: el producto queda como
sen x cos x), y la acotación de a sen x + b cos x.

---

## 2. Objeto de la primera pantalla (piezas sin cambios; dibujos de prueba)

| Idea | Objeto | Pieza | Qué mide del objeto |
| --- | --- | --- | --- |
| 1 | Una rueda de la fortuna de radio 1, con la canastilla P | `trig-pos`, rueda | La altura (sen x) y el avance (cos x) de la canastilla |
| 2 | La lámpara de dos haces entre dos paredes a 1 m (la de la derecha, x = 1, y la del fondo, y = 1) | `trig-ct`, pared | La mancha T (tan x) y la mancha Q (cot x) |
| 3 | La misma lámpara con la pared de la derecha: el haz mide sec x hasta la mancha | `trig-ct`, pared | El triángulo lámpara, pie de la pared, mancha |
| 4 | La rueda de la fortuna con dos fichas que se comparan | `trig-pos`, rueda | La altura de la canastilla y una expresión que se dice igual |
| 5 | Un vitral cuadrado de lado sen x + cos x, cortado en dos cuadrados y dos rectángulos | `alg-baldosas` | Las áreas sen²x, cos²x y sen x cos x |

El vitral es el modelo de área de Álgebra con nombre de objeto; si no se reconoce, es el primero que Gerson cambia (§9).

## 3. Misión de «Juega»

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | x de 0° a 90°, de 5° en 5° | Haz que el cuadrado de la altura valga 3/4 | 60° |
| 2 | x de 5° a 85°, de 5° en 5° | Haz que tan x y cot x valgan lo mismo | 45° |
| 3 | x de 0° a 75°, de 5° en 5° | Haz que el haz mida 2 m, el doble de la distancia a la pared | 60° |
| 4 | x de 0° a 345°, de 15° en 15° | Busca un giro donde las dos fichas no digan lo mismo | 0° o 180° |
| 5 | x de 5° a 85°, de 5° en 5° | Haz que los dos rectángulos juntos midan lo mismo que los dos cuadrados | 45° |

## 4. La predicción de cada idea

Ninguna se ve en el juego.

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | La canastilla pasa a 240°: altura y avance negativos. ¿Cuánto vale sen²x + cos²x ahí? | 1 | −1 (TRID-SIGNO, hip.); cambia con el giro (TRID-CAMBIA, hip.) |
| 2 | La lámpara gira hasta 180° (tan 180° = 0). ¿Cuánto vale tan x · cot x? | No existe | 1 (TRID-DOMINIO, hip.); 0 (TRID-CERO, hip.) |
| 3 | En la pared del fondo el haz mide csc x y la mancha se corre cot x. ¿Cuánto vale csc²x − cot²x? | 1 | −1 (TRID-ORDEN, hip.); 0 (TRID-IGUALES, hip.); cambia (TRID-CAMBIA) |
| 4 | sen x + cos x = 1 se cumple en 0° y en 90°. ¿Es identidad? | No: falla en otros ángulos | Sí (TRID-MUESTREO, documentado: Gür 2009); sí, si también vale en 180° (TRID-MUESTREO) |
| 5 | ¿A qué es igual (sen x − cos x)²? | 1 − 2 sen x cos x | 1 (TR16); 1 + 2 sen x cos x (TRID-SIGNO-DOBLE, hip.); sen²x − cos²x (TRID-REPARTE, parcial: Castro y Cárcamo 2023) |

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| x | el ángulo: el giro de la canastilla o de la lámpara (como en el examen) |
| P | la canastilla: el punto de la rueda de radio 1 |
| O | el eje de la rueda o la lámpara: el centro |
| T | la mancha en la pared de la derecha (la recta x = 1) |
| Q | la mancha en la pared del fondo (la recta y = 1) |
| A | el pie de la pared de la derecha, el punto (1; 0) |
| n | un número entero (los ángulos excluidos: x ≠ 180°n) |
| m | el número que da una condición (sen x + cos x = m) |
| E | la expresión que se simplifica o se calcula |
| a, b | dos números cualesquiera en (a ± b)² y a² − b² |

En la rama, θ fue el giro en la C.T. y x la incógnita de las ecuaciones; aquí el ángulo se llama x, como en el examen y
como en la unidad siguiente. k no se usa (la rama lo reservó para un entero de vueltas).

## 6. Mapa de colores (§5b, la regla de la rama)

| Color | Magnitud |
| --- | --- |
| carmín (h) | x, su arco y los ángulos excluidos |
| naranja (o) | lo vertical: sen x (la altura), tan x (la mancha T), csc x (el haz hasta Q) y el cuadrado sen²x |
| turquesa (i) | lo horizontal: cos x (el avance), cot x (la mancha Q), sec x (el haz hasta T) y el cuadrado cos²x |
| violeta (f) | lo que se pide: el resultado y la respuesta; en el vitral, los dos rectángulos sen x cos x (el término doble) |
| tinta | el radio 1, n, m, E, ejes, objetos |

Verde: no se usa.

## 7. Práctica y datos del mundo

**Práctica:** plantilla nueva `trig-fundamentales` (formato «predicciones»), con `TIPOS_POR_IDEA` (15 tipos, tres por
idea, del nivel 1 al de examen), `casos.json` verificado con un script aparte y `papel.json` con datos. `trig-identidades`
deja la unidad (es de ángulo doble y triple; sus tipos `suma-k` y `cofuncion` salen de la fila del repaso).
`identidades-trig` (escena de tres unidades) va a «Más mesas del tema» con `rehacer` para esta unidad, y cada problema de su
papel dice de qué unidad es. `trig-extremos` (rangos de a sen x + b cos x, que esta unidad no enseña) va también a «Más
mesas» con `rehacer: true`.

**«En el mundo»** (hechos nuevos, fuera de la lista de usados):
1. El paneo de potencia constante: un programa de mezcla reparte un sonido entre dos parlantes con cos x y sen x, y como
   cos²x + sen²x = 1 la potencia no cambia en el viaje (Dannenberg, *Loudness Concepts & Panning Laws*, CMU).
2. Las sombras al amanecer: la sombra mide la altura por cot x; con el Sol en el horizonte, sen x = 0 y la sombra no
   termina (geometría; altura solar de NOAA).
3. Las rampas de la Norma A.120 (pendiente de 12 % o menos): el largo de la rampa es el horizontal por sec x, con
   sec²x = 1 + tan²x: apenas 0,7 % más (Reglamento Nacional de Edificaciones).
4. Euler y el contraejemplo de 1966: 27⁵ + 84⁵ + 110⁵ + 133⁵ = 144⁵ (Lander y Parkin, *Bull. AMS* 72, 1966).
5. La voz del centro en un solo parlante: (cos x + sen x)² = 1 + 2 sen x cos x da el doble de potencia en 45°.

## 8. Riesgos de orden con otras unidades

- No usa sen 2x ni ninguna identidad de arcos compuestos: el producto queda como sen x cos x.
- La idea 5 usa (a ± b)² y la idea 3 (c) a² − b² = (a + b)(a − b): álgebra de 4.º, va en los datos.
- La idea 2 no repite la Predice de «Circunferencia trigonométrica» (tan 90°): pregunta por el producto tan x · cot x en
  180°, donde tan existe y cot no.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas; entra `otras-pitagoricas`; `simplificar-demostrar` pasa antes de `auxiliares`.** Motivo: las otras
   dos pitagóricas son una deducción aparte (dividir todos los términos) y el examen las usa solas; las auxiliares se
   demuestran simplificando. El signo por cuadrante va dentro de la idea 1 (la investigación lo tenía como idea aparte):
   el signo ya se sabe de «Ángulos en posición normal»; lo nuevo es que un cuadrado da dos candidatos. Descartado: seis
   ideas con una de signos.
2. **`requiere` pasa a «Circunferencia trigonométrica»** (antes, «Ángulos en posición normal»): las ideas 2 y 3 usan las
   líneas tangente, cotangente, secante y cosecante de esa unidad. «Ecuaciones trigonométricas» ya pide esta unidad.
3. **El ángulo se llama x** (antes θ), en carmín; **sin verde**; colores por dirección de la rama.
4. **Objetos:** la rueda de la fortuna (ideas 1 y 4), la lámpara entre dos paredes (2 y 3) y un vitral cuadrado de
   cuatro piezas (5), con la pieza `alg-baldosas` de Álgebra. Si el vitral no se reconoce, es el primer dibujo a
   reemplazar. Descartado: una pieza nueva.
5. **Práctica:** `trig-fundamentales` nueva; `trig-identidades` sale de la ficha; `identidades-trig` y `trig-extremos`
   van a «Más mesas del tema». Descartado: dejar `trig-extremos` en la práctica (pide arcos compuestos).
6. **«En el mundo» de las ideas 1 y 5 son del mismo campo (el paneo de sonido)**, pero son dos hechos distintos: la
   potencia pareja en estéreo y la voz que sube en un solo parlante. La fuente de CMU se citó por su título; el hecho de
   la idea 5 es una cuenta exacta para señales iguales en los dos canales. Si Gerson lo ve repetido, el reemplazo de la
   idea 5 es el de los tres filtros polarizadores.
7. **Errores:** TR11, TR12 y TR16 (de `docs/investigacion/trigonometria-ideas-erroneas.md`), TRPN-INVERSA de la rama;
   TRID-MUESTREO (documentado, Gür 2009) y TRID-REPARTE, TRID-DIVIDE (parciales, Castro y Cárcamo 2023); los demás
   TRID-* son hipótesis (de la tabla de la investigación, T-E06 a T-E20).
8. **Prueba del curso, a la reserva:** `tri-28` (tan x desde sen x y el cuadrante) y `tri-29` (sen x cos x desde
   sen x + cos x = m). Ningún generador ni ejemplo los repite.
9. **Historia:** se queda la de Abu'l-Wafa (MacTutor).
10. **Avance:** los cuatro ids conservados cambian su Predice (marca `prediccionIF`); entra una idea, así que quien
    terminó las cuatro de antes conserva «Ya la estudié» (marca `estudiadaIF`).

## 10. Estado al cierre del constructor (3 dic)

- Unidad rehecha en `contenido/teoria/trigonometria/identidades-fundamentales.js` (0.2.0, sin marca de calidad: se pone
  al integrar). El validador con `calidad: 2` simulada y 200 semillas no da ningún aviso.
- Las misiones se juzgan por el valor, no por un ángulo fijo: sen²x = 0,75 se cumple en 60°, 120°, 240° y 300°; las
  demás, en todos sus giros. Lo cubre la prueba de la unidad.
- Cada respuesta se recalcula con un intérprete aparte (`plantillas/trig-fundamentales/juez.js`): ejemplos, «Ahora tú»,
  «Así se resuelve» y la práctica; las identidades se evalúan en 720 ángulos.
- «identidad auxiliar» va con `local: true`: en «Arcos compuestos» significa a sen x + b cos x = R sen(x + φ).
- Ecuaciones a 390 px: todo cabe (45 pantallas). Las sumas y restas de los dos cuadrados de la idea 5 pasan a dos pasos.
- Prueba del curso: `tri-28` y `tri-29` en la reserva, con sus verificadores (barrido aparte con Math) y seis códigos
  TRID-* nuevos, todos hipótesis.
- Avance: `prediccionIF` y `estudiadaIF` en `nucleo/avance.js`, con su prueba. Repaso: `trig-identidades` deja de
  repasar esta unidad (sus tipos suma-k y cofuncion quedan fuera).

## 11. Cierre delegado (3 dic)

Auditoría y lector en frío: `rutinas/auditoria/trigonometria.identidades-fundamentales.md` y
`rutinas/frio/trigonometria.identidades-fundamentales.md`. Lo grave: las simplificaciones no decían dónde valen (ahora
cada una anota su restricción, también en la práctica y en el papel de `identidades-trig`), la explicación de C en simp-12
y el «**» crudo. Se mantiene el color por dirección, con una sola vertical y una sola horizontal en color por dibujo.
