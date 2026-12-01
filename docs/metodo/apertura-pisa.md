# Apertura de cada unidad con Entrada PISA (Gerson, 27 nov 2026)

Gerson: «a todas las unidades vamos a añadirles una introducción con el skill Entrada PISA, esto ayudará a aperturar
cada y todas las unidades dando un entendimiento del curso aplicado a la vida diaria. Se ubicará en la cara inicial del
curso, a la derecha quedarán los botones orientados en columnas. Esa introducción debe ir acompañada de una imagen y de
ecuaciones con colores si es que es necesario.»

El criterio de escritura es el skill, copiado en `docs/metodo/entrada-pisa.md` (manda sobre este documento en lo que
toca al texto). Se llama **apertura** en el código, porque `entrada` ya es la «Prueba del tema» (`est.temas[id].entrada`).

## Dónde va

En la portada de la unidad (`#/unidad/<id>`, la pantalla con Teoría, Laboratorio, Ejercicios, Exámenes, Prueba del tema
y Dejar una pregunta):

- **Pantalla ancha** (≥ 900 px): dos columnas. A la izquierda, la apertura (título en pregunta, párrafos, imagen de dos
  paneles, ecuación a color si hace falta y la pregunta «Antes de seguir»). A la derecha, los botones de la unidad
  apilados en una columna.
- **Celular**: la apertura arriba, plegable después de la primera visita (se abre entera la primera vez; luego queda el
  título y «Leer la introducción»), y los botones debajo, como hoy.
- La cabecera de la unidad (ícono, título, temas, «La estudié») no cambia.

## Formato

Un archivo por unidad, aparte de la teoría (para no chocar con quien edita la teoría):
`contenido/aperturas/<curso>/<unidad>.js`, módulo que sirve en el navegador y en Node, como las unidades de teoría.

```js
{
  unidad: 'fisica.vectores',
  titulo: '¿Por qué dos personas que jalan con 100 N no le dan 200 N a la caja?',
  parrafos: [ ... ],          // 3 o 4; cada uno, texto o lista de piezas con nodos de ecuación y colores de la unidad
  figura: { antes: 2, pieza: '<pieza del kit>', datos: {...} } // o { svg: '<svg …>' } de dos paneles
                              // «Lo que predice» y el rótulo de ficha.panelDerecho; `antes` = después de qué párrafo va
  ecuacion: [...],            // opcional, nodos de nucleo/ecuacion.js con los colores de la unidad
  pregunta: '…',              // «Antes de seguir»: no se responde aquí
  ficha: { panelDerecho, seLleva, alcance, choque, atajo, porVerificar } // para Gerson; la app no la muestra
                              // panelDerecho: 'medido' | 'calculado' | 'deducido' (Mesa, 1 dic, delegado: rótulo honesto)
}
```

## Reglas que se comprueban (prueba común `contenido/aperturas/aperturas.test.js`)

- Título en pregunta (termina en «?»), 3 o 4 párrafos, oraciones de al menos 10 palabras, coma decimal, sin raya.
- La figura tiene dos paneles y pasa por la pieza o el SVG sin NaN. El izquierdo dice «Lo que predice». **El rótulo del
  panel derecho dice cómo se obtiene el dato** (Mesa, 1 dic, delegado: rótulo honesto; antes solo lo cumplían las
  aperturas que corrigió la auditoría de fuentes del 30 nov, `docs/investigacion/verificacion-mundo-2/aperturas.md`).
  Cada apertura lo declara en `ficha.panelDerecho`:
  - `'medido'`, «Lo que se mide»: lo dice un instrumento, una medición publicada o una observación (el reloj, el recibo,
    una tabla de puntos de fusión, un metaanálisis, lo que se ve en la llama);
  - `'calculado'`, «Lo que se calcula»: sale de una cuenta con datos, aunque el texto diga «si midieras» o se pueda
    comprobar en casa (un modelo de frenado, el seno de un ángulo, un conteo);
  - `'deducido'`, «Lo que se deduce»: sale de un razonamiento sin cuenta (un palomar, una propiedad del paralelogramo,
    las reglas de un juego, lo que dice un texto).

  Si el panel muestra a la vez algo medido y algo calculado, el rótulo sigue a lo que el alumno compara con su
  predicción. En razonamiento verbal, cuando el choque es entre dos lecturas de un texto, los paneles son «Lo que se
  entiende» y «Lo que dice», y `panelDerecho` es `'deducido'`. La prueba exige que el campo exista, que la figura traiga
  su rótulo y que ni la figura ni el texto alternativo digan ninguno de los otros dos. Volver a «se mide» pide una
  medición con fuente en `porVerificar`.
- No delata: la apertura no contiene la respuesta de ninguna Predice ni misión de la unidad (misma comprobación que el
  glosario y Lee).
- La ficha está completa (`seLleva` incluido); `porVerificar` lista los datos de memoria.
- Sin `ficha` visible en la app.

## Lo que el alumno se lleva (Gerson, 27 nov, después del piloto)

Gerson leyó el piloto: «al leer la introducción, el estudiante debe llevarse algo a casa; de geometría molecular no se
llevarían nada»; el choque de la hibridación («el s y el p fallan») no quedaba claro; «la pregunta guía también debe
de ser muy clara»; y los ejemplos del skill eran ejemplos, no textos para poner. Por eso, además del skill:

1. **Algo para llevarse.** Al terminar la apertura, el alumno puede decir en una oración propia qué aprendió del mundo,
   aunque todavía no sepa el tema: «la forma de una molécula decide si se mezcla con el agua», «la regla de tres solo
   sirve si las dos cantidades crecen juntas a la par». Esa oración va en la ficha como `seLleva` y el texto la deja
   clara sin enunciar la regla de la unidad.
2. **Un choque que un alumno de 5.º entienda solo.** Con cosas que ve o que ya estudió en el colegio, no con un modelo
   que todavía no tiene (orbitales, hibridación). Si para ver el choque hay que saber el tema, el choque está mal elegido.
3. **La pregunta guía es clara y se puede pensar.** Una sola pregunta, de una línea o dos, sobre algo del texto o de la
   imagen, que el alumno pueda intentar responder con lo que sabe (aunque se equivoque). Nada de preguntas que solo
   entiende quien ya leyó la teoría.
4. **Texto propio.** Los ejemplos del skill (la talla del niño, el metano) muestran el método; no se copian ni se
   adaptan. Cada apertura busca su propio hecho cotidiano.

## Segunda revisión: choques honestos (Gerson, 27 nov, después de leer las 62)

Gerson encontró errores en cinco que leyó. En el queque de división de polinomios, 25 trozos entre 6 personas sobra 1;
«con 100 trozos sobrarían 4», dice el texto, pero la segunda cuenta reparte entre 11, no entre 6: cambia el divisor a
escondidas para fabricar la sorpresa. Y el título de números primos («¿Por qué un alumno más puede arruinar todos los
grupos de trabajo?») puede hacer sentir mal al alumno nuevo. Por eso, además de lo anterior:

5. **Comparación justa.** La expectativa y lo medido hablan del mismo caso con las mismas cantidades. Si de un ejemplo
   al otro cambian dos cosas a la vez (el tamaño y el divisor), la «sorpresa» es un truco y no se publica.
6. **Nada de muñecos de paja.** La predicción equivocada tiene que ser una que un alumno de verdad haría. Si nadie se
   equivocaría ahí, no hay choque.
7. **Si es intuitivo, se dice intuitivo.** No hace falta forzar una sorpresa: si la idea se entiende sin romperle la
   cabeza al alumno y sirve en la vida, la apertura la muestra aplicada (dónde se usa, qué permite hacer) y la pregunta
   guía invita a usarla. El esquema de dos paneles se mantiene, pero «Lo que predice» puede ser la intuición correcta.
8. **Títulos que no hieren.** Ningún título ni ejemplo pone a una persona (un alumno, un grupo, una familia) como el
   problema o la causa de algo malo.
9. **Si no hay un buen hecho, se investiga.** Cuando no aparece un caso cotidiano honesto, la apertura se marca para
   un agente que la investigue con calma, en vez de rellenar con un choque forzado.

## Tercera pasada: líneas y palabras (Gerson, 27 nov)

10. **Cada ecuación en su línea.** Toda ecuación, equivalencia, cuenta o paso de un número a una letra («el 9, que es
    3 × 3, pasa a ser x²») va en una línea sola, como en la teoría, no metida en la oración. En el párrafo se escribe
    `{ linea: [ ...partes de nucleo/ecuacion.js... ] }` entre los trozos de texto; la app la pinta centrada y el texto
    sigue debajo. Una cuenta por línea; si son varios pasos, una línea por paso. Los números sueltos de un dato
    («unos 5 km») siguen en la oración.
11. **Una palabra, un sentido.** Si una palabra con varios sentidos («cuenta»: la que se paga y la que se calcula;
    «clase», «grado», «carga», «masa», «resto», «nota») aparece dos veces en el mismo párrafo con sentidos distintos,
    se cambia una por otra palabra.
12. **Nombres claros.** Se usa el nombre con que la gente conoce la cosa («estafa piramidal», no «pirámide de dinero»).

## Revisión del Escribidor Escribano (Gerson, 27 nov)

Toda apertura pasa, después de escrita, por una revisión aparte con la skill `anthropic-skills:escribidor-escribano`,
hecha por un agente que no la escribió: coherencia entre párrafos (cada uno sigue del anterior y el choque se entiende
sin releer), que el título, la imagen y la pregunta hablen del mismo choque, y las reglas de la casa (oraciones de al
menos 10 palabras, sin raya, coma decimal, de tú, nada telegráfico). Esa revisión no cambia datos medidos ni el choque:
si ve un problema de contenido, lo anota en la ficha. Sin esa revisión, la apertura no se publica.

## Piloto

Tres unidades antes de las 158: `aritmetica.magnitudes-proporcionales`, `quimica.geometria-molecular` y
`fisica.vectores`. La primera versión (27 nov) partió de los ejemplos del skill y Gerson la rechazó por lo de arriba;
la segunda se escribe desde cero con los cuatro puntos. Capturas a 390 y 1280 px para Gerson; si las aprueba, se
escribe una por unidad, curso por curso.
