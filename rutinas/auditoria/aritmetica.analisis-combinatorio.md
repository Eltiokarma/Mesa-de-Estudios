# Auditoría de contenido: «Análisis combinatorio» (aritmetica.analisis-combinatorio)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`5-auditor.md` y de la tanda B2), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del
constructor: `docs/tanda-b2/propuesta-aritmetica.md`. Lector en frío: `rutinas/frio/aritmetica.analisis-combinatorio.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las medias quedaron corregidas y con prueba; el validador
simulando `calidad: 2` da 0 problemas).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno, buscando que cada enunciado tenga una sola lectura (orden, repetición, objetos
  iguales o distintos, reflejo en ronda). Cada respuesta se contó aparte con un script propio en Python que lista los
  resultados uno por uno (`itertools`), sin el código de la unidad: 90 de 90 coinciden. Los distractores de los 30 de
  nivel 3, a mano. Cada letra de A a E sale una vez por idea.
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (2 400 preguntas, los 24 tipos). El script lee los
  números del texto que ve el alumno y cuenta por enumeración (o con fórmula propia cuando no cabe): 0 fallas; cuatro
  opciones distintas, una sola correcta, ningún distractor a menos del 2 %.
- Las 6 Predice con sus distractores, las 6 misiones, las reglas con su caso y las 6 preguntas de «En el mundo».
- Práctica `plantillas/analisis-combinatorio/`: 1 200 semillas del generador (los 18 tipos) recalculadas desde el texto,
  0 fallas; los 18 casos y los 10 problemas de papel, a mano. La letra correcta sale repartida (229 a 263 de 1 200).
- Validador simulando `calidad: 2` (60 semillas): 0. Reglas de papel simuladas para las tres plantillas: 0.
  `ecuaciones-ancho.js` a 390 px: 52 pantallas, 333 renglones, nada se corta.
- Mesas 3D e ids: el laboratorio conserva sus 5 mesas, con los mismos `id`, controles (ids y rangos) y retos que en
  `b18a2c3`; en `ari-conteo-3d.js` y `conteo3d.js` solo cambiaron colores (el marco verde pasó a violeta). La mesa
  «menu» cambió de pieza (`arit-tabla` a `arit-conteo`) con los mismos controles, y tiene prueba de que los casos
  guardados siguen valiendo. `nucleo/avance.js`: solo el bloque de esta unidad.
- Tema oscuro y pantalla ancha: los 8 momentos de principios, variaciones y circular en oscuro; juega, predice, regla y
  «En el mundo» del resto; una tarjeta de nivel 3 por idea; el laboratorio 3D en oscuro, en ancha y en las dos cosas; una
  muestra de momentos en ancha (claro y oscuro). Todo se lee, nada se encima ni se sale.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Práctica, tipo `clave` | Una de las tres historias era «Una pulsera de papel lleva una tira de sellos en orden» y se contaba en fila (nʳ). En la unidad, «pulsera» es el aro que se gira y se voltea: dos lecturas | «Una cinta de papel recta lleva una tira de sellos…» |
| M2 | Idea 2, regla | V(n, r) = n! ÷ (n − r)! aparecía en la regla sin haberse visto antes (Mira solo traía 10 · 9 · 8 y 4!) | Mira ganó el paso 6: 6 · 5 · 4 es 6! sin su final 3!; mismo caso que la regla y que la misión |
| M3 | Idea 1, regla | «…y cada etapa ofrece la misma cantidad de opciones» se lee como «todas las etapas tienen igual cantidad» | «…y lo elegido en una no cambia cuántas opciones tiene la siguiente» |
| M4 | Idea 6, ejemplo 2 | El dato decía «De las 24 filas, en 12 las dos van juntas»: el paso hecho | Los datos son las reglas; el resuelto calcula 4! = 24 y 3! · 2 = 12 |
| M5 | Práctica y papel | «¿Cuántos resultados distintos (carnés) puede haber?», y «(números)» para números de baile | «¿Cuántos carnés distintos puede haber?», con género; «números de baile» |
| M6 | Idea 6, «En el mundo» | La fuente citada («Codón») no dice las cuatro letras ni los 20 aminoácidos | Se abrieron «ARN» y «Aminoácido» del mismo glosario, que sí lo dicen; la ficha de fuente nombra las tres |

Del lector en frío (detalle en su informe, «Correcciones de la ronda 1»): la «n» en dos colores en la regla de la
ronda; el dibujo de Lee de la idea 6 con 3 personas para un texto de 4; tres voces de Mira que contaban lo que no se
veía; «donante menor de edad»; «factor Rh» tocable hacia otra definición; C, D y E sin nombre en la Predice de la idea
6; la tarjeta «Un asiento vacío». Todo corregido.

## Menores
- Corregidas: en «Llega una persona más» el dato era la identidad n! ÷ (n − 1)! = n (ahora, la definición de factorial);
  título «Cierres que no van»; leyenda y control del Juega de la ronda; la consigna del Juega de las fichas.
- Sin corregir: (a) los Datos escriben V(n, r) y la regla V con subíndice (los Datos son texto plano); (b) «Los que
  están en dos talleres» lleva el dato «si los casos no se mezclan…», y ahí sí se mezclan (el alumno tiene que notarlo);
  (c) cuatro enunciados generados empiezan con cifra («7 niños se toman de las manos…»); (d) el círculo de arrastre del
  último segundo pisa el borde de una bandeja (correrlo lo saca de la figura); (e) algunos problemas del módulo salen
  con 4 alternativas y no 5, cuando dos errores dan el mismo valor; (f) en la mesa 3D los controles se llaman solo «n»
  y «r» (se conservó tal cual).

## «En el mundo»: fuentes abiertas el 23 dic 2026
| Idea | Dato | URL | Abierta | Veredicto |
|---|---|---|---|---|
| principios | 4 grupos × 2 signos Rh = 8 tipos | https://www.nhs.uk/conditions/blood-groups/ | sí | Correcto: «in total there are 8 blood groups»; Rh como proteína de los glóbulos rojos |
| variaciones | celular peruano: 9 cifras, la primera es 9 | https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000A60001MSWS.docx | sí | Correcto: «nueve (9) dígitos del número móvil … (9YX XXX XXX)». 10⁸ y «menos que los habitantes» son cuenta propia |
| circular | la ONU sortea el primer asiento; Níger 2025, Marruecos 2026; orden alfabético en inglés | https://ask.un.org/faq/14612 | sí | Correcto: la tabla da 80.ª (2025) Níger y 81.ª (2026) Marruecos. Paraguay, Peru, Philippines van seguidos |
| repeticion | anagrama de Hooke, ceiiinosssttuu, «Ut tensio, sic vis» | https://raw.githubusercontent.com/textcreationpartnership/A44322/master/A44322.xml | sí | Correcto (edición de 1678, que remite al anagrama impreso al final de «Helioscopes»). 605 404 800 es cuenta propia, rehecha |
| combinaciones | Mundial 2026: de 16 grupos de tres a 12 de cuatro, mínimo tres partidos | https://inside.fifa.com/organisation/fifa-council/media-releases/fifa-council-approves-international-match-calendars | sí | Correcto (14 mar 2023). Los 72 y los 48 partidos son cuenta propia |
| restricciones | 64 codones: 61 y 3 de parada; cuatro letras; 20 aminoácidos | https://www.genome.gov/es/genetics-glossary/Codon, …/ARN, …/Aminoacido | sí | Correcto con las tres páginas (M6). 37 codones con alguna A: cuenta propia, rehecha |

No quedó ninguna fuente sin comprobar. El año 1676 del anagrama no está en la página citada (que es de 1678 y dice
«hace unos dos años»): se deduce de ella y coincide con la fecha conocida de «Helioscopes».

## Qué no comprobé
- En oscuro y en ancha no vi los 48 momentos en cada combinación, sino la muestra dicha arriba (la máquina estaba
  cargada: unos 25 s por captura).
- No corrí `teoria.test.js` ni la suite entera ni `npm run catalogo` (los corre la sesión).

## Correcciones (23 dic)
Archivos: `contenido/teoria/aritmetica/analisis-combinatorio.js` y su `.test.js` (seis pruebas nuevas, «auditoría…» y
«lector…», que fallan con la versión anterior); `plantillas/analisis-combinatorio/generador.js`, `generador.test.js`
(una prueba nueva) y `papel.json`. Las semillas del generador dan los mismos números que antes (solo cambió texto).
Cambia un título de ejemplo, no de idea: el catálogo no cambia por esta auditoría.

## Fallas de `app/` (solo anotadas)
- En «Lee» queda un hueco grande en blanco entre el nombre del momento y la figura cuando la figura es baja.
- «Arrastra los círculos de la figura» aparece también cuando hay un solo círculo.

## Decisiones para Gerson
1. El carmín como color de papel («lo que junta varios órdenes»: el divisor, las fichas repetidas, el bloque) y no de
   una letra. Por eso r! va en turquesa en la fórmula general y el 2 del caso va en carmín, y la A y la N de BANANA
   comparten color. Lo notó el lector; se dejó la decisión del constructor.
2. En mesa redonda el reflejo cuenta como otra forma y en pulsera no (convenio usual, dicho en cada enunciado).
3. El paso nuevo de Mira en la idea 2 (seis pasos; el tope es siete): decidido por la sesión, Gerson revisa después.
4. `probabilidad-conteo` y `probabilidad-dados` siguen marcadas «por rehacer» para esta unidad.

## Reglas que propondría para el validador
| Regla | ¿Automática? |
|---|---|
| Una palabra con convenio en la unidad (pulsera, aro, ronda) no aparece en un tipo de práctica que cuenta de otra forma | Sí (lista de palabras por unidad) |
| Toda fórmula con fracción en la ecuación de la regla aparece antes en un paso de Mira | Parcial |
| Un dato de ejemplo no trae dos números que restados o divididos dan la respuesta | Sí |
| La fuente de «En el mundo» respalda cada número del párrafo (lista de números citados contra números de la cita) | Parcial |
| En la pregunta generada, «cuántos/cuántas» concuerda con el sustantivo que sigue | Sí (diccionario de género) |
