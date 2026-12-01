# Encargo 4 · Bloque A · Razonamiento matemático, parte 4: verdades y mentiras

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-razonamiento-matematico-4.md`.
- **Cobertura:** unidad `razonamiento-matematico.verdades-y-mentiras`, **6 ideas, 90 ejemplos fijos y 36 instancias generadas**: semillas 0,1,2 de `resuelve` y `ahoraTu` en cada idea.
- **Resultado:** **4 fichas CORREGIR: 0 graves, 3 medias y 1 leve**. Las claves revisadas concuerdan con el modelo pretendido. Las observaciones afectan condiciones del dominio y una explicación de conteo.
- **Acumulado del curso:** 4 de 19 unidades, 21 ideas, 255 ejemplos fijos y 126 variantes; **20 fichas: 0 graves, 16 medias y 4 leves**.

## Tabla de CORREGIR

| ID | Gravedad | Idea · lugar | Corrección |
|---|---|---|---|
| A-RM-017 | media | negar-bien · lee y regla | Restringir a enteros la lista «6, 7, 8…» o incluir los valores no enteros |
| A-RM-018 | media | verdad-y-mentira · ahoraTu, especialmente T1 | Declarar el conjunto completo de corredores al preguntar por el último |
| A-RM-019 | media | cuantos-mienten · E9, solución | Rehacer el descarte de la primera pareja: no corresponde «mentirían 1 o 3» |
| A-RM-020 | leve | negar-bien · E12 | Precisar que la edad se expresa en años cumplidos |

## Método y alcance

Se revisaron `lee`, `predice` con opciones y devoluciones, `mira`, `regla`, E1–E15 de las seis ideas y R0–R2/T0–T2 de los doce generadores. R significa `resuelve`; T, `ahoraTu`. Se consultaron los datos de las figuras, sin afirmar una prueba visual de interfaz. Se dejó fuera `mundo` y glosario. No se modificó la app.

Archivo auditado: [verdades-y-mentiras.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js).

Se reconstruyeron las negaciones, las tablas de verdad y los órdenes de llegada. Se enumeraron independientemente las asignaciones de tarjetas en los problemas completos, los candidatos a responsable en los casos pertinentes y las permutaciones de los podios, incluidos todos los R/T de estas familias. Los casos con personajes que no hablan se comprobaron incluyendo expresamente a esos personajes: no basta enumerar solo a los hablantes. Las tablas siguientes registran resultados contrastables, no solo las claves que declara el archivo.

## Fichas

### A-RM-017 · razonamiento-matematico.verdades-y-mentiras · idea negar-bien · lee y regla

- **Ubicación:** [L685](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js#L685), tarjeta «Palabras que cuentan»; [L744](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js#L744), nota de la ecuación.
- **Lo que dice el texto:** «Con números pasa lo mismo: “más de 5” es 6, 7, 8…».
- **Veredicto:** **CORREGIR (media)**. Esa enumeración es suficiente para cantidades enteras, pero el texto dice «con números» en general. La misma idea trabaja dinero, que admite céntimos, y más adelante usa longitudes. No se debe enseñar que todo número mayor que 5 es al menos 6.
- **Lo correcto:** «Si contamos objetos enteros, más de 5 significa 6, 7, 8… Si medimos una longitud o una cantidad de dinero, también puede ser 5,5. En ambos casos, lo contrario de más de 5 es 5 o menos».
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, [§1.2, “Inequality” y tabla 1.3](https://openstax.org/books/elementary-algebra-2e/pages/1-2-use-the-language-of-algebra): orden en la recta y símbolos >, <, ≥, ≤. La comparación del caso siguiente es propia.
- **Contraejemplo propio:** una cinta de 5,5 cm mide más de 5 cm y menos de 6 cm. S/ 5,50 también es más de cinco soles. Ninguna cantidad pertenece a la lista entera 6,7,8…
- **Conservar:** las negaciones >k → ≤k y <k → ≥k están bien. También es correcto que negar «todos» dé «al menos uno no», sin obligar a que fallen todos.

### A-RM-018 · razonamiento-matematico.verdades-y-mentiras · idea verdad-y-mentira · ahoraTu T1

- **Ubicación:** [L1869](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js#L1869), pregunta generada; datos y figura del mismo generador.
- **Lo que dice el texto:** «Terminó la carrera del aniversario. ¿Quién llegó en el último puesto?».
- **Veredicto:** **CORREGIR (media)**. Los datos nombran a Beto, Ana y Ciro y dan sus declaraciones. La figura muestra tres lugares de podio, pero un podio de tres no implica que solo hayan corrido tres. Se demuestra que Beto es tercero; para llamarlo último de la carrera falta cerrar el conjunto de participantes.
- **Lo correcto:** «Solo participaron Beto, Ana y Ciro, sin empates. Cada uno dijo una verdad y una mentira. ¿Quién llegó último?». Si se quiere conservar una carrera de más participantes: «Los tres ocuparon los primeros puestos. ¿Quién quedó tercero?». Aplicar la condición con los nombres y el número que genere cada variante.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§13.5, permutaciones de objetos distintos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/13-5-counting-principles). El conjunto que se ordena debe fijarse; el contraejemplo de carrera es una reconstrucción propia.
- **Comprobación propia:** las frases de T1 obligan al orden **Ciro1, Ana2, Beto3**. Si también corrió Dina y quedó cuarta, las seis declaraciones siguen teniendo exactamente una verdad y una mentira por hablante. Sin embargo, la última sería Dina. La figura del podio no descarta ese caso.
- **Conservar:** con exactamente los tres corredores y puestos distintos, Beto es la única respuesta. R0–R2 sí sitúan a los nombrados en los tres primeros puestos y preguntan por el ganador, por lo que no presentan esta ambigüedad.

### A-RM-019 · razonamiento-matematico.verdades-y-mentiras · idea cuantos-mienten · E9 «Dos parejas»

- **Ubicación:** [L2316](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js#L2316), segundo paso de solución.
- **Lo que dice el texto:** «Si Hugo y Gaby fueran veraces, mentirían 1 o 3: no 1, porque serían 2 mintiendo».
- **Veredicto:** **CORREGIR (media)**. «1 o 3» no describe los conteos de esa suposición. Las parejas tienen tarjetas iguales dentro de cada pareja; con la primera pareja veraz, la segunda entera solo podría aportar cero o dos mentirosos. La clave final, los cuatro, es correcta; el paso que pretende demostrarla debe rehacerse.
- **Lo correcto:** «Hugo y Gaby dicen que miente exactamente uno. Si fueran veraces, habría un mentiroso. Pero Fito y Eva, que dicen lo mismo entre sí, tienen la misma tarjeta: mienten los dos o ninguno. No pueden aportar un solo mentiroso. Si Fito y Eva fueran veraces, ya habría dos veraces y no podrían mentir tres de los cuatro. Ninguna pareja es veraz: mienten los cuatro».
- **Fuente:** Donna Kirk, *Contemporary Mathematics*, OpenStax, 2023, [§2.3, tablas de verdad y negación](https://openstax.org/books/contemporary-mathematics/pages/2-3-constructing-truth-tables). La tabla de las cuatro declaraciones se construyó para esta auditoría; no se atribuye este acertijo a la fuente.
- **Comprobación propia:** para L=0,1,2,3,4 mentirosos, el número de frases ciertas es respectivamente **0,2,0,2,0**. El número de veraces requerido es **4,3,2,1,0**. Solo coinciden en L=4.
- **Conservar:** la identidad de tarjetas se aplica porque cada pareja expresa la misma proposición sobre el mismo grupo, y cada hablante tiene el papel estable VERAZ/MIENTE.

### A-RM-020 · razonamiento-matematico.verdades-y-mentiras · idea negar-bien · E12 «Tres frases sobre la edad»

- **Ubicación:** [L920–928](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js#L920).
- **Lo que dice el texto:** «Con 15 o más y 16 o menos quedan 15 y 16».
- **Veredicto:** **CORREGIR (leve)**. La respuesta 15 es válida para la edad en años cumplidos, convención escolar natural, pero la explicación presenta la reducción a dos enteros sin nombrarla. No se clasifica como una clave errónea bajo esa convención.
- **Lo correcto:** agregar al dato «Lucho habla de su edad en años cumplidos» y escribir «Su edad en años cumplidos es un número entero. Entre 15 y 16 solo quedan esas dos posibilidades».
- **Fuente:** Marecek, Anthony-Smith y Mathis, 2020, [§1.2, símbolos de desigualdad](https://openstax.org/books/elementary-algebra-2e/pages/1-2-use-the-language-of-algebra). La necesidad de especificar el dominio se comprueba directamente con el siguiente caso.
- **Contraejemplo propio:** si la edad fuese una duración exacta, 15 años y seis meses satisface 15≤edad≤16 y edad≠16. Al expresarla en años cumplidos, el número es 15. Esa precisión preserva la clave C y evita confundir un intervalo con dos extremos.
- **Conservar:** las tres negaciones individuales están bien; el ajuste solo explicita cómo se mide la edad.

## Comprobaciones de los 90 ejemplos fijos

E1–E15 fueron revisados en cada fila. Los resultados que se muestran permiten reproducir los casos más cargados.

| Idea | Total | Comprobaciones |
|---|---:|---|
| suposicion | 15 | E6: solo Nora veraz. E7: Ana y Ciro veraces, incluyendo a Ciro aunque no hable. E8: ambos veraces o ambos mentirosos. E9: Lucho y Maru veraces. E10: Pía miente y Gino es veraz, aunque solo hable Pía. E11: solo Beto veraz. E12: Lucho y Vilma mienten. E13: solo Rosa veraz. E14: Gino miente en dos asignaciones. E15: Teo y Omar veraces |
| negar-bien | 15 | E3 incluye diez soles exactos. E6: los tres aprobados constan en la figura; Dina desaprobó. E8 solo obliga a Teo≤Pía, no a Teo<Pía. E9 distingue «todos/ninguno» de negaciones exactas. E11 no identifica como una misma persona al primo que juega fútbol y al que no juega vóley. E12: 15 años cumplidos. E14: Beto no aprobó. E15: 50 exactos |
| contradictorias | 15 | E6: Beto responsable y único mentiroso. E7: Leo responsable y mentiroso. E8: Pía gana y su frase es falsa. E9: Omar20 aunque el resto no se determine. E10: Maru. E11: Ciro responsable, Eva miente. E12: Teo responsable, Sara miente. E13: seis aciertos entre ambos. E14: caja3. E15: Beto responsable; mienten Beto y Eva |
| solo-uno-veraz | 15 | E6: Ciro responsable y solo Beto veraz. E7: mochila Nora. E8: gana Sara y solo Omar acierta. E9: Vilma responsable y solo Lucho veraz. E10: mochila Teo. E11: Beto responsable y solo Ana veraz. E12: caja2. E13: Nora responsable y Leo veraz. E14: Omar no recibió50, sin decidir quién sí. E15: Gino responsable y Omar veraz |
| verdad-y-mentira | 15 | E6: Teo,Nora,Leo. E7: Gino,Sara,Pía. E8: Eva,Hugo,Gaby. E9: Omar,Rosa,Maru. E10: Lucho ingeniero, Vilma profesora, Omar médico. E11: Teo,Leo,Rosa,Nora. E12: Gino,Omar,Pía,Sara. E13: Vilma,Lucho,Gaby,Hugo. E14: Leo,Nora,Rosa,Teo. E15: Pía ingeniera, Gino médico, Sara profesora |
| cuantos-mienten | 15 | E6: dos; Vilma veraz. E7: dos; Rosa y Leo veraces. E8: cuatro; Omar veraz. E9: cuatro, con la explicación a corregir. E10: solo Eva miente. E11: Rosa y Nora veraces. E12: cuatro. E13: dos; Ciro,Dina,Eva veraces. E14: Teo y Maru veraces. E15: tres; Sara y Lucho veraces |

Los órdenes se escriben del primero al último **dentro del conjunto fijado por el problema**.

En E14 de suposición quedan exactamente dos asignaciones, en orden Sara,Gino,Pía: **V,F,F** y **F,F,V**. Por eso «Gino miente» es seguro, aunque no se determine quién de las otras dos dice la verdad.

En E15 de contradictorias, el número de frases falsas según el responsable Ana,Beto,Ciro,Dina,Eva es **4,2,3,4,4**. La condición de exactamente dos mentirosos selecciona solo Beto.

## Registro de las 36 semillas mínimas

| Idea | R0 / R1 / R2 | T0 / T1 / T2 |
|---|---|---|
| suposicion | Solo Hugo veraz / solo Rosa veraz / solo Ciro veraz | Solo Fito miente / solo Dina veraz / Ciro miente en las dos asignaciones |
| negar-bien | Al menos una caja no llena / al menos un aprobado / Pía≥17 | Al menos un primo no es de Puno / al menos una caja llena / Gino≤20 soles |
| contradictorias | Hugo / Nora / Gaby responsables | Rosa responsable / Eva miente / Nora responsable |
| solo-uno-veraz | Ana / Eva / Ana responsables | Mochila Dina / Hugo responsable / Rosa dice la verdad |
| verdad-y-mentira | Ciro,Ana,Hugo / Ana,Beto,Gaby / Gaby,Dina,Ana | Beto,Hugo,Fito / Ciro,Ana,Beto / Fito,Ana,Hugo |
| cuantos-mienten | 2 / 5 / 3 mentirosos | 4 / 2 / 2 mentirosos |

En suposición T2, las tarjetas Ciro,Fito,Gaby son **F,V,F** o **F,F,V**. No se debe sustituir la pregunta «qué es seguro» por una afirmación que solo ocurra en una asignación.

Para cuantos-mienten, se recalcularon las cuentas de verdad para cada L, no únicamente la cuenta correspondiente a la clave:

| Instancia | Frases ciertas para L=0,1,…,n | Único L que satisface ciertas=n−L |
|---|---|---:|
| R0, n=4 | 0,1,2,0,1 | 2 |
| R1, n=5 | 0,2,2,1,0,0 | 5 |
| R2, n=4 | 0,0,1,1,2 | 3 |
| T0, n=4 | 0,1,1,2,0 | 4 |
| T1, n=4 | 0,1,2,3,3 | 2 |
| T2, n=4 | 0,0,2,0,2 | 2 |

## Conservar y límites

- La unidad separa bien los modelos: personas siempre veraces/mentirosas, una sola declaración verdadera o falsa, y dos declaraciones con valores diferentes. No trasladar automáticamente el papel estable de las tarjetas a los demás modelos.
- «Fue Ana» y «Fue Beto» no son negaciones exactas si hay otros candidatos. La unidad lo muestra correctamente; no basta que las frases nombren personas distintas.
- En los casos de negación, «al menos uno» permite todos. La referencia de apoyo es Philip B. Stark, *SticiGui*, s. f., [“Categorical Logic”, apartados “Categories as Sets” y “Existential and Universal Quantifiers”](https://www.stat.berkeley.edu/~stark/SticiGui/Text/categoricalLogic.htm).
- La frase «quienes dicen lo mismo tienen la misma tarjeta» se interpreta aquí como **la misma proposición sobre el mismo grupo**. No se reporta como error en estos ejemplos: el contexto sí fija esa referencia. Fuera de él, repetir las palabras «yo digo la verdad» no garantiza tarjetas iguales.
- Las devoluciones de los distractores lógicos se pueden comprobar como hipótesis incompatibles con las pistas. Esto no demuestra que su código represente un error cognitivo documentado en una población; esa evidencia corresponde al bloque C.
- No se verificaron todas las semillas posibles ni la representación visual en dispositivos. No se añadieron hallazgos por concordancias gramaticales menores que no alteran el razonamiento.

Unidad `razonamiento-matematico.verdades-y-mentiras`: las seis ideas revisadas; sin otros hallazgos además de las cuatro fichas anteriores.
