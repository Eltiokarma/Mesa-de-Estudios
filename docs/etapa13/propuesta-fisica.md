# Propuesta de ideas: Temperatura y calor

Unidad: `fisica.temperatura-y-calor`. Curso: Física. Etapa 13. Fecha: 3 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md` y `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.1.0, sin `calidad: 2`) tiene seis ideas: `escalas`, `equilibrio-mezcla`,
`calor-especifico`, `cambio-de-fase`, `dilatacion` y `transferencia`. Todas sus figuras son ejes (pieza `ejes`): ninguna
primera pantalla tiene un objeto. Le falta casi todo el contrato: sin «Lee», misión, leyenda, ejemplos, «Así se
resuelve», «En el mundo», `datos`, `letras` ni glosario con `simple`. La auditoría conceptual
(`docs/investigacion/encargo-3/A-fisica.md`) ya había dejado tres arreglos (F36: 273,15 y «kelvin» sin grado; F11:
sustancia pura y presión fija en la meseta; F12: dilatación de un sólido libre e isótropo, β ≈ 2α y γ ≈ 3α): se conservan.
El informe de errores dejó un hueco: Q1 (77 % en Panamá) no tenía ninguna opción en la teoría.

**Qué pregunta San Marcos** (`docs/datos/admision-unmsm.csv`, 22 preguntas de 2019-II a 2027-I): calorimetría 13 (sin
cambio de fase 5, con cambio de fase 4, calor sensible 3, vaporización 1), dilatación 4 (dos de rieles y su junta, dos de
líquido y recipiente), escalas 3 (lectura en K, coincidencia K–°F, cambio de una fiebre en °F: «restar 32 en una
variación»), energía mecánica que se vuelve calor 1. **Conducción, convección y radiación: ninguna.** Las trampas
registradas: promediar sin pesar por m · c, olvidar el calor latente o un tramo, no pasar gramos a kilogramos o kJ a J,
dar la temperatura final en vez del cambio (o al revés), usar α donde va 3α, olvidar el recipiente. La UNI (semana 11) pide
los siete temas del catálogo; su ordinario 2017-1 trae una secuencia vapor–líquido–hielo por tramos.

**Investigación de ChatGPT** (`docs/investigacion/etapa13/fisica.temperatura-y-calor.md`, por verificar). Se toma: el
orden «medir → dilatar → calor → fase → balance → transporte», la pregunta del agujero de la placa, el recipiente que
absorbe calor en el balance (va a «Mira» y a ejemplos), la sensación del metal explicada en la idea 6, y la tabla de
riesgos de representación. Se descarta: θ para la lectura Celsius y T solo para kelvin (choca con Gases y con la
notación de academia, donde T es cualquier lectura con su unidad), ℓ para el calor latente (Química ya usa L), la
emisividad y Stefan–Boltzmann (ni San Marcos ni la UNI los piden; la radiación queda cualitativa), h_c de convección y
la estación de Juliaca a 3820 m como dato. Sus códigos TAC, CAL, TAM, MES, HIE, CIE, SUB y ABR son de segunda mano; se
usan los Q1–Q12 documentados (`docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md`) donde existen, y los
demás (ESC, DIL, CE, FA, MZ, TR) son hipótesis de diseño.

**Alcance.** Seis ideas, los seis ids de siempre. Cambia el orden: la dilatación sube al segundo lugar (solo usa ΔT) y la
mezcla baja al quinto (así puede llevar hielo, que llega en la idea 4). El equilibrio térmico y la ley cero entran en la
idea 1, junto al termómetro.

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `escalas` | Temperatura y escalas | Una lectura se pasa con la fórmula entera (T_F = 1,8 · T_C + 32; T_K = T_C + 273); un cambio, solo con el tamaño del grado. |
| 2 | `dilatacion` | Dilatación térmica | Cada largo crece en proporción a su largo inicial y al cambio de temperatura, Δℓ = α · ℓ₀ · ΔT; los huecos también crecen. |
| 3 | `calor-especifico` | Calor y calor específico | El calor que cambia la temperatura crece con la masa, el calor específico y el cambio: Q = m · c · ΔT. |
| 4 | `cambio-de-fase` | Cambios de fase y calor latente | Mientras una sustancia pura cambia de fase, el calor cambia el estado y no la temperatura: Q = m · L, por tramos. |
| 5 | `equilibrio-mezcla` | Calorimetría: el balance | En un termo, el calor que ceden unos lo ganan otros; la temperatura final es un promedio pesado por m · c. |
| 6 | `transferencia` | Conducción, convección y radiación | El calor viaja por tres caminos; por conducción pasan P = k · A · ΔT / e joules cada segundo. |

`requiere` pasa de `fisica.magnitudes-y-vectores` a `fisica.fluidos` (que pide Trabajo y energía): la idea 3 usa el
joule y la potencia (Q = P · t) de Trabajo y energía, y la idea 4 la presión del aire de Fluidos (Juliaca a 0,62 atm).
Ninguna idea usa algo de una idea posterior: la 2 solo usa ΔT de la 1; la 4 usa Q = m · c · ΔT de la 3 en sus tramos; la
5 usa las fórmulas de la 3 y la 4; la 6 usa ΔT y la potencia.

## 2. Primera pantalla y objeto

Pieza nueva `fis-calor` (dibujos de prueba, `data-prueba`), con su prueba de encuadre y rótulos.

| Idea | Objeto |
| --- | --- |
| 1 | Una jarra de agua con un termómetro de cocina de doble escala (°C a la izquierda, °F a la derecha) y su lectura en kelvin. |
| 2 | Un riel del tren sujeto en un extremo y su junta con el riel vecino, con una lupa sobre la junta. |
| 3 | Una olla con agua sobre una hornilla, con su termómetro. |
| 4 | Una olla con hielo que se derrite, su termómetro y, al lado, la curva temperatura–calor. |
| 5 | Un termo abierto donde se echa agua fría sobre agua caliente. |
| 6 | La pared de adobe de una casa del altiplano, cálida adentro y fría afuera. |

## 3. Misiones

| Idea | Misión | Testigo |
| --- | --- | --- |
| 1 | Calienta el agua hasta que el termómetro marque 122 °F. | 50 °C (323 K). |
| 2 | Con el riel de acero, deja la junta en 3 mm. | ΔT = 25 °C: 10 m · 12 · 10⁻⁶ · 25 = 3 mm de 6 mm. |
| 3 | Lleva el agua a 45 °C. | 200 g: 5 kcal; 100 g: 2,5 kcal; 400 g: 10 kcal. |
| 4 | Funde justo la mitad del hielo. | 100 g a −20 °C: 1 kcal para llegar a 0 °C y 4 kcal para 50 g: 5 kcal. |
| 5 | Echa agua fría hasta que la mezcla quede en 40 °C. | 200 g a 80 °C con 400 g a 20 °C. |
| 6 | Haz que por la pared pasen 200 W. | k = 0,6; A = 10 m²: 15 °C y 45 cm, o 10 °C y 30 cm. |

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Una jarra pasa de 20 °C a 30 °C: ¿cuántos °F subió? | 18 °F | 50 °F, suma 32 a un cambio (ESC-32, trampa de San Marcos 2026-II); 10 °F (ESC-IGUAL); unos 5,6 °F (ESC-INV), hipótesis |
| 2 | Una placa de acero con un agujero se calienta pareja: ¿qué pasa con el agujero? | crece como si fuera de acero | se achica (Q11, documentado); no cambia (DIL-HUECO); crece el triple (DIL-TRIPLE), hipótesis |
| 3 | 2000 cal suben 10 °C a 200 g de agua; los mismos 2000 cal a 200 g de arena a 20 °C: ¿hasta qué temperatura llega? | 70 °C | 30 °C, misma subida (Q6, documentado); 22 °C, multiplica por 0,2 (CE-INV); 50 °C, da el cambio y no la temperatura (CE-FINAL, trampa de San Marcos 2026-II) |
| 4 | En Juliaca una olla ya hierve a 87 °C; se sube el fuego al doble: ¿y su temperatura? | sigue en 87 °C y se evapora más rápido | sube hasta 100 °C (Q9, documentado); sube mientras haya fuego (Q7, documentado); baja un poco (FA-BAJA, hipótesis) |
| 5 | 200 g de agua a 20 °C y 200 g de fierro a 80 °C en un termo: ¿dónde queda la final? | más cerca de 20 °C | 50 °C, el promedio (MZ-PROMEDIO, trampa de San Marcos 2024-II); más cerca de 80 °C (MZ-PESOS); 80 °C (MZ-CALIENTE), hipótesis |
| 6 | Una baranda de fierro y una banca de madera pasan la noche afuera a 8 °C; el fierro se siente más frío: ¿por qué? | saca el calor de la mano más rápido | está más frío (Q1, documentado, 77 %); le pasa su frío a la mano (Q5, documentado); la madera produce calor (Q6) |

Así Q1 por fin tiene una opción en la teoría (el hueco del informe de errores).

## 5. Letras y colores

| Letra | Significado | Color |
| --- | --- | --- |
| T | temperatura (lectura con su unidad); T_C, T_F, T_K en cada escala; T_e la de equilibrio | carmín `c-h`, como en Gases |
| ΔT | cambio de temperatura | carmín |
| ℓ, ℓ₀, Δℓ | largo, largo inicial y cuánto crece (no L: L es el calor latente) | turquesa `c-i` |
| A, V | área y volumen de una pieza que se dilata | turquesa (nunca con ℓ pintado en el mismo caso) |
| α, β, γ | coeficientes de dilatación lineal, de área y de volumen (aviso: en Fluidos γ era el peso específico) | tinta |
| Q | calor | violeta `c-f`, como en Química (Materia y energía) |
| c, C | calor específico y capacidad calorífica | c turquesa; C en tinta (va junto a c en C = m · c) |
| L | calor latente (L_f fusión, L_v vaporización) | naranja `c-o`, siempre con su letra |
| m | masa | tinta, como en Dinámica y Fluidos |
| P, t | potencia y tiempo (como en Trabajo y energía) | tinta |
| k, e, A | conductividad, espesor y área de una pared | k turquesa; e y A en tinta |

Pares medidos con el molde §5b: T–Q 0,167; Q–c 0,101; T–c 0,077; T–L 0,062 (el par más flojo, solo en la idea 4 y la 5,
con la letra siempre escrita). El verde no se usa: va junto a T en casi toda fórmula.

## 6. Ejemplos y práctica

Quince ejemplos por idea (5, 5 y 5); los de nivel 3 siguen las preguntas de San Marcos (rehechas, nunca copiadas), con
la letra correcta repartida. Unidades: calorías como en la academia (agua 1 cal/(g · °C), hielo 0,5, fusión 80 cal/g,
vaporización 540 cal/g), con «1 cal ≈ 4,18 J» como en Química y casos en joules (San Marcos 2025-I y 2026-I).
«Así se resuelve» y «Ahora tú» con tres tipos por idea, desfasados. Práctica nueva `fis-calor` con `TIPOS_POR_IDEA`
(tres por idea), casos verificados aparte y papel con Datos. La escena vieja `calorimetria` y el generador viejo
`calor-escalas` pasan a «Más mesas del tema» con `rehacer`. Dos ítems a la reserva de la prueba del curso (los pares ya
tienen 10).

## 7. Datos del mundo («En el mundo», teoría 4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | La meta de 1,5 °C del Acuerdo de París se escribe 2,7 °F en Estados Unidos: un cambio, no una lectura. | NASA Science, «Why a half-degree temperature rise is a big deal» (IPCC SR1.5, 2018). |
| 2 | La punta de la torre Eiffel se mueve unos centímetros en un día de sol: el lado soleado se alarga más y la torre se inclina hacia el otro lado. | Sitio oficial de la torre Eiffel, «Why does the Eiffel Tower change size?». |
| 3 | El océano guardó cerca del 90 % del calor extra del calentamiento global: el agua guarda mucho calor subiendo poco. | NASA Earth Indicators, «Ocean Warming». |
| 4 | Los agricultores riegan las plantas en las noches de helada: el agua que se congela suelta su calor latente. | UF/IFAS Extension; UC Davis Biometeorology (Snyder, FAO Environment and Natural Resources Series 10). |
| 5 | Las kilocalorías de los alimentos se midieron quemando muestras dentro de un calorímetro con agua. | McGill Office for Science and Society, «How is the caloric value of food determined?»; sistema de Atwater. |
| 6 | El termo de Dewar (1892): vacío entre dos paredes contra la conducción y la convección, paredes plateadas contra la radiación. | Encyclopaedia Britannica, «Vacuum flask»; Royal Institution. |

Ninguno trae la respuesta de una Predice ni repite un hecho de `hechos-usados.txt` (el vapor que quema y el agua de
Juliaca a 87 °C ya son de Química y no se usan como hecho; Juliaca solo aparece como dato de la Predice 4).

## 8. Orden con otras unidades

Química (Materia y energía, idea 4) ya hace calor sensible y latente en calorías, con la olla de Juliaca: aquí se usa la
misma notación (Q, L, cal) pero con c sin subíndice (cₑ en Química choca con la c de la luz; en física no hay luz) y con
las preguntas de examen de física (tramos, mezclas con hielo, rieles). Gases ya usa T carmín y Juliaca a 0,62 atm; Fluidos
y Líquidos y sólidos dicen que ahí el agua hierve a unos 87 °C: aquí lo mismo. Termodinámica, la siguiente, toma Q, T y
el kelvin.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas con los seis ids de siempre, en otro orden** (dilatación segunda, mezcla quinta). Descartado: dejar el
   orden viejo, que ponía la mezcla antes del calor específico y la dilatación después de los cambios de fase.
2. **ℓ (ele cursiva) para el largo y L para el calor latente.** Química ya usa L para el calor latente, y la unidad
   necesita las dos letras (y L_f chocaría: largo final o latente de fusión). «Lee» de la idea 2 lo avisa. Descartado: ℓ
   para el calor latente (la propuesta de ChatGPT) y L para las dos cosas.
3. **T para toda temperatura, con su unidad o su subíndice de escala (T_C, T_F, T_K), y T_e para la de equilibrio.**
   Es la notación de academia y de Gases. Descartado: θ para Celsius.
4. **Calorías como unidad principal y joules en una parte de los casos**, con 1 cal ≈ 4,18 J (el valor de Química).
5. **La radiación queda cualitativa** (sin Stefan–Boltzmann) y la convección sin fórmula: San Marcos no los preguntó en
   22 preguntas. La conducción por una pared sí lleva su fórmula (UNI). Descartado: los modelos de convección y radiación
   con fórmula.
6. **Avance**: los seis ids conservan su nombre y los seis cambian de Predice; no se suman ni se quitan ideas. Bloque en
   `REHECHAS_E6` con la marca `prediccionTC`, sin marca de estudio (como Dinámica).
