# Propuesta: aritmetica.analisis-combinatorio (tanda B2, 23 dic 2026)

Unidad rehecha entera en `contenido/teoria/aritmetica/analisis-combinatorio.js` (v1.0.0). Sin `calidad: 2`: la marca espera
la auditoría.

## Las seis ideas

| id | Título | La idea, en una frase |
|---|---|---|
| `principios` | Contar sin hacer la lista | Si se elige una cosa de cada grupo, se multiplica; si se elige una sola entre todas, se suma. |
| `variaciones` | Puestos con orden | Cada lugar tiene sus opciones: bajan si no se repite, siguen iguales si se repite. |
| `circular` | Alrededor de una mesa redonda | Girar la ronda no da otra forma; se fija una persona y se ordena el resto. |
| `repeticion` | Letras que se repiten | Cambiar de sitio dos letras iguales no da otra palabra: se divide entre esos órdenes. |
| `combinaciones` | Elegir un grupo sin cargos | Cada grupo sale una vez por cada orden de sus miembros: se divide entre r!. |
| `restricciones` | Contar con una condición | Juntos: una sola pieza. Separados o «al menos uno»: todo menos lo que no sirve. |

La sexta idea es nueva; las otras cinco conservan su `id`.

## Letras y colores

| Qué | Color |
|---|---|
| cuántos hay para elegir (n), primera etapa | naranja |
| cuántos lugares o elegidos (r), segunda etapa | turquesa |
| resultados contados | violeta |
| lo que se repite (el divisor), se fija o va junto | carmín |
| cuentas intermedias | tinta |

El verde no se usa: en la app significa «correcto». En la mesa 3D cambió solo el marco verde, que pasó a violeta, y un color
del texto de los pares.

## Convenios (dichos al alumno en el enunciado, en los datos o en la regla)

- Las personas y los objetos son distintos, salvo que se diga que son iguales.
- En una mesa redonda, girar no da otra forma y el reflejo **sí** da otra. Si los asientos están numerados, girar también cuenta.
- Una pulsera o un aro se gira y se voltea: el reflejo no da otra forma y se divide entre 2.
- «Se pueden repetir» o «distintas» aparece siempre que hay cifras, letras o colores por elegir.
- Un número no empieza con 0; una clave sí puede.

## Misión y predicción

| Idea | Misión (no se cumple al abrir) | Predicción → respuesta (y sus errores) |
|---|---|---|
| principios | 12 menús con más entradas que segundos → 4 y 3 | 4 sopas o 6 segundos, un solo plato → 10 (24, 6, 2) |
| variaciones | 3 puestos y 120 formas → 6 personas | clave de 3 cifras que se pueden repetir → 1000 (720, 30, 120) |
| circular | A con los mismos vecinos, cambiados de lado | 5 amigos en ronda → 24 (120, 12, 5) |
| repeticion | quedar en 6 palabras → 2 A, 2 L, sin número | BANANA → 60 (720, 120, 360) |
| combinaciones | 15 equipos con más dentro que fuera → 4 de 6 | comité de 3 entre 9 → 84 (504, 729, 27) |
| restricciones | Beto en la punta derecha y Ceci en la izquierda → CDAB | 5 amigos, Ana y Beto juntos → 48 (24, 120, 12) |

## Práctica

| Idea | «Ahora tú» y «Así se resuelve» (cuatro tipos) | Módulo `plantillas/analisis-combinatorio` (tres tipos) |
|---|---|---|
| principios | dos etapas · una elección · tres etapas · dos casos | canasta · plato y bebida · dos líneas |
| variaciones | puestos · clave · ordenar todos · números con el 0 | puestos · clave · números |
| circular | ronda · asientos numerados · pulsera · alternados | ronda · aro · opuestos |
| repeticion | palabra · dos colores · calles · primera letra fija | palabra · colores · calles |
| combinaciones | grupo · pares · dos clases · cargo y grupo | grupo · pares · mixto |
| restricciones | juntos · separados · al menos uno · juntos en ronda | juntos · separados · al menos uno |

Ejemplos: 15 por idea (5 por nivel). Los de nivel 3 llevan cinco alternativas y cada letra sale una vez por idea. El módulo
trae 18 casos y 10 problemas de lápiz y papel. `probabilidad-conteo` y `probabilidad-dados` siguen en la unidad, marcadas
«por rehacer» para ella.

## Códigos de error

`AR17` (contar el orden cuando no importa) está documentado y `AR19` (repetición) lo está en parte, según
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`. Los `AT-*` son **hipótesis**: errores posibles deducidos de la
cuenta, sin estudio propio que mida cuántos postulantes los cometen.

## «En el mundo»: fuentes abiertas el 23 dic 2026

| Idea | Dato | URL | Frase textual | Abierta |
|---|---|---|---|---|
| principios | 4 grupos × 2 signos = 8 tipos de sangre | https://www.nhs.uk/conditions/blood-groups/ | «in total there are 8 blood groups» | sí |
| variaciones | celular peruano: 9 cifras y la primera es 9 | https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000A60001MSWS.docx | «nueve (9) dígitos del número móvil … (9YX XXX XXX)» | sí |
| circular | la ONU sortea quién ocupa el primer asiento | https://ask.un.org/faq/14612 | «draws lots to determine which delegation will occupy the first seat» | sí |
| repeticion | anagrama de Hooke, ceiiinosssttuu | https://raw.githubusercontent.com/textcreationpartnership/A44322/master/A44322.xml | «ceiiinosssttuu, id est, Vt tensio sic vis» | sí |
| combinaciones | Mundial 2026: 12 grupos de cuatro | https://inside.fifa.com/organisation/fifa-council/media-releases/fifa-council-approves-international-match-calendars | «from 16 groups of three to 12 groups of four» | sí |
| restricciones | 64 codones: 61 y 3 de parada | https://www.genome.gov/es/genetics-glossary/Codon | «61 especifican aminoácidos y 3 se usan como señales de detención» | sí |

Son cuentas propias, no citas: los 100 000 000 de números posibles, las 605 404 800 formas del anagrama y los 72 partidos.

## Comprobación

- Cada respuesta se contó aparte, listando los resultados uno por uno: 90 ejemplos (Python), las seis predicciones con sus
  errores, los 18 casos, los 10 problemas de papel, 400 semillas por idea del módulo y 400 por idea de «Ahora tú» y de «Así se
  resuelve», leyendo los números del enunciado (`analisis-combinatorio.test.js`).
- El avance de las cinco ideas viejas se conserva en `nucleo/avance.js`; se vuelve a pedir la predicción, porque cambió.

## Laboratorio

Se conservan las mesas, sus `id`, sus controles y los casos guardados. Cambiaron colores y los plurales con 1 en las lecturas.

## Glosario

14 términos propios. `glosarioSin` deja de marcar aquí 15 palabras que el curso define para otra cosa («pareja», «medios»,
«extremos», «total», «ley»…): el alumno habría tocado una definición equivocada.

## Decisiones tomadas (Gerson revisa después)

1. En la mesa redonda el reflejo cuenta como otra forma, y en la pulsera no. Es el convenio usual; la unidad lo dice cada vez.
2. Idea nueva `restricciones`, porque «juntos», «separados» y «al menos uno» no tenían lección propia.
3. No se pide memorizar V, P y C como tres fórmulas: se llega con lugares y con dividir. La notación aparece en la regla.
4. Módulo de práctica nuevo, primero en la unidad; los dos de probabilidad quedan por rehacer, no borrados.
5. El comité de la predicción pasó de 7 a 9 personas, porque el 35 ya salía en un reto del laboratorio.
6. El dato de la sangre viene del servicio de salud británico, y el de los celulares, del plan de numeración que el Perú
   presentó a la UIT.
