# Propuesta de ideas: Fluidos

Unidad: `fisica.fluidos`. Curso: Física. Etapa 12. Fecha: 3 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.1.0, sin `calidad: 2`) tiene seis ideas: `presion-profundidad`, `vasos-comunicantes`,
`prensa-hidraulica`, `empuje`, `tension-superficial` y `bernoulli`. Le falta casi todo el contrato: sin «Lee», sin
misión ni leyenda, sin ejemplos, sin «Así se resuelve», sin «En el mundo», sin `datos` en ningún ejercicio, sin
`letras` ni glosario con `simple`. Las figuras son diagramas de vasos (pieza `fis-vasos`), no objetos que se reconozcan.
La auditoría conceptual (`docs/investigacion/encargo-3/A-fisica.md`) pidió dos correcciones: F09 (en el tubo en U con
aceite, el agua sube 4 cm y el borde del aceite baja 4 cm; los 8 cm son la diferencia) y F10 («más rápido, menos
presión» solo a la misma altura y sin bomba). Las dos entran en esta versión.

Qué pregunta San Marcos (`docs/datos/admision-unmsm.csv`, 2019-I a 2027-I, 20 preguntas de fluidos): Arquímedes 7
(fracción sumergida, carga sobre un cuerpo que flota, densidad desde dos pesadas, esfera que sube), continuidad y
Bernoulli 6 (diámetro usado como radio, presión en el estrechamiento, Torricelli), presión hidrostática 4 (absoluta y
manométrica, dos líquidos, gráfica P–h), manómetro 1, barómetro 1, peso específico 1. **Tensión superficial: ninguna.**
La UNI (semana 10) pide presión, hidrostática, manómetro, barómetro, Pascal y Arquímedes; Bernoulli no.

**Alcance.** Seis ideas. La densidad y la presión (P = F/A) pasan a ser la idea 1, porque es lo que más se confunde
(presión con fuerza: F7 y F-PRE de la investigación breve) y lo que San Marcos pide como peso específico. La tensión
superficial sale de la unidad como idea (decisión 1): no aparece en ningún examen de la muestra, la cubre Química en
«Líquidos, sólidos y cambios de estado» (tema «Tensión superficial, viscosidad y capilaridad») y una séptima idea
pesaría más que lo que aporta.

Investigación de ChatGPT (`docs/investigacion/etapa12/breve/fisica.fluidos.md`, por verificar): se toma el orden
«fuerza repartida → profundidad → desplazado → caudal», la idea de que la forma del recipiente no importa y la distinción
absoluta/manométrica. Se descarta: el dato del balón de vóley (no lo explica ninguna regla de esta unidad sin gases), la
regla de dinamómetro con signo y el factor ρAv de flujo de masa (fuera del examen). Sus códigos F-PRE, F-EMP, F-FLU y
F-CON son hipótesis; se usan los F1–F15 documentados (`docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md`)
donde existen.

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `presion` (nueva) | Presión y densidad | La presión es la fuerza repartida en cada m²: P = F/A; con la mitad del área, el doble de presión. La densidad es masa entre volumen. |
| 2 | `presion-profundidad` | Presión hidrostática | Bajo un líquido quieto P = P₀ + ρ·g·h: crece con la profundidad y no depende de la forma del recipiente. |
| 3 | `vasos-comunicantes` | Vasos comunicantes y manómetro | En un mismo líquido quieto, puntos al mismo nivel tienen igual presión: con eso miden el manómetro y el barómetro. |
| 4 | `prensa-hidraulica` | Principio de Pascal | Un líquido encerrado lleva el cambio de presión a todas partes: la prensa multiplica la fuerza y divide el recorrido. |
| 5 | `empuje` | Principio de Arquímedes | El empuje es el peso del líquido desalojado: depende del volumen sumergido, no de la masa del cuerpo. |
| 6 | `bernoulli` | Caudal y Bernoulli | En un tubo lleno el caudal no cambia (A·v constante); a la misma altura, donde el agua va más rápido la presión es menor. |

`requiere` pasa de `fisica.estatica` a `fisica.trabajo-y-energia` (que pide Dinámica y Estática): la idea 5 usa la
segunda ley (una esfera que sube) y la idea 6 usa la energía cinética. Ninguna idea usa algo de una idea posterior: la
idea 2 usa P = F/A y ρ de la 1; la 3 usa P = P₀ + ρgh de la 2; la 5 usa ρ·g·h para explicar el empuje.

## 2. Primera pantalla y objeto

Pieza nueva `fis-fluidos` (dibujos de prueba, `data-prueba`), con su prueba de encuadre y rótulos.

| Idea | Objeto |
| --- | --- |
| 1 | Ladrillos de 2 kg (20 × 10 × 5 cm) sobre arena, que se hunde más cuanto más aprietan. |
| 2 | Un buzo con su medidor de presión que baja en el lago; arriba, el aire de Lima o del Titicaca. |
| 3 | La manguera de nivel del albañil (manguera transparente con agua, doblada en U), con aceite en una rama. |
| 4 | El elevador hidráulico de un taller: émbolo chico con la mano y émbolo grande con un auto encima. |
| 5 | Una piedra colgada de un dinamómetro de mano que se hunde en un balde de agua. |
| 6 | Una manguera de jardín con el dedo tapando parte de la salida; el chorro sale más rápido. |

## 3. Misiones

| Idea | Misión | Testigo |
| --- | --- | --- |
| 1 | Apila ladrillos hasta que la arena reciba 3000 Pa. | 3 ladrillos echados (60 N sobre 0,02 m²). |
| 2 | Baja al buzo hasta que el agua sola le apriete 50 kPa. | h = 5 m (en Lima o en el Titicaca). |
| 3 | Echa aceite hasta que el agua de la otra rama quede 12 cm sobre el borde del aceite. | 15 cm de aceite (ρ = 800 kg/m³). |
| 4 | Sostén el auto de 8000 N con el émbolo grande. | 800 N con A₂/A₁ = 10, 400 N con 20 o 200 N con 40. |
| 5 | Baja la piedra hasta que el dinamómetro marque 9,5 N. | 12 N en el aire, empuje de 5 N entera: mitad sumergida. |
| 6 | Haz que el chorro salga a 8 m/s. | 0,2 L/s por 0,25 cm² o 0,4 L/s por 0,5 cm². |

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Un ladrillo echado (200 cm²) aprieta la arena con 1000 Pa. Lo pones de canto (100 cm²). | 2000 Pa | 1000 Pa: pesa lo mismo (F7, presión = fuerza); 500 Pa: menos área, menos presión (FL-AREA-DIRECTA, hipótesis); 4000 Pa (FL-CUADRADO, hipótesis) |
| 2 | Tres recipientes de forma distinta (ancho, botella, embudo) con agua hasta el mismo nivel: ¿en cuál es mayor la presión en el fondo? | la misma | el ancho, tiene más agua (F2, documentado); el angosto, el agua está más apretada (F3, documentado); el embudo, el agua de arriba pesa más (F2) |
| 3 | Manguera de nivel con una rama mucho más ancha: ¿dónde queda más alto el agua? | al mismo nivel | más baja en la ancha (F1, documentado: 50–70 %); más alta en la ancha (FL-ANCHA-SUBE, hipótesis); depende de dónde se echó (FL-DONDE, hipótesis) |
| 4 | A₂ = 20·A₁. Para que el auto suba 1 cm, ¿cuánto baja el émbolo chico? | 20 cm | 1 cm (PA-IGUAL); 0,05 cm (PA-INV); 400 cm (PA-CUADRADO), hipótesis de la versión anterior |
| 5 | Un bloque de aluminio y uno de madera, del mismo tamaño, sostenidos enteros bajo el agua: ¿cuál recibe más empuje? | el mismo | el aluminio, pesa más (F10, documentado 40–45 %); la madera, porque flota (F13); el que esté más hondo (F12) |
| 6 | Tubo horizontal que pasa a un tramo de la mitad de área: la presión del agua en lo angosto | menor | mayor, va apretada (BE-APRIETA; trampa de San Marcos 2025-II y 2027-I); igual, pasa el mismo caudal (BE-IGUAL) |

## 5. Letras y colores

| Letra | Significado | Color |
| --- | --- | --- |
| P | presión (aviso: en Estática y Dinámica P era el peso; aquí el peso se escribe m · g) | naranja `c-o`, como en Gases y Termodinámica |
| P₀ | presión del aire sobre la superficie (atmosférica) | naranja |
| P_man | presión manométrica: lo que suma el líquido, ρ·g·h | naranja |
| V, V_s | volumen y volumen sumergido | turquesa `c-i`, como en Gases |
| h | profundidad o altura de una columna, en vertical | violeta `c-f` |
| x | recorrido de un émbolo (era d; cierre del 3 dic: chocaba con D, el diámetro) | violeta (nunca junto a h) |
| F | fuerza (de una mano, sobre un émbolo) y el peso m · g | carmín `c-h`, como el peso de la rama |
| E | empuje | violeta (nunca junto a h; el apoyo que sostiene, como la normal de Estática) |
| T | lo que marca el dinamómetro: la tensión del hilo | tinta (cierre del 3 dic: en naranja chocaba con P) |
| ρ, m, g, A, Q, v, γ, t | densidad, masa, gravedad, área, caudal, rapidez, peso específico, tiempo | tinta |

Colores medidos con los pares del molde §5b: P–V (0,114), P–h (0,189), P–F (0,062, siempre con su letra), V–E (0,101),
F–E (0,167). El verde no se usa. v va en tinta porque en la idea 6 está junto a P y h, y V ya es turquesa (una V y una v
del mismo color se confundirían).

## 6. Ejemplos y práctica

Quince ejemplos por idea (5, 5 y 5); los de nivel 3 siguen las preguntas de San Marcos (rehechas, nunca copiadas).
«Así se resuelve» y «Ahora tú» con tres tipos por idea, desfasados. Práctica nueva `fis-fluidos` con `TIPOS_POR_IDEA`
(tres por idea), casos verificados aparte y papel con Datos. La escena vieja `fluidos` y el generador viejo
`fluidos-hidrodinamica` pasan a «Más mesas del tema» con `rehacer`. Dos ítems a la reserva de la prueba del curso.

## 7. Datos del mundo («En el mundo», teoría 4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | La alpaca y la llama pisan con almohadillas blandas: dañan menos los pastos y compactan menos el suelo que las pezuñas. | FAO, «¡Somos camélidos!» (2024); Manual Merck de Veterinaria, «Llamas y alpacas». |
| 2 | La presa Hoover mide 201 m de grosor en la base y 14 m arriba: el agua aprieta más abajo. | U.S. Bureau of Reclamation, ficha del proyecto Hoover Dam (660 ft y 45 ft). |
| 3 | La presión arterial se mide en milímetros de mercurio porque el tensiómetro de Riva-Rocci (1896) era un manómetro de mercurio. | PMC 11520479, «From Concept to Cure: The Life and Legacy of Scipione Riva-Rocci» (2024). |
| 4 | Los frenos de un auto son una prensa: el pie empuja un pistón angosto y el líquido aprieta pistones anchos en cada rueda. | OpenStax, *University Physics* 1, §14.3 (frenos hidráulicos). |
| 5 | Un barco se hunde más en agua dulce que en el mar: el convenio de líneas de carga le permite hundir su marca en agua dulce. | Convenio Internacional sobre Líneas de Carga, 1966 (OMI), art. 12 y certificado de francobordo. |
| 6 | En el venturi de un carburador el aire corre más rápido en el angostamiento, su presión baja y jala la gasolina (cierre del 3 dic: reemplaza a la estenosis carotídea, un hecho de enfermedad). | Encyclopaedia Britannica, «Venturi tube» y «Venturi effect». |

Ninguno trae la respuesta de una Predice ni repite un hecho de `hechos-usados.txt` (el lactodensímetro de «Materia y
energía» no se usa; las balsas de totora quedan como objeto de un ejemplo, no como hecho).

## 8. Orden con otras unidades

Estática da el peso y el equilibrio; Dinámica, la segunda ley; Trabajo y energía, E_C = ½·m·v². Gases (química) ya usa
P naranja y V turquesa y Juliaca a 0,62 atm: aquí lo mismo («unos 63 kPa», 0,62 atm). Temperatura y calor y
Termodinámica, las siguientes de la rama, toman la presión y el volumen; esta unidad no habla de calor.

## 9. Decisiones tomadas (Gerson revisa después)

1. **La tensión superficial sale de la unidad como idea** (opción elegida): cero preguntas en 20 de San Marcos, la
   cubre Química (Líquidos y sólidos) y la idea `presion` es más necesaria. El tema «Tensión superficial» sale de la
   ficha de física en el catálogo. Descartado: una séptima idea con `septimaIdea`, o partir la unidad.
2. **Idea nueva `presion` en el primer lugar** (densidad y P = F/A): el error de confundir presión con fuerza (F7) es
   la base de los otros. Descartado: dejar P = F/A dentro de la hidrostática, como antes.
3. **P mayúscula para la presión**, como en Gases y como en los libros de academia, aunque Estática usa P para el peso:
   aquí el peso se escribe m · g, y «Lee» de la idea 1 lo avisa. Descartado: p minúscula (la versión anterior), que
   rompía la coherencia con Química.
4. **Presión del aire de academia: P₀ = 100 kPa en Lima (1 atm ≈ 10⁵ Pa) y unos 63 kPa en Juliaca y el Titicaca
   (0,62 atm)**. Descartado: 101,3 kPa, que ensucia las cuentas sin cambiar la idea.
5. **Avance**: cinco ideas conservan su id con otra Predice y `tension-superficial` se va; entra `presion`. Bloque en
   `REHECHAS_E6` (marcas `prediccionFL` y `estudiadaFL`).
6. **La pieza vieja `fis-vasos` queda sin usar** (solo la usaba esta unidad); no se borra, por si la escena vieja la
   quiere al rehacerse.
