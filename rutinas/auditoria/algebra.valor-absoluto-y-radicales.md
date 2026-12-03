# Auditoría de contenido: «Valor absoluto y ecuaciones con radicales» (algebra.valor-absoluto-y-radicales)

3 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`docs/metodo/unidad/5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara:
`docs/molde-unidad.md` §10. Reglas: `docs/metodo/unidad/reglas-validador.md` y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Decisiones: `docs/etapa12/propuesta-algebra.md` (§10 y «Cambios»). Lector en frío:
`rutinas/frio/algebra.valor-absoluto-y-radicales.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/valor-absoluto-y-radicales.js` (sin `calidad: 2`, sin commit): las 5 ideas con sus
  momentos, «En el mundo» y los 75 ejemplos; «Ahora tú» y «Así se resuelve» en 200 semillas por idea; la prueba propia.
- La pieza `alg-absoluto` (nueva) y las figuras de `recta` y `ejes` que arma la unidad.
- La práctica `plantillas/valor-absoluto-practica/` (20 tipos, 4 por idea, `casos.json` y `papel.json`).
- La prueba del curso: `va-01` y `va-02` con su verificador; el bloque `prediccionVA`/`estudiadaVA` de `nucleo/avance.js`.
- La app a 390 px con `--entera` (momentos y ejemplos), servidor propio en el puerto 4561.

**Validador.** `Teoria.problemas` con `calidad: 2` simulada, 200 semillas: sin hallazgos (antes y después de corregir).

**Cuentas.** Rehechas con scripts propios en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e12/algebra-cierre/`, sin el
código de la unidad ni el `_v` de sus casos:
- `exporta.js` solo saca a JSON lo que ve el alumno; `verifica.py` lee el enunciado con el analizador de sympy (barras como
  `Abs`, raíces como `sqrt`) y resuelve cada caso con `solveset` en los reales: distancias, valores numéricos, «¿a qué es
  igual…?» (compara la expresión en seis puntos de la condición), ecuaciones e inecuaciones con barras y con raíces, suma
  y número de soluciones, enteros que cumplen. Cada alternativa (intervalo, unión, {…}, ∅, ℝ, número, expresión) se lee de
  su texto. **2000 casos** (1000 de «Ahora tú» con cada opción, 1000 de «Así se resuelve»): una sola opción cumple y es la
  marcada en los 1000; las 1000 respuestas cuadran. Después de corregir, otra vez: 2000 de 2000.
- Los 75 ejemplos: 57 con el mismo lector (todos cuadran) y los 18 de planteo, a mano (el termómetro, el balde, el
  paradero, la bolsa de azúcar, las vacunas, la varilla, los terrenos, ||x − 1| − 2| < 1, los k de 4.15 y 5.15). En los 15
  de nivel 3 rehíce además el valor de cada alternativa con el error que su explicación le atribuye: todos cuadran salvo
  5.14 E (abajo, B2).
- Las cinco Predice con sus distractores (5, −5, 1, 3; ∅, {−1; 5}, {−1}, {−5; 1}; la unión, ⟨−2; 4⟩, ⟨4; +∞⟩, {−2; 4};
  {3}, {−2; 3}, {−2}, ∅; [1; +∞⟩, ℝ, [5; +∞⟩, ∅), las cinco preguntas de «En el mundo», `va-01` (6 y 12, con 20/3 y 44/3 del
  caso mal escrito) y `va-02` (8 y 6, con 15 y 17 sin dividir y 6 y 5 sin bordes).

**Hechos de «En el mundo», contra fuente primaria (búsquedas del 3 dic).** Desde esta sesión no se pudo abrir ningún PDF
ni sitio (gob.pe, osinergmin.gob.pe, faolex, wikipedia, gmp-navigator, archive): se verificó con el texto que devuelve el
buscador de las fuentes primarias, cuando lo devolvió.
1. **Cassini**: se sostiene, con matiz. Las *Tables astronomiques* (París, 1740) llaman 0 al año del nacimiento (1 a. C.)
   y Cassini explica en «Explication et usage», p. 5, que así la suma de los años da el intervalo; Kepler (1627) y La
   Hire (1702) ya usaban un año 0, y Cassini seguía escribiendo «1 avant J.-C.» para el 2 a. C. (el −1 es la escritura de
   hoy). El texto decía que Cassini numeró el 2 a. C. como −1: corregido (M5).
2. **Vitruvio**: se sostiene. *De architectura* I, 6, 6 (trad. de Morgan, Perseus): gnomon de bronce, punta de la sombra
   hacia la quinta hora de la mañana, circunferencia con ese radio, marca de la tarde cuando la sombra vuelve a tocarla,
   y la recta por el medio da el norte y el sur, para trazar las calles fuera de los vientos.
3. **NTCSE**: el ±5 % se sostiene; la fuente y un dato no. La NTCSE (D. S. N.° 020-97-EM), numeral 5.1.2, da hasta ±5 %
   de la tensión nominal y **hasta ±7,5 % en redes secundarias urbano-rurales y rurales**: el 7,5 % está en la misma norma,
   no hay que ir a la NTCSER. La medición de tensión dura **por lo menos siete días**, no «un mes» (A2). El criterio de
   mala calidad, «más del 5 % del período de medición», aparece así en las versiones vistas (una copia antigua dice 3 %).
4. **Bhaskara**: solo en fuentes secundarias (un artículo sobre los problemas del *Bijaganita*, la nota de Mumford sobre
   los números negativos, guías de estudio). Se sostiene que el acertijo existe y que Bhaskara se queda con 50 y descarta
   5 porque el grupo sería negativo. No se pudo comprobar la frase de Colebrooke («people do not approve a negative
   absolute number»): no se usa. **Falla la matemática del hecho** (A1).
5. **OMS**: TRS 929 (2005), anexo 4, es la guía de muestreo de la OMS (página de la OMS); la fórmula n = 1 + √N del plan
   n, para material parejo de un proveedor reconocido, solo en guías secundarias. Se deja con la redacción prudente que ya
   tiene («una guía de la OMS… abre n envases»).

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, 13 (dato del mundo); regla 3 | Idea 4, «En el mundo» (`MUNDO_4`) | El hecho y la pregunta ilustran la «solución extraña de elevar al cuadrado», pero (x/5 − 3)² + 1 = x y (x/4 − 2)² + 3 = x no tienen raíz: el 5 y el 4 **cumplen** la ecuación ((1 − 2)² + 3 = 4). Los descarta la historia, no el cuadrado. Con la regla recién aprendida («comprueba en la de partida») el alumno marca «4 o 28» (lo vio el lector). | Contar el hecho como es (el 5 cumple, la historia lo descarta) y escribir el acertijo con la raíz, x/5 − 3 = √(x − 1); la pregunta con x/4 − 2 = √(x − 3), donde el 4 sí es extraño (−1 ≠ √1). |
| A2 | 10, 13 | Idea 3, «En el mundo» | «Si en un mes de mediciones…»: la NTCSE mide la tensión por lo menos siete días. La fuente atribuía el ±7,5 % a la NTCSER, cuando está en la NTCSE, 5.1.2. | «una medición de por lo menos una semana»; fuente: NTCSE, D. S. N.° 020-97-EM, numeral 5.1.2, con los dos márgenes. |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 13, lección 17 (niveles) | «Ahora tú» y «Así se resuelve» de la idea 2, tipo `casoCuadAbs` (L671), y la práctica, tipo `cuadratica-abs` | Las opciones chocaban (la correcta 2 o 4 coincidía con un distractor) y el caso se descartaba: en 100 semillas solo salían **4 preguntas**, todas x² + c\|x\| = 0, con respuesta 1. El tipo de San Marcos 2022 (un \|x\| negativo, otro positivo) no salía nunca. En la práctica, casi solo 0 y 1. | Un \|x\| negativo y otro positivo (2 soluciones) o 0 (1), con errores propios (4, 1, 3, 0). |
| M2 | lección 6 (concordancia) | Mismo tipo, «Así se resuelve» | «Respuesta: 1 soluciones». | «1 solución». |
| M3 | lección 1 (una relación por renglón) | Ejemplos 2.9, 2.13, 5.1, 5.2, 5.3, 5.6, 5.7, 5.10, 5.12, 5.14 y dos soluciones de «Ahora tú» (dos barras, dos raíces) | «Elevando: x − 2 ≤ 1, o sea, x ≤ 3», «x − 2 = 2x − 1 da x = −1»: cadenas dentro de la prosa. La prueba propia solo miraba tres igualdades seguidas. | La cadena va a `ecuacion`, una relación por renglón; el texto dice qué se hace. |
| M4 | 5 (notación) | Soluciones de «Ahora tú» de dos barras y con x | «3x − 1 = −(x)». | «−x» sin paréntesis. |
| M5 | 10 | Idea 1, «En el mundo» | «desde las tablas de Jacques Cassini de 1740: … el 2 antes de Cristo, el −1»: Cassini no escribió negativos y no fue el primero. | «Cassini llamó año 0 al 1 antes de Cristo, y los astrónomos de hoy siguen con negativos»; la fuente nombra a La Hire. |
| M6 | 13 (el enunciado se entiende) | Ejemplo 3.10, «Las vacunas» | «se guardan a 3 °C o menos de 5 °C, para arriba o para abajo»: se lee como «a 3 °C, o a menos de 5 °C». | «cuya temperatura no se aparta más de 3 °C de 5 °C». |
| M7 | 13, lección 12 | «Así se resuelve» de la idea 1, tipo distancia | Con la semilla 0, «la distancia entre 8 y 9» (un paso trivial para un resuelto) con el Dato de restar un negativo, que no se usa; el dibujo repetía cada número sobre el punto y en el eje (lector). | El número que se resta es negativo y la distancia va de 3 a 10; los puntos sin rótulo (el eje ya los numera). |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | Ejemplo 2.14, alternativa A | «están a distancia 0 de sí mismos, no del otro» (lector: enredada). | «el 3 está a 8 del 11, y el 11 a 8 del 3: ninguno está a la misma distancia de los dos». |
| B2 | Ejemplo 5.14, alternativas C y E | E = [−5; −3] ∪ [3; 5] se explicaba como «la raíz menor que 4», pero en ±5 la raíz vale 4; «la C toma lo de adentro» no se entendía. | C: «resuelve \|x\| ≤ 5: los x cercanos al 0, al revés de lo pedido»; E: «la raíz a lo más 4, otra vez al revés». |
| B3 | Idea 1, «En el mundo», distractor «0 años» | Código TAL-DIST-NEGATIVA: ese error es otro (quitar el signo a los dos años). | TAL-SIN-SIGNO. |
| B4 | Letras m, n | `DD.trinomio` usa m y n como números de (x + m)(x + n); el ejemplo 2.15 llama m y n a las soluciones; la tabla de letras da n a los envases de la OMS. | Sin corregir: cada uso está dicho en su recuadro y no chocan en el mismo ejercicio. Anotado. |

### Pedidos puntuales del encargo

1. **Hechos de «En el mundo»**: arriba. Corregidos A1, A2 y M5. Bhaskara y la OMS quedan con cautela, sin la cita que no
   se pudo comprobar.
2. **Coherencia con `algebra.inecuaciones`**: intervalos ⟨a; b⟩ y [a; b] con «;», ∅ y ℝ, «∪» entre tramos, en toda la
   unidad, la práctica y `va-01`/`va-02` (la prueba propia lo exige: nunca «(a, b)»). Punto hueco si el borde no entra y
   lleno si entra, igual que Inecuaciones (Lee de su idea 1); el candidato descartado también va hueco y en tinta. Colores:
   x y la solución violeta (c-f), los bordes y la distancia k turquesa (c-i) como los bordes de Inecuaciones, el centro a
   naranja (c-o; en Inecuaciones el naranja es el coeficiente de x, que aquí no tiene color: no se cruzan). Ojo con
   «raíz»: en Inecuaciones es el cero de un polinomio (turquesa, un borde); aquí es √ (naranja). Son dos ideas distintas
   con la misma palabra, cada una dicha en su glosario; no lo cambio. Ni verde ni carmín. El Dato de los bordes es el mismo texto que dejó la auditoría de Inecuaciones (M1),
   sin letras.
3. **Soluciones extrañas**: cada candidato de las ideas 2 y 4 se comprueba en la de partida en el resuelto (ejemplos 2.9,
   2.13, 4.6 a 4.14; Predice 4; Mira 4; regla 4), y en «Ahora tú» lo rehace sympy en la ecuación de partida. Ningún
   distractor usa una solución extraña sin decirlo: las que la usan ({2; 9} en 4.11, {−2; 3} en la Predice 4, «4 o 28» en
   «En el mundo», {1/2; 3} en 2.13, TAL-EXTRANA en «Ahora tú») dicen en su explicación que no se comprobó y con qué número
   falla. El único caso que se llamaba extraño sin serlo era el de los monos (A1).
4. **Capturas**: nuevas, después de corregir, en `e12/algebra-cierre/despues/`.

## Lo que está bien y hay que copiar al molde

- La prueba propia rehace «Ahora tú» con su propio lector de conjuntos en 400 semillas; sympy, por otro camino, dio lo mismo
  en 2000 casos.
- Las dos Predice de radicales conservan pregunta, correcta e ids, y `estudiadaVA` cuida a quien terminó las cuatro ideas
  de antes.
- Los juegos no enseñan la Predice (todo a la derecha del 0, k positivo, «< y ≤» sin «>», los lados comparados sin cuadrar,
  k positivo) y la prueba propia lo comprueba.
- Las figuras de Predice que no dejan ver la respuesta (los candidatos sin curvas; la recta y = −2 sin la raíz).

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| **Un tipo de «Ahora tú» que da siempre la misma pregunta** (porque sus distractores chocan y el caso se descarta). | Sí: en 100 semillas por tipo, exigir al menos 10 enunciados distintos. |
| **«1 soluciones», «1 enteros»**: un número 1 seguido de plural. | Sí, en todo texto generado. |
| **Un «En el mundo» que ilustra una regla debe cumplirla**: si dice «solución extraña», la ecuación tiene raíz y el candidato no la cumple. | No en general: el auditor. La prueba propia comprueba la cuenta. |
| **«Ahora tú» de una semilla practica el mismo caso que su «Así se resuelve»** (no la trampa del ∅ si el resuelto abrió dos casos). | Semi: por unidad, con una variante por semilla (así quedó aquí). |
| **Un rótulo de la pieza `ejes` no queda sobre una recta o curva** (el «−2 ✗» sobre y = x, el «1» pegado a la raíz). | Sí, en la pieza: medir la caja del rótulo contra la poligonal de cada curva. |

## Correcciones (3 dic)

Paso 3 del cierre (`docs/metodo/unidad/6-correcciones.md`). Pruebas nuevas al final de
`contenido/teoria/algebra/valor-absoluto-y-radicales.test.js` (nueve, «Auditoría y lector en frío»), en
`nucleo/kit/piezas/alg-absoluto.test.js` (las sombras de Vitruvio) y en `casos.json` de la práctica. Las nueve de la teoría
fallan con la versión anterior (comprobado: 9 de 9).

| # | Qué se hizo |
|---|---|
| A1 | `MUNDO_4`: el 5 cumple la ecuación y la historia lo descarta; con la raíz, x/5 − 3 = √(x − 1), el 5 es extraño. Pregunta con x/4 − 2 = √(x − 3) (28 cumple; 4 da −1 ≠ 1). Prueba: la pregunta tiene la raíz y la cuenta. |
| A2 | Párrafo («por lo menos una semana») y fuente (NTCSE, numeral 5.1.2, ±5 % y ±7,5 %). Prueba. |
| M1 | `casoCuadAbs` en la teoría y `cuadAbs` en la práctica: un \|x\| negativo y otro positivo o 0, con distractores 4, 1, 3 y 0 (TAL-NO-DESCARTA, TAL-SOLO-POSITIVO, TAL-AGREGA-T, TAL-DESCARTA). `casos.json` (semilla 12): ahora x² − 3\|x\| − 4 = 0 → 2, rehecho con sympy ({−4; 4}). Prueba: 15 preguntas distintas o más en 100 semillas, con respuestas 1 y 2. |
| M2 | «solución» con 1, en la teoría y en la práctica. Prueba. |
| M3 | Los diez ejemplos y las dos soluciones de «Ahora tú»: cadenas a `ecuacion`. Prueba: ningún paso con «o sea,» ni «da x =». |
| M4 | `opu()`: «−x», «−2x» sin paréntesis. Prueba. |
| M5 | Párrafo y fuente de Cassini. Prueba. |
| M6 | Enunciado de 3.10. |
| M7 | Tipo distancia con un negativo que se resta, de 3 a 10, sin rótulos repetidos. Prueba. |
| B1, B2, B3 | Corregidos. |
| Lector en frío | Todo lo de la ronda 1: `rutinas/frio/algebra.valor-absoluto-y-radicales.md`, «Correcciones de la ronda 1». |

Después de corregir: validador con `calidad: 2` simulada en 200 semillas sin hallazgos; cuentas rehechas otra vez (2000 de
2000; los 57 ejemplos que lee sympy, bien); prueba propia (28), `alg-absoluto` (5), `valor-absoluto-practica` (32),
`catalogo/pruebas/pruebas.test.js` (63) en verde; papel de la práctica regenerado (sin cambios: no trae ese tipo).

**Queda para Gerson** (decidido por la sesión): el acertijo de los monos con raíz (es una lectura nuestra del acertijo, no
la de Bhaskara, y el texto lo dice); las losetas iguales y el terreno sin árbol; el dibujo nuevo de la varilla de Vitruvio
(vista desde arriba, marcado como dibujo de prueba). **Fuera de mi alcance**: la «x» del eje en la pieza compartida `ejes`
(abajo a la derecha, debajo de los números, lejos de la flecha: así en todas las unidades). Arreglarlo pide una opción en
`nucleo/kit/piezas/ejes.js` (por ejemplo, el nombre junto a la punta de la flecha), que toca a todas las unidades con ejes.
