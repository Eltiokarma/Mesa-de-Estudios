# Propuesta: aritmetica.estadistica (tanda B1, 22 dic 2026)

Unidad rehecha entera en `contenido/teoria/aritmetica/estadistica.js`. Sin `calidad: 2`: la marca espera la auditoría.
Investigación previa: `docs/investigacion/etapa19/aritmetica.estadistica.md` y
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`.

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `tabla-frecuencias` | Una tabla cuenta cuántas veces sale cada valor (f), qué parte del total es (h) y cuántos hay hasta ahí (F). |
| `graficos` | Barras para comparar, sectores para partes de un total, histograma para datos medidos; el eje cortado exagera. |
| `centrales` | La media reparte el total por igual; la mediana es el dato del centro; un dato lejano arrastra solo a la media. |
| `ponderada` | Cuando los datos no cuentan igual, cada uno pesa; ida y vuelta (armónica) y producto (geométrica) son casos con otro total. |
| `cuartiles` | Un cuartil o un percentil es un lugar en la fila ordenada, no una nota. |
| `dispersion` | La desviación estándar mide qué tan lejos de la media están los datos; el CV la compara con la media. |

## Letras y colores

| Variable | Letra | Color |
|---|---|---|
| dato | x | naranja |
| frecuencias y pesos | f, h, F, w | turquesa |
| dispersión | σ, σ², s², CV | turquesa |
| media (también H y G) y ángulo de una tajada | x̄, H, G | violeta |
| mediana, cuartiles, percentil | Me, Q₁, Q₃ | carmín |
| cuántos datos hay | n; N si son toda la población | tinta |

El verde no se usa: en la app significa «correcto». La mesa 3D se recoloreó para coincidir: la media pasó a violeta y las
distancias y σ a turquesa. Solo cambiaron colores.

## Convenios (dichos al alumno en la regla, en «Vale si» y en los datos)

- **Cuartiles:** el cuartil k está en el lugar k × (n + 1) ÷ 4 de los datos ordenados. Si el lugar no es entero, se avanza
  entre los dos vecinos la parte decimal (interpolación lineal). El percentil k usa k × (n + 1) ÷ 100. «Vale si» avisa que
  hay otras maneras y que con pocos datos pueden dar otro valor.
- **Varianza:** poblacional, entre N, salvo que el problema diga «muestra»; ahí es s², entre n − 1. El enunciado siempre
  dice cuál y los datos traen la fórmula.
- **Intervalos:** incluyen el límite izquierdo y no el derecho.
- **Datos agrupados:** cada intervalo se representa por su centro (marca de clase); el resultado se llama estimación.
- **Moda:** puede haber dos, o ninguna si nada se repite.

## Misión y predicción

| Idea | Misión (única solución; no se cumple al abrir) | Predicción → respuesta |
|---|---|---|
| tabla | que los de 2 hermanos sean 0,4 del total → f = 10 | a lo más 1 mascota → 10 alumnos |
| gráficos | 24 alumnos y la combi en medio círculo → 12 y 4 | barra «el doble» con eje cortado → 5 ventas más |
| centrales | ordenar y llevar la media a 8 → último dato 20 | sueldo medio 2200: cuántos ganan más → solo 1 |
| ponderada | 6 créditos y promedio 16 → 2 y 4 | ida a 60 y vuelta a 40 → 48 km/h |
| cuartiles | Q₁ justo en el 3.er alumno → n = 11 | percentil 80 entre 500 → unos 400 debajo |
| dispersión | σ = 4 exacto → distancias 4 y 4 | todas las esperas +5 min → σ sigue en 4 |

## Práctica: cuatro tipos por idea («Así se resuelve» y «Ahora tú»)

| Idea | Tipos |
|---|---|
| tabla | contar a lo más / al menos · de f a porcentaje · tipo de variable o cuál es la muestra · de F a f |
| gráficos | de cantidad a ángulo · de ángulo a cantidad · porcentaje en un histograma · una tajada a partir de otra |
| centrales | media con repetidos · mediana sin ordenar · el dato que falta · mediana y media con dos incógnitas |
| ponderada | juntar dos grupos · ida y vuelta · media de datos agrupados · lado del cuadrado de igual área |
| cuartiles | cuartil exacto · cuartil entre dos datos · cuántos hay bajo o sobre un percentil · rango intercuartil |
| dispersión | varianza · varianza muestral · CV · multiplicar y sumar a todos |

Ejemplos: 15 por idea (5 por nivel). Los de nivel 3 llevan cinco alternativas, cada letra una vez por idea.

Práctica aparte: módulo nuevo `plantillas/estadistica` (18 tipos, tres por idea; 10 problemas de lápiz y papel). Las
plantillas `fracciones` y `estadistica-datos` siguen en la unidad, marcadas «por rehacer» para ella.

## Códigos de error

`AR14` (promediar rapideces) y `AR15` vienen de la investigación. Los `AT-*` son **hipótesis**: errores posibles
deducidos de la cuenta, sin estudio propio que mida cuántos postulantes los cometen.

## «En el mundo»: fuentes primarias abiertas

| Idea | Dato | Fuente |
|---|---|---|
| tabla | muestra de 36 594 viviendas (24 242 urbanas y 12 352 rurales) | INEI, ficha técnica de la ENAHO 2024 |
| gráficos | ciudades dibujadas como círculos | W. Playfair, *The Statistical Breviary*, 1801 |
| centrales | hogares de EE. UU., 2025: mediana 87 460 y media 126 700 dólares | Census Bureau, tabla H-6 |
| ponderada | ponderaciones del índice de precios nacional | INEI, informe de enero de 2025 |
| cuartiles | chicas de 17 años: 158,3, 162,9 y 167,4 cm | OMS, referencia de 5 a 19 años (2007) |
| dispersión | 17 años: media y desviación de chicas y chicos | OMS, misma referencia; el CV se calculó aquí |

## Laboratorio

Se conservan las cuatro mesas, sus ids, controles, casos guardados y `laboratorioIdeas`. Cambios: colores de la media y de
las distancias, y separadores en las lecturas.

## Glosario

Tres entradas son locales (`promedio`, `tramo`, `puntaje`): el curso ya las define para otra cosa («promedio» de dos
números, «tramo» de enteros, «puntaje» con descuento) y el alumno habría tocado una definición equivocada.

## Decisiones tomadas (Gerson revisa después)

1. Cuartiles por k(n + 1)/4 con interpolación. Es un convenio entre varios; si alguna academia usa otro, cambia la respuesta
   con pocos datos.
2. Varianza poblacional por defecto y muestral solo si el problema dice «muestra».
3. Seis ideas: las medias armónica y geométrica van dentro de `ponderada`, sin idea propia.
4. Módulo de práctica nuevo, primero en la unidad; los dos anteriores quedan marcados por rehacer, no borrados.
5. Se cambió el color de la media en la mesa 3D para que sea el mismo en toda la unidad.
6. El dato de ingresos usa EE. UU. porque publica media y mediana juntas en una misma tabla.
