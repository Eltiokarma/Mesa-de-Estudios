# Propuesta: quimica.hidrocarburos (tanda B1, 22 dic 2026)

Unidad rehecha entera en `contenido/teoria/quimica/hidrocarburos.js` (0.3.0). Sin `calidad: 2`: la marca espera la
auditoría. Los ids de ideas, las seis respuestas de «Predice» y las cinco mesas del laboratorio no cambian.

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `carbono-enlaces` | Cada carbono forma cuatro enlaces; según tenga simples, un doble o un triple es sp³, sp² o sp, y eso fija el ángulo y los H. |
| `formulas-cadenas` | La misma molécula se escribe de varias formas; cada par de H que falta frente a 2n + 2 es un anillo o un enlace π. |
| `aromaticos` | El benceno reparte 6 electrones π en todo el anillo: sus seis enlaces C–C son iguales. |
| `isomeros-estructurales` | Los mismos átomos unidos de otra manera son otra sustancia; el nombre se saca de la cadena principal. |
| `cis-trans-optica` | El doble no gira: si cada carbono suyo lleva dos grupos distintos hay cis y trans; un carbono con cuatro grupos distintos es quiral. |
| `reacciones-organicas` | El tipo de reacción se reconoce por el enlace que cambia: adición, sustitución, eliminación o combustión. |

## Letras y colores

n es el número de carbonos; φ, el giro de un enlace simple (solo en el laboratorio); σ y π son tipos de enlace.
Ángulo en verde; conteo y marca de «Juega» en violeta; enlace que reacciona o doble que se compara en carmín; fórmula total
en naranja. En las ideas 1 y 5 los dobles van en tinta, porque ahí manda el ángulo o los grupos.

## Misión y predicción

| Idea | Misión | Predicción |
|---|---|---|
| 1 | Dejar a cada carbono con un solo H | Qué ángulos hay alrededor del CH₃ del propeno |
| 2 | Armar 4 carbonos con 8 H | Qué fórmula queda al cerrar el pentano en anillo |
| 3 | Hallar el anillo con un solo doble | Cómo son los enlaces reales del benceno |
| 4 | Hallar la molécula con la fila más corta | Qué es el pentano dibujado doblado |
| 5 | Hallar el carbono del doble que repite grupo | Si el 1,2-dicloroetano, con enlace simple, también tiene dos isómeros |
| 6 | Hallar la reacción en que aparece un doble | Si sale una molécula pequeña cuando el eteno se une con agua |

## Práctica: plantilla nueva `hidrocarburos-practica`

Diecinueve tipos, todos calculados por el motor desde la fórmula; cada alternativa incorrecta es un error rehecho.

- Idea 1: hibridación de un carbono, fórmula y familia, contar σ y π.
- Idea 2: de semidesarrollada a molecular, fórmula de un anillo, qué dicen los H que faltan.
- Idea 3: cuál es aromático, electrones π, átomos de un derivado del benceno.
- Idea 4: cuál es isómero, nombre de una cadena, isómero a partir del nombre.
- Idea 5: revisar un doble, cuál tiene cis y trans, cuál tiene un carbono quiral.
- Idea 6: tipo de reacción, producto de una adición, moles de H₂, O₂ de una combustión.

La escena vieja `hidrocarburos` queda con `rehacer: true`, en «Más mesas del tema».

## «En el mundo»: fuentes abiertas

- Eteno y maduración: OpenStax Biology 2e, 30.6.
- GLP: EIA, Hydrocarbon gas liquids.
- Benceno en la gasolina: EPA, regla de tóxicos del aire (0,62 % desde 2011) y ficha Benzene (cancerígeno humano).
- Octanaje: EIA, Gasoline explained.
- Grasas trans: OMS, Trans fat; el doblez del cis, OpenStax Biology 2e, 3.3.
- CO: EPA, aire interior.

No abrieron la norma peruana del benceno (DS 033-2016-SA), UC Davis ni UNEP: por eso el límite citado es el de Estados
Unidos. Los puntos de ebullición del butano y el isobutano («cerca de 0 °C» y «cerca de −12 °C») ya estaban en la unidad y
no se volvieron a comprobar con una fuente.

## Decisiones tomadas (Gerson revisa después)

1. Seis ideas. La nomenclatura no tiene idea propia: va dentro de isómeros, donde el nombre sirve para decidir si dos
   dibujos son la misma molécula.
2. La cuenta de H que faltan (grado de insaturación) entra en la idea 2 sin ese nombre.
3. Z y E se nombran solo como aviso en la idea 5; no se practican.
4. No se enseñan Markovnikov, mecanismos ni sustitución en el benceno.
5. Grupos con oxígeno: solo aparece el etanol como producto. Lo demás queda para Funciones orgánicas.
6. `nombre-polifuncional` y `molecula-grande` siguen en la ficha, pero sus problemas de papel ahora dicen de qué unidad son.
