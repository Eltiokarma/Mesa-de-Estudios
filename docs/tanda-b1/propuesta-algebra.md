# Tanda B1 · Álgebra: «Funciones y sus gráficas» (`algebra.funciones`)

Escrita el 22 dic 2026 (método delegado). Unidad modelo: `algebra.valor-absoluto-y-radicales`. Investigación previa: `docs/investigacion/etapa19/algebra.funciones.md` y `docs/investigacion/algebra-funciones-ideas-erroneas.md`; sus cuentas se rehicieron, no se copiaron.

La unidad siguiente, «Tipos de funciones y función inversa», trae par e impar, monotonía, inyectiva, sobreyectiva e inversa. Aquí no se adelantan.

## Las seis ideas (mismos `id`)

| `id` | Título | La idea en una frase | Escena que la abre |
|---|---|---|---|
| `dominio-rango` | Dominio y rango | A cada entrada le toca una sola salida; dominio: lo que puede entrar; rango: lo que de verdad sale | Una jarra de 3 L |
| `cuadratica` | El vértice de la parábola | En la recta, y cambia siempre igual; en la parábola, el vértice está en x = −b/(2a), al medio de dos puntos de igual altura | Un pase alto |
| `especiales` | Cuatro funciones especiales | Distancia al 0, raíz, signo y piso; el piso de un negativo es el entero de la izquierda | Los años cumplidos |
| `composicion` | Función compuesta | La salida de g entra en f; el orden importa y g(x) tiene que servirle a f | Papas y mototaxi |
| `traslaciones` | Mover y voltear gráficas | f(x − h) + k mueve; un menos afuera o adentro voltea | Papel de calco |
| `polinomial` | Raíces y extremos de un polinomio | Exponente impar cruza, par rebota; lejos manda el término principal | El salto del delfín |

## Letras

x entrada, y salida, f y g nombres de función, h y k corrimientos, a, b y c coeficientes de ax² + bx + c (y a, el número de adelante de un polinomio), m y n en y = mx + n, r₁, r₂ y r₃ raíces. La recta usa n y no b, para que b sea siempre el número que va con x en la parábola. V y t quedan para la mesa del recipiente.

## Colores (uno por magnitud)

Entrada y dominio, naranja; salida y rango, turquesa; punto clave (inicio, vértice, raíz), corrimiento (h, k) y valor intermedio de una composición, violeta. La curva de base va en tinta con línea cortada. Ni carmín ni verde. Es el par x–y de Sistemas y de Programación lineal, y el de la mesa 3D de los recipientes.

## Mapa de misión y predicción

| Idea | Misión | Predicción (sin cambios) | Qué se guarda en el juego |
|---|---|---|---|
| 1 | Curva desde x = −2 con menor altura 2 | Rango de y = x² + 3 | Ningún cuadrado antes de predecir |
| 2 | Abre hacia abajo con vértice en x = −1 | Vértice de x² − 6x + 5 | Ni la fórmula ni el punto medio |
| 3 | Salida 2,5 con entrada negativa | ⌊−1,2⌋ | ⌊x⌋ con x negativo no se muestra |
| 4 | Con f∘g, que salga 11 | Dominio de √(x − 4) como composición | Nada del dominio |
| 5 | Llevar (4; 2) a (−4; 1) | Dónde empieza √(x − 2) + 1 | El corrimiento a lo ancho |
| 6 | Rebote en 2 y cruce en −1 | −(x − 1)(x + 1)(x − 2) con x grande | El signo negativo de adelante |

Las seis predicciones conservan pregunta, opciones, ids y correcta: el avance guardado no cambia y `nucleo/avance.js` no se tocó.

## «Ahora tú» y «Así se resuelve» (cuatro tipos por idea, niveles 1, 1–2, 2 y 3)

1. Evaluar con un negativo · dominio de una raíz o una división · rango · dominio con dos condiciones.
2. Recta por dos datos · x del vértice · máximo o mínimo · subir el precio (ingreso máximo).
3. Piso más valor absoluto · signo por piso · raíz de un cuadrado con barras y signo · ⌊x − p⌋ = n.
4. Componer en un número · sumar, restar o multiplicar · regla de la composición · dominio de la composición.
5. Vértice o inicio · reflejo de un punto · escribir la ecuación · un punto con tres cambios.
6. Corte con el eje y · dónde rebota · qué pasa lejos · hallar el número de adelante.

## Práctica nueva: `plantillas/funciones-practica`

Tres tipos por idea (uno por nivel), distintos de los de «Ahora tú» en lo que preguntan, y ocho problemas de papel.

`funciones-dominio-rango` y `grafica-perillas` pasan a «Más mesas del tema» en esta unidad (`rehacer`). La primera mezcla exponenciales y logaritmos, que el alumno todavía no vio. A sus problemas de papel se les puso de qué unidad son y sus datos.

## «En el mundo»: fuentes abiertas el 22 dic 2026

1. Sensación térmica con dominio (10 °C o menos y más de 3 mph): National Weather Service, `weather.gov/safety/cold-faqs`.
2. Golden Gate, 1280 m entre torres: `goldengate.org`, estadísticas de diseño. La página no dice que el cable sea una parábola; el texto lo cuenta como el modelo de los cálculos.
3. `//` e `int` de Python: manual, «Built-in Types».
4. °F → °C → K: NIST SP 811, apéndice B.8.
5. Día lunar de 24 h 50 min: NOAA, «The Lunar Day».
6. Exponente 3 de la rapidez del viento: Departamento de Energía de EE. UU., «Small Wind Handbook». El «8 veces» es cuenta propia (2³).

La historia de la unidad (MacTutor) quedó como estaba.

## Laboratorio

La mesa 3D del recipiente no se tocó. En «trasladar», «parabola» y «polinomio» solo cambiaron los colores, para que sigan los de la unidad; mismos ids, controles y valores guardados.

## Decisiones tomadas (Gerson revisa después)

1. **Letras de la recta: y = mx + n.** Muchos libros peruanos usan y = mx + b; se eligió n para no usar b con dos sentidos en la misma idea.
2. **El piso se llama «máximo entero» y «piso», y se escribe ⌊x⌋.** El papel de `funciones-dominio-rango` usa ⟦x⟧, como en los exámenes; se dejó con su aclaración en «Datos».
3. **El juego de la idea 3 no muestra ⌊x⌋ con x negativo** y lo dice en su lectura, para no dar la predicción.
4. **`rehacer` en `funciones-dominio-rango`**: la práctica principal de la unidad pasa a ser la nueva.
5. **Seis dibujos de prueba** (jarra, pelota, torta, cadena, calco y delfín) en `nucleo/kit/piezas/alg-funcion.js`, marcados con `data-prueba`. Decide cuáles se reemplazan.
6. **El cable del Golden Gate como parábola** es un modelo de cálculo sin fuente primaria propia: si no convence, se cambia el caso.
