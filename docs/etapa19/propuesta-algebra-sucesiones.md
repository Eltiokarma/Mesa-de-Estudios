# Propuesta de ideas: «Sucesiones y series» (`algebra.sucesiones-y-series`)

Etapa 19 · método delegado (`docs/metodo/unidad/etapa-delegada.md`) · 23 dic 2026. Sin conflicto crítico.

Base: la unidad de la ronda 2 (14 nov: seis ideas `progresiones`, `limite`, `recurrencia`, `gauss`, `telescopica`,
`serie-geometrica`, sin ejemplos, sin misiones ni leyendas), la investigación `docs/investigacion/etapa22/algebra.sucesiones-y-series.md`
(ChatGPT, por verificar), el temario (`docs/temario-completo.md`, Álgebra §18: unas 102 fichas del banco, la mayoría en
«Límite de sucesiones» (27), progresiones (15), serie geométrica (15), sumas notables y telescópicas (14) y convergencia
(12); entra en la UNI, semanas 18 a 20 de CEPRE-UNI) y San Marcos (`docs/datos/admision-unmsm.csv`: ninguna pregunta de
álgebra sobre sucesiones entre 2019-I y 2027-I; la investigación cita una de 2024-I, área D, de tres números en
progresión aritmética que al cambiarse quedan en geométrica, solo por un solucionario de terceros). Modelos: la propuesta
de `algebra.numeros-reales` (etapa 18) y la unidad `algebra.binomio-de-newton` (calidad 2).

## Qué cambia y por qué
- **La unidad hermana de Aritmética (`aritmetica.sucesiones-y-series`, calidad 2, en `requiere`) ya enseña** el término
  de lugar n de una progresión aritmética y de una geométrica, la suma de una aritmética (Gauss), las sumas notables con
  Σ, las diferencias sucesivas, la suma finita de una geométrica y la suma infinita de una geométrica con |r| < 1. Esta
  unidad no repite nada de eso: lo da por sabido (va en los Datos cuando un ejercicio lo usa) y sube a lo que pide la UNI.
- **Sale `gauss`** (la suma 1 + 2 + … + n al derecho y al revés): es la idea 2 de Aritmética. Su juego no tiene mesa a
  donde mudar sus casos guardados: quedan guardados sin mostrarse (decisión 3).
- **Entra `suma-parcial`**: de la suma de los n primeros, Sₙ, al término (aₙ = Sₙ − Sₙ₋₁), la suma de un tramo
  (Sₙ − Sₘ₋₁) y el primer término S₁. Es la idea 4 de la investigación («una etapa no es el total») a nivel de examen.
- **`progresiones` cambia de tema**: deja «sumar o multiplicar» (Aritmética) y pasa a tres términos seguidos en
  progresión (2a₂ = a₁ + a₃; a₂² = a₁ · a₃), con incógnitas y el problema de San Marcos de una aritmética que se vuelve
  geométrica.
- **`limite` suma el cálculo**: el concepto (converger, acotada, creciente) con el cálculo de límites de cocientes de
  polinomios en n y de potencias rⁿ, que es lo que más pregunta el banco.
- **`recurrencia` pasa a recurrencias lineales** aₙ₊₁ = αaₙ + β y su valor fijo L = β/(1 − α) (va después del límite,
  porque el valor fijo es un límite); Fibonacci queda como uno de sus tipos.
- **`telescopica`** se queda, con saltos de 2 y de 3, el factor 1/d y la telescópica con raíces.
- **`serie-geometrica`** conserva su Predice (la armónica) y sube: condición necesaria que no basta, una geométrica que
  empieza en otro término, dos series que se separan y una telescópica infinita.

## Ideas (seis)

| # | id | Título | Objeto (Lee) | Misión de Juega | Predice |
| --- | --- | --- | --- | --- | --- |
| 1 | `progresiones` (cambia su Predice) | Tres términos en progresión | las pilas de monedas de la alcancía de Lucía (4, 7 y 10) | con 5 y 13 en los extremos, poner en el medio lo que forma una aritmética | 4 y 16 son el 1.º y el 3.º de una geométrica: ¿cuál va al medio? (8) |
| 2 | `suma-parcial` (nueva) | La suma hasta el lugar n | la gradería del coliseo del colegio | que la gradería tenga 45 asientos (Sₙ = n² + 4n: 5 filas) | con Sₙ = n² + 6n, ¿cuántos asientos tiene la fila 5? (15) |
| 3 | `telescopica` (cambia su Predice) | Lo de en medio se cancela | una barra de chocolate que se reparte en 1/2, 1/6, 1/12 | que la suma valga 6/7 | 1/(1·3) + 1/(3·5) + … + 1/(9·11) (5/11) |
| 4 | `limite` (cambia su Predice) | Hacia dónde va una sucesión | los saltos de un juego de patio, cada uno la mitad de lo que falta para la pared | una sucesión acotada que no tenga límite ((−1)ⁿ) | (5n + 1)/(n + 2) para n muy grande (5) |
| 5 | `recurrencia` (cambia su Predice) | Cada término sale del anterior | el tanque de agua de una casa: se usa la mitad cada día y la bomba sube 400 L | con «se usa la mitad», un primer día que deje el tanque siempre igual (800 L) | aₙ₊₁ = aₙ/3 + 6 con a₁ = 0: ¿a qué número se acerca? (9) |
| 6 | `serie-geometrica` (conserva su Predice) | La suma infinita es un límite | la tira de chocolate partida en mitades (lo de Aritmética, como recuerdo) | una razón con la que las sumas se acerquen a 3/2 (r = 1/3) | 1 + 1/2 + 1/3 + …: ¿se acercan sus sumas a un número? (no) |

**Aprendizaje** (una frase por idea):
1. Tres términos seguidos están en progresión aritmética si el doble del medio es la suma de los extremos, y en
   geométrica si el cuadrado del medio es el producto de los extremos.
2. Sₙ es lo acumulado hasta el lugar n; el término de lugar n es Sₙ − Sₙ₋₁, el primero es S₁ y del lugar m al n se
   suma Sₙ − Sₘ₋₁.
3. Si cada término es una resta bₖ − bₖ₊₁, la suma se reduce al primero menos el último; 1/(k(k + d)) se parte en
   (1/d)(1/k − 1/(k + d)).
4. Una sucesión converge a L si desde algún lugar todos sus términos quedan tan cerca de L como se pida; en un cociente
   de polinomios en n mandan las potencias más altas, y rⁿ se acerca a 0 si |r| < 1.
5. En aₙ₊₁ = αaₙ + β con |α| < 1, los términos se acercan al valor fijo L = β/(1 − α), cualquiera que sea a₁.
6. Una serie converge si sus sumas parciales se acercan a un número; que los términos tiendan a 0 hace falta pero no
   basta, y una geométrica con |r| < 1 suma su primer término entre 1 − r, empiece donde empiece.

**Juega, sin delatar Predice:** el juego 1 solo arma progresiones aritméticas (Predice pide el medio de una geométrica);
el 2 usa Sₙ = n² + 4n (Predice, n² + 6n, y pide una fila, no un total); el 3 solo tiene saltos de 1 (Predice, factores
que van de 2 en 2 y el ½); el 4 no tiene cocientes de polinomios (Predice sí); el 5 usa α = 1/2 o 3/4 con β = 400 (Predice,
α = 1/3 y β = 6); el 6 muestra geométricas (Predice, la armónica).

**«Ahora tú» y «Así se resuelve»** salen de los mismos cuatro tipos por idea (el de examen al final), con otra semilla
(semilla + 900) en «Así se resuelve». Entre paréntesis, el nombre que lleva en `_v.tipo` cuando difiere:
1. `pa-x` (tres expresiones en aritmética: x) · `pg-x` (tres en geométrica: x) · `dos-terminos` (`dos`; aₘ y aₙ dados: otro
   término) · `pa-pg` (examen: tres en aritmética que, al sumarles números, quedan en geométrica; en «Así se resuelve»
   pide el menor, en «Ahora tú» el mayor, para que no se repitan).
2. `termino` (aₘ desde Sₙ = pn² + qn) · `tramo` (aₘ + … + aₙ) · `primero` (Sₙ con número suelto: a₂ − a₁) · `exponencial`
   (examen: Sₙ = bⁿ − 1, un término).
3. `uno` (1/(k(k + 1))) · `factores` (factores que van de d en d) · `salto` (1/(k(k + 2))) · `raices` (examen: 1/(√k + √(k + 1))).
4. `grado1` · `grado2` · `grados` (grados distintos: 0 o sin límite), los tres con `_v.tipo` `cociente` · `potencias`
   (examen: con bⁿ⁺¹).
5. `terminos` (calcular a₄) · `fijo` (el valor fijo) · `fibonacci` · `beta` (examen: β desde el límite).
6. `cola` (geométrica desde n = 2 o 3) · `dos-series` (`dos`; Σ(bⁿ + cⁿ)/eⁿ) · `cual` (cuál converge; en «Así se resuelve»,
   si una serie dada converge y cuánto suma) · `tele-infinita` (`teleInf`, examen).

## Notación, letras y colores
- aₙ el término de lugar n (a₁ el primero); n el lugar o cuántos términos se suman; m otro lugar; k el lugar que recorre
  una suma o una fila; d la diferencia; r la razón; Sₙ la suma de los n primeros y S la de una serie; L el límite (y el
  valor fijo de una recurrencia, que es su límite); α el número que multiplica al término anterior y β el que se suma en
  una recurrencia; bₖ la lista auxiliar de la telescópica; x la incógnita. Van en `letras`.
- aₙ₊₁ se dice «el término que sigue a aₙ» antes de usarse (el error AL34, leerlo como aₙ + 1, está documentado).
- **Colores fijos** (prueba propia): término (aₙ, a₁) naranja; paso o factor (d, r, α) turquesa; lo que se pide (Sₙ, S, L
  y la incógnita x) violeta; n, k, β y bₖ en tinta. Ni carmín ni verde (antes: Sₙ verde junto a aₙ naranja, que en
  protanopía casi no se distinguen, y L carmín).

## Práctica
Plantilla nueva `sucesiones-practica` (formato predicciones, `TIPOS_POR_IDEA`, tres tipos por idea con uno de examen:
`pa-termino`, `pg-termino`, `dos-terminos` · `sn-termino`, `suma-pa`, `tramo` · `tel-uno`, `tel-salto`, `tel-dos` ·
`lim-cociente`, `lim-grados`, `lim-potencias` · `rec-terminos`, `rec-fijo`, `rec-fibo` · `serie-suma`, `serie-cola`,
`serie-razon`;
`casos.json` rehechos por otro camino en `generador.test.js`, `papel.json` con `herramientas/papel-generador.js`). La escena
`sucesiones` (la torre de fichas) va a «Más mesas del tema»: se agrega la unidad a su `rehacer`. Reserva de la prueba del
curso (las formas ya tienen 10 pares): `sys-01` (aₙ desde Sₙ) y `sys-02` (límite de un cociente), con su verificador.

## Laboratorio
Se conservan las cuatro mesas con sus ids y su orden: `sumas-3d` (la mesa 3D, tal cual: id, orden, pieza y motor, con su
lista de ideas), `banda` (idea 4), `razon` (idea 6) y `aritmetica` (idea 1). Sus colores pasan a los de la unidad (la
banda y el límite, de carmín a violeta; las sumas, de verde a violeta). Ninguna mesa sale: no hay casos que mudar.

## Avance (`nucleo/avance.js`, bloque propio)
Se conservan cinco ids; cuatro cambian su Predice (`progresiones`, `limite`, `recurrencia`, `telescopica`) y
`serie-geometrica` la conserva; sale `gauss` y entra `suma-parcial`. Va un bloque en `REHECHAS_E6`:
`{ u: 'algebra.sucesiones-y-series', p: 'prediccionSYS', e: 'estudiadaSYS', cambian: [las cuatro], antes: [las seis de
antes] }`, con su prueba.

## Decisiones tomadas (Gerson revisa después)
1. **No se repite Aritmética.** El término de lugar n, la suma de una aritmética, Σ con sumas notables, las diferencias
   y la suma infinita básica de una geométrica son de `aritmetica.sucesiones-y-series`, que esta unidad pide. Aquí van
   en los Datos cuando hacen falta. Descartado: dejar `gauss` y el «2, 4, 8, ¿qué sigue?» de la idea 1, que repetían
   Aritmética y Razonamiento inductivo.
2. **Seis ideas, sin séptima.** El banco pesa más en límites (27 fichas): el concepto y el cálculo van juntos en la idea
   4, y las recurrencias usan el límite en la 5. Descartado: una séptima idea con `septimaIdea` para el cálculo de
   límites (alarga la unidad sin pregunta nueva de examen).
3. **Sale `gauss` y su juego.** Los casos guardados de su juego en el laboratorio (`juego-gauss`, control n) no tienen
   mesa equivalente: quedan guardados sin mostrarse, como los logros de las mesas que salieron el 22 dic. Descartado:
   mudarlos al juego de `suma-parcial`, que tiene otro sentido (la gradería) aunque comparta el control n.
4. **Colores: n en tinta, sin carmín.** Aritmética pinta n de carmín; aquí n casi siempre va dentro de un subíndice y el
   carmín queda lejos del naranja de aₙ (0,062 en OKLab, el par más flojo del molde). Lo pedido, violeta, como en todas
   las unidades de álgebra con calidad 2.
5. **Sin «En el mundo»** en esta pasada: los hechos posibles (el voladizo de libros apilados, que crece como la armónica;
   el enfriamiento de una taza, que es una recurrencia) no se pudieron verificar en su fuente primaria sin red. Queda
   para el cierre.
6. **La mesa 3D `sumas-3d` queda tal cual** (id, orden, pieza, motor, consigna, retos e ideas). Su lectura usa el ayudante
   Sₙ de la unidad, que ahora pinta Sₙ violeta en vez de verde: es el color de la suma en toda la unidad.
7. **San Marcos:** el CSV de admisión no trae preguntas de esta unidad; el tipo `pa-pg` se arma por la pregunta que la
   investigación atribuye a 2024-I (área D) sin copiarla (regla 5: contenido propio).
