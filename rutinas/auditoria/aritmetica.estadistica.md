# Auditoría de contenido: «Estadística descriptiva» (aritmetica.estadistica)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`5-auditor.md` y de la tanda B1), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del
constructor: `docs/tanda-b1/propuesta-aritmetica.md`. Lector en frío: `rutinas/frio/aritmetica.estadistica.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las cuatro medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno en el código y rehechos a mano (respuesta, letra y valor de cada distractor de
  los 30 de nivel 3). Ninguna respuesta falsa.
- Las seis predicciones, las reglas con su «Vale si», «En el mundo» y los textos de Lee, enteros.
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea y momento (2400 casos); 2300 se rehicieron con un script propio
  que lee el enunciado y la figura (`scratchpad/aud-estadistica/cuentas.js`; cuartil por mezcla de vecinos, varianza desde
  la media) y coinciden todos; 5 no los leyó mi analizador (frase «hubo 1 gol») y 95 son de clasificar variables, leídos
  en muestra.
- Práctica: 600 semillas de `plantillas/estadistica/generador.js` (los 18 tipos, 23 a 45 casos por tipo) rehechas desde
  `_datos`; los 18 de `casos.json` y los 10 de papel, a mano. Sin diferencias. Letra correcta repartida.
- Convenios: en todo ejercicio de cuartiles los Datos traen el lugar k(n + 1)/4 (y la interpolación cuando hace falta);
  en varianza, el enunciado dice «muestra» y pide «varianza muestral» o los Datos dan σ² con ÷N.
- Mesa 3D: `nucleo/estadistica3d.test.js` en verde; el diff contra `origin/main` son solo siete cambios de color
  (`c-d` → `c-f` en la media y el apoyo, `c-f` → `c-i` en distancias y σ). Casos guardados, ids y controles intactos.
- Bloque de `nucleo/avance.js`: propio, cuatro líneas, las seis ideas con `prediccionED`.
- Validador simulando `calidad: 2`: 0 faltas; papel: 0 faltas.
- Imagen: hojas de contacto de cuartiles y dispersión (momentos). Nada encimado ni falso en lo visto.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué | Cómo quedó |
|---|---|---|---|
| M1 | cuartiles, ejemplo 12 «El dato escondido» | La alternativa B (8) era justo la respuesta con la mediana de la mitad inferior (y con el lugar n/4), sin aviso | B ahora es 9 (suma al 6 los tres cuartos que faltan) |
| M2 | dispersión, ejemplo 13 «Varianza desde una tabla» | La alternativa A (2,67) coincidía con la varianza muestral, 24 ÷ 9 | A ahora es 0,8 (cada cuadrado una sola vez, entre 10) |
| M3 | cuartiles, «Ahora tú» tipo 1 y práctica `entre-datos` | Con 6, 8, 9 o 10 datos, el vecino o el punto medio que se ofrecen como error son la respuesta de otro convenio usual (mediana de cada mitad, lugar 1 + k(n − 1)/4, lugar kn/4) y la explicación no lo decía | Cuando coincide, la explicación añade: «Con otra manera de elegir el lugar sí saldría ese valor; aquí se usa la de los Datos.» |
| M4 | dispersión, «En el mundo» | El «porque» decía CV 4,4 % en chicos; con los números que el alumno lee (7,6 ÷ 175,2) sale 4,3 %. El título daba la respuesta | 4,3 %, «con esos números»; título «A los 17 años: estatura media y desviación» |

## Menores
- Corregidas: título «Un sol más para todos» con subida de S/ 2; «usa los 9 familias» (concordancia); «pero Unos 660»
  (mayúscula); pregunta enredada de áreas (gráficos 14); «uno por cada 1 y el otro por cada 100» (tabla 3); la regla de
  frecuencias no decía de qué valor es F; H y G en la regla de ponderada sin ejemplo; Datos sin «más de»; voz de Luma de
  gráficos.
- Sin corregir: «Dibujos que cuentan» (gráficos 4) da el medio dibujo ya convertido en los Datos; en la práctica, «Una
  familia anotó los litros de agua que gastó cada día» no dice que esos días son todo el grupo (los Datos y la pregunta
  sí distinguen); papel p7 ofrece 34, que es el Q₃ de otro convenio (los Datos dicen el convenio; el papel no trae
  explicación por alternativa).

## Del lector en frío, sin corregir (no se agregan dibujos)
- Dispersión: Juega tiene 4 puntos (σ ≈ 4,47 al abrir) y Predice, Mira y la regla, 5 (σ = 4).
- Gráficos: no hay histograma dibujado en los momentos (sí en ejemplos y «Ahora tú»).
- Centrales, Predice: las diez figuras iguales. Gráficos 8: la tajada «?» se ve de un cuarto.

## Qué no comprobé
- Las fuentes de «En el mundo» no las pude abrir (ENAHO 2024, Census H-6, INEI enero 2025, OMS 5–19, Playfair 1801).
  Las cuentas internas cuadran (24 242 + 12 352 = 36 594; cuartiles de la OMS simétricos respecto de 162,9). El dato del
  censo de EE. UU. «en 2025» es posterior a lo que conozco. Conviene que alguien abra las cinco.
- Tema oscuro, ejemplos de solo texto en imagen, hojas de contacto de las otras cuatro ideas y de tarjetas (las vio el
  lector en frío), animaciones de Mira y la mesa «cuatro-barras» en pantalla.
- `teoria.test.js` entero y `npm test` (los corre la sesión).

## Reglas que propondría
| Regla | ¿Automática? |
|---|---|
| En ejercicios con convenio (cuartil, varianza), ninguna alternativa igual a la respuesta de otro convenio sin aviso | Sí (prueba de la unidad; generalizable por lista de convenios) |
| Un número de «porque» o de la fuente se recalcula con los valores que el alumno lee, no con los sin redondear | Sí |

## Decisiones para Gerson (tomadas por la sesión, revisa después)
1. Cuartiles: se mantienen los distractores «vecino» y «punto medio» con aviso, en vez de quitarlos. La alternativa es
   usar solo filas de 7 y 11 datos, donde todos los convenios usuales coinciden.
2. Glosario del curso: «total», «producto» y «casos» se subrayan con definiciones de otras unidades (aviso del
   constructor). No lo toqué: es del curso, no de la unidad.
3. Mesa «cuatro-barras» sin nombres de categoría en el eje: queda como estaba en la Mesa 7.
4. Dispersión: igualar Juega (4 puntos) con el resto (5 puntos) pide rehacer la misión.

## Correcciones (23 dic)
`contenido/teoria/aritmetica/estadistica.js`, `plantillas/estadistica/generador.js` y dos pruebas nuevas al final de
`contenido/teoria/aritmetica/estadistica.test.js` («auditoría: ningún distractor…» y «auditoría y lector en frío: textos
corregidos»), que fallan con la versión anterior; la prueba de «En el mundo» ahora rehace el CV con los números visibles.
Verde: `estadistica.test.js` (10), `generador.test.js`, `estadistica3d.test.js`; validador 0 y 0.
