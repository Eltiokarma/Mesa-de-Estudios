# Propuesta de ideas: «Tipos de funciones y función inversa» (`algebra.tipos-de-funciones-e-inversa`)

Etapa 19 · método delegado (`docs/metodo/unidad/etapa-delegada.md`) · 23 dic 2026. Sin conflicto crítico. La unidad queda en `estado: 'completa'`, versión 0.4.0, **sin** `calidad: 2` (la simulación del validador con la marca da 0 problemas en 400 semillas).

## Ideas (las cinco conservan su id, con otra Predice; marcas `prediccionTFI` y `estudiadaTFI` en `nucleo/avance.js`, bloque de `REHECHAS_E6` con su prueba)

| # | id | Título | Objeto (Lee) | Juega (ejes) y misión | Predicción |
| --- | --- | --- | --- | --- | --- |
| 1 | `paridad` | Funciones par e impar | puente simétrico | elegir la fórmula y mover el punto: una función impar con el punto naranja en a = 2 | f(x) = x² con dominio [−1; 3]: ¿es par? (no: el dominio no es simétrico) |
| 2 | `monotona` | Sube, baja y queda acotada | ruta de subida y bajada | mover los bordes a y b: un intervalo de ancho 2 donde la función solo baje | mínimo de x² − 6x + 10 en [1; 5] (1, en el vértice; distractores de los bordes) |
| 3 | `inyectiva` | Inyectiva, sobreyectiva, biyectiva | casilleros de un colegio | elegir la fórmula y subir la recta horizontal: una altura que la recta toque dos veces | f: [0; +∞⟩ → [0; +∞⟩, f(x) = x² (biyectiva) |
| 4 | `inversa` | La función inversa | termómetro con °C y °F | mover m y b: que el punto de x = 1 quede sobre y = x | f(x) = 2x + 6, f⁻¹(10) = 2 (distractores 26, 1/26 y 8) |
| 5 | `modelacion` | Un modelo tiene su dominio | tanque con su escala | mover V₀ y r: que el tanque se vacíe justo a los 10 minutos | llenado V = 200 + 50t con capacidad 1100 L: dominio [0; 18] |

La restricción de rama para invertir una cuadrática va dentro de `inversa` (tipo de «Ahora tú» y ejemplos de nivel 3), no como idea aparte. Lo que ya enseña `algebra.funciones` (dominio, rango, composición, transformaciones) no se repite: aquí solo se usa.

## Notación, letras y colores
Intervalos ⟨a; b⟩ y [a; b], f⁻¹ dicho en palabras («la inversa de f») antes de usarse y con la advertencia de que el −1 no es un exponente. Naranja (`o`): la entrada x; turquesa (`i`): la salida y; violeta (`f`): lo que se pide; tinta para lo demás. Sin carmín ni verde fuera de la mesa 3D (que queda idéntica byte a byte). Tabla `letras`: x, y, f, g, h, a, b, c, k, m, t, V, r, d, C, F, A, B, P, I; C tiene dos sentidos en ideas distintas (grados Celsius en la 4, costo en la 5), dichos en cada idea.

## Laboratorio
Las cuatro mesas siguen, con sus id y su orden: `lamina-3d` (intacta: ni la pieza `alg-lamina-3d` ni `nucleo/laminas3d.js` se tocaron), `espejo`, `recta-horizontal` y `dos-tanques` (recoloreadas al esquema de la unidad, con su `alt`). No sale ninguna mesa, así que no hay migración de lo guardado.

## Pieza nueva
`nucleo/kit/piezas/alg-tipos.js` (puente, ruta, casilleros, termómetro, tanque): dibujos de prueba (plan de calidad, M4), con su prueba `alg-tipos.test.js` (pureza, sin NaN, colores, alt, que todo quepa y nada se encime).

## Práctica y prueba
Plantilla nueva `tipos-funciones-practica` (15 tipos, tres por idea, uno de examen en cada una):
- paridad: simetria (1), tipo-formula (2), parametros (3)
- monotona: extremo-recta (1), rango-recta (2), minimo-parabola (3)
- inyectiva: otra-entrada (1), tipo-funcion (2), menor-a (3)
- inversa: inversa-valor (1), inversa-recta (2), inversa-cociente (3)
- modelacion: vaciado (1), tarifa (2), corral (3)

Alternativas de texto (`P.armarTexto`), con unidades en la respuesta cuando la magnitud las tiene; los errores se eligen para que la correcta no quede como la alternativa central. `generador.test.js` rehace cada respuesta por otro camino (fórmulas leídas del texto y evaluadas punto por punto, extremos y rangos en una malla fina, inversas comprobadas componiendo con f) en 600 semillas y en 400 por idea, recalcula el valor de cada distractor numérico desde su error y comprueba que la práctica no repite ninguna Predice. Papel de 8 problemas con `herramientas/papel-generador.js` (con Datos). `grafica-perillas` queda en «Más mesas del tema» con `"rehacer"`; `exponenciales-logaritmos` y `funciones-dominio-rango` dejan de servir a la unidad (sus cuatro filas de `nucleo/repaso-tipos.js` salen y esos tipos quedan sin fila). Reserva `tfi-01` (valor de la inversa) y `tfi-02` (mínimo de una cuadrática en un intervalo cerrado), con su verificador en `catalogo/pruebas/verificar.js`.

## «En el mundo»
Solo en la idea 4: el cifrado de César (correr cada letra tres lugares) y su inversa (correrla tres lugares hacia atrás), según Suetonio, *Vida de Julio César*, 56. La cita sale de memoria, sin red para cotejarla: por confirmar. Las demás ideas no llevan «En el mundo» porque no hubo un dato con fuente verificable.

## Decisiones tomadas (Gerson revisa después)
1. **Cinco ideas con los mismos id; la restricción de rama va dentro de `inversa`.** Descartado: una sexta idea «Restringir el dominio», que repetía el gesto de la idea 3 y alargaba la unidad.
2. **Las cuatro mesas se quedan.** `espejo`, `recta-horizontal` y `dos-tanques` siguen sirviendo a las ideas 4, 3 y 5; solo se recolorearon. Descartado: retirar las viejas, que obligaba a migrar lo guardado sin ganar nada.
3. **Otra Predice en las cinco ideas** (todas cambian; entrada de `REHECHAS_E6` con `cambian` y `antes` iguales). La de la idea 1 pregunta por un dominio no simétrico, que es el error más común al clasificar paridad.
4. **«En el mundo» solo en la idea 4, con la cita de Suetonio de memoria.** Descartado: datos de puentes, tarifas o tanques reales sin fuente que se pudiera abrir (la regla de la etapa manda quitarlos).
5. **Glosario: dos términos nuevos para llegar al mínimo de dos por idea** (`restringir` en la idea 4 y `cambio constante` en la 5). `inversa` no choca con el término de Matrices porque aquel es `local: true`.
6. **La práctica deja los distractores numéricos de nivel 3 sin el valor en todas las explicaciones** (mínimo de parábola, menor a, corral): ahí la explicación dice el dato que falta (el vértice, la mitad) en lugar de repetir el número, porque el número sale de un paso que el alumno no hizo. Descartado: forzar «sale N» en cada una, que obligaba a explicar cuentas que no están en el ejercicio.
