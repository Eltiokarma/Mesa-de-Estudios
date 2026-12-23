# «Ver el camino»: practicar qué ver primero

Pedido de Gerson (22 dic 2026): en geometría plana, resolver casi siempre depende de saber qué trazar, qué figura está escondida y qué teorema toca; en trigonometría, de reconocer la equivalencia que reduce la expresión; en polinomios, de reconocer la forma. Esa mirada se practica repitiendo, y en la app no había dónde.

**Qué es.** Una práctica corta, aparte de la teoría y de los ejercicios. El alumno no hace la cuenta: elige el trazo, la figura o la forma, y la app muestra adónde lleva. Cada caso toma unos segundos y los casos no se acaban, porque los arma un generador con semilla.

**Por qué puede funcionar.** Kellman, Massey y Son (2010) entrenaron el reconocimiento de estructuras en matemática con muchos casos breves y variados, sin resolverlos. La práctica mezclada obliga a elegir la estrategia y no solo a aplicarla (Rohrer y otros, 2020). Las referencias están en `docs/fundacional.md`, «Fuentes». Ninguna de las dos probó esta pantalla: falta verla con alumnos.

## El recorrido

1. **Mira.** La primera vez que sale una familia, la app muestra el camino paso a paso y «La señal» que lo anuncia. Se puede pedir otra figura.
2. **Ahora tú.** El alumno decide cada paso. Si toca un trazo, lo ve en el dibujo antes de confirmarlo. Un error muestra su porqué y deja probar de nuevo; «No lo veo» enseña el paso.
3. **Sesión.** Son ocho casos con las familias mezcladas y, como mucho, tres familias nuevas. La familia fallada vuelve en la misma sesión. Dos casos limpios seguidos la dan por vista, y vuelve al día, a los 3, a los 7 y a los 21 días.

Se entra desde los Ejercicios de la unidad. En la página del curso hay una mezcla de todas las unidades que el alumno ya empezó.

**Regla 3.** El «Mira» hace de exploración: el alumno puede pedir las figuras que quiera antes de que se le pregunte algo. No es jugar: es un caso resuelto que se avanza con un botón. Gerson lo aceptó como excepción escrita a la Regla 3 (23 dic 2026, `CLAUDE.md`), porque aquí se practica reconocer y el concepto ya se aprendió en la teoría.

## Archivos

- `contenido/camino/<curso>/<unidad>.js`: las familias de una unidad. Hay tres de molde: `geometria/circunferencia.js`, `trigonometria/identidades-fundamentales.js` y `algebra/productos-notables.js`.
- `nucleo/camino.js`: formato (en la cabecera), geometría, dibujo, sesión, lector de expresiones y validador.
- `app/camino.js` y el bloque «Ver el camino» de `app/estilos.css`: la pantalla.
- `herramientas/camino/desborde.js` busca fórmulas que no caben en un celular de 360 px; `herramientas/camino/ver-camino.js` saca las capturas.
- `npm run catalogo` anota qué unidades tienen camino (`u.camino`).

## Cómo se escribe una unidad

1. Lee el mapa de la unidad (`node herramientas/mapa-unidad.js <curso.unidad>`) y elige **de 5 a 7 familias**. Una familia es *una señal que se ve y el camino que abre*. No es un tema ni una fórmula suelta. Prueba: si la señal no se puede señalar con el dedo en la figura o en la expresión, no es una familia.
2. Escoge las que más salen en los exámenes de admisión (`docs/datos/admision-unmsm.csv`) y las que el alumno no ve solo: una paralela que falta, un isósceles escondido, un factor común que hay que fabricar. Lo que se resuelve reemplazando en una fórmula se queda en los ejercicios.
3. Cada caso tiene de 2 a 4 pasos. El primero es casi siempre *qué trazas* o *qué trozo miras*; el segundo, *qué apareció*; el último, *qué teorema o identidad usas*. La cuenta final la pone el cierre.
4. Los distractores son trazos o cambios que un postulante intentaría de verdad, y todos se pueden dibujar o marcar. El `porque` dice qué le falta a ese camino, sin retar.
5. Varía la figura: medidas, orientación y también el aspecto (vértices en otro orden, el dato en otro lado). Si todas se parecen, el alumno aprende la foto y no la señal. El encuadre ya gira y refleja.

**Verdad.** Las figuras van a escala: los puntos se calculan con `G`, no a ojo. Cada caso lleva `comprobar` (geometría, midiendo en los puntos) o `vale` (expresiones, evaluadas en `valores`). La cuenta de `comprobar` es independiente del resultado que se muestra. El validador también lee la expresión escrita y la evalúa, así que ve un paréntesis que falta.

**Textos.** Mandan el skill escribidor-escribano y los topes de `TOPES`. No se usa la raya. Se pone coma decimal y el signo menos verdadero (−). Las letras del enunciado son las mismas que las del dibujo. Un término técnico que la unidad no enseñó no aparece. La correcta no puede ser la opción que más se explica.

**Revisión.** Tres pasadas:

```
node --test contenido/camino/camino.test.js nucleo/camino.test.js
python3 -m http.server 4174 &          # una sola vez, desde la raíz de tu árbol
node herramientas/camino/ver-camino.js <curso.unidad> <carpeta>   # mira cada PNG y lee texto.txt
```

En los PNG se busca: rótulos encimados o fuera del marco, la respuesta visible antes de tiempo, una opción cuyo trazo no se distingue, un texto que se parte mal en 360 px.

## Alcance

Entran las 14 unidades de geometría plana, las de trigonometría donde hay que reconocer una equivalencia o una figura, y las de álgebra que trabajan con polinomios. Quedan fuera los cuatro temas de sólidos (Gerson pidió el plano 2D) y las unidades donde no hay nada que reconocer antes de calcular.
