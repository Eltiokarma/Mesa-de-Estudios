# Encargo 4 · Bloque A · Razonamiento matemático, parte 3: ordenamiento de información

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-razonamiento-matematico-3.md`.
- **Cobertura:** unidad `razonamiento-matematico.ordenamiento-de-informacion`, **6 ideas, 90 ejemplos fijos y 36 instancias generadas**: semillas 0,1,2 de `resuelve` y `ahoraTu` en cada idea.
- **Resultado:** **6 fichas CORREGIR: 0 graves, 5 medias y 1 leve**. No se encontraron claves equivocadas bajo el modelo de puestos y figuras que utiliza la unidad. Se deben explicitar algunas condiciones de ese modelo y corregir dos generalizaciones.
- **Acumulado del curso:** 3 de 19 unidades, 15 ideas, 165 ejemplos fijos y 90 variantes; **16 fichas: 0 graves, 13 medias y 3 leves**.

## Tabla de CORREGIR

| ID | Gravedad | Idea · lugar | Corrección |
|---|---|---|---|
| A-RM-011 | media | orden-lineal · ahoraTu T2, devoluciones | Conservar «inmediatamente»: los distractores sí están a la derecha de Eva |
| A-RM-012 | media | con-numeros · regla | Una suma conocida solo identifica el par si no hay otro par compatible |
| A-RM-013 | media | mesa-cuadrada · regla y ejemplos de mesa redonda | La regla de la media vuelta necesita sillas igualmente espaciadas |
| A-RM-014 | media | posiciones · datos y soluciones sobre pisos vacíos | Distinguir «no vive ninguno de los nombrados» de «está vacío» |
| A-RM-015 | media | orden-circular · generadores | Declarar «entre» como vecino inmediato de ambos cuando esa es la condición |
| A-RM-016 | leve | comparaciones · E11 y T2 | Mellizos: mismo parto; la igualdad de edad no es una definición suficiente |

## Método y alcance

Se revisaron `lee`, todas las predicciones con sus opciones y devoluciones, `mira`, `regla`, los 15 ejemplos fijos de cada idea y R0–R2/T0–T2 de cada generador. R significa `resuelve`; T, `ahoraTu`.

Las cuentas se reconstruyeron con órdenes, diferencias de puestos, sumas de pares y recorridos de sillas. En los casos con varios arreglos se comprobó qué respuestas permanecen invariantes. Se enumeraron independientemente casos de mayor carga combinatoria, entre ellos orden lineal E12 y E14, circular E13 y las mesas de T1/T2. Los dibujos se consultaron por sus datos; no se hizo una prueba visual de interfaz. No se modificó la app. Quedan fuera `mundo` y glosario.

Archivo auditado: [ordenamiento-de-informacion.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js). Todos los contraejemplos de este informe son propios.

## Fichas

### A-RM-011 · razonamiento-matematico.ordenamiento-de-informacion · idea orden-lineal · ahoraTu T2

- **Ubicación:** [L490](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js#L490).
- **Lo que dice el texto:** pregunta «¿Quién está inmediatamente a la derecha de Eva?»; devoluciones «Beto no queda a la derecha de Eva», «Dina no queda a la derecha de Eva» y «Fito no queda a la derecha de Eva».
- **Veredicto:** **CORREGIR (media)**. Las devoluciones omiten la condición de inmediatez. El orden único es Eva, Ciro, Dina, Fito, Beto: los tres distractores sí están a la derecha de Eva, pero ninguno inmediatamente.
- **Lo correcto:** «Beto está a la derecha de Eva, pero no justo a su lado: entre ellos están Ciro, Dina y Fito. Inmediatamente a su derecha está Ciro». Para los otros distractores, conservar la misma distinción. En la explicación genérica, escribir «no queda inmediatamente a la derecha».
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§13.5, “Finding the Number of Permutations of n Distinct Objects”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/13-5-counting-principles), ordenaciones de objetos distintos. La diferencia entre las restricciones se prueba directamente con los puestos del ejercicio.
- **Comprobación propia:** numerando de 1 a 5, Eva ocupa 1 y Beto 5. Se cumple 5>1; no se cumple 5=1+1. Solo Ciro, en 2, satisface esta segunda condición.
- **Conservar:** la clave Ciro y la regla introductoria que ya distingue «a la derecha» de «inmediatamente a la derecha». El hallazgo afecta la devolución generada.

### A-RM-012 · razonamiento-matematico.ordenamiento-de-informacion · idea con-numeros · regla

- **Ubicación:** [L1787](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js#L1787).
- **Lo que dice el texto:** «Si sabes qué valores hay, una suma dice cuáles dos la forman».
- **Veredicto:** **CORREGIR (media)**. Valores distintos no garantizan sumas de pares distintas. La suma puede dejar varios pares posibles. Los ejemplos revisados usan sumas que sí identifican un par o explican correctamente cuando hay dos maneras de obtenerla.
- **Lo correcto:** «Busca todos los pares de valores que dan esa suma. Si solo uno cumple los datos, ya sabes qué valores forman el par; si hay varios, necesitas otras pistas. Aun con un único par, puede faltar saber qué valor corresponde a cada persona».
- **Fuente:** comprobación algebraica propia; para enumerar pares sin repetir ni distinguir su orden, Abramson, 2021, [§13.5, combinaciones](https://openstax.org/books/algebra-and-trigonometry-2e/pages/13-5-counting-principles). La fuente respalda el procedimiento de enumeración, no una supuesta unicidad de las sumas.
- **Contraejemplo propio:** sobres de 20, 30, 50 y 60 soles, todos distintos. Si Ana y Beto reciben juntos 80 soles, pueden tener **20 y 60** o **30 y 50**. La suma sola no identifica el par.
- **Conservar:** E7 reconoce expresamente dos pares de edades que suman 31: 14+17 y 15+16. Después usa «Rosa es la menor» para decidir. Esa solución es un buen modelo para la regla general. También es correcta la compensación A+B=C+D: si A>C, entonces D>B, sin necesidad de conocer los cuatro valores.

### A-RM-013 · razonamiento-matematico.ordenamiento-de-informacion · idea mesa-cuadrada · regla y casos de mesa redonda

- **Ubicación:** [L2597–2599](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js#L2597); datos comunes de mesas redondas en L2103.
- **Lo que dice el texto:** «En la redonda con sillas pares, a media vuelta»; «En la mesa redonda con un número impar de sillas, nadie queda justo enfrente».
- **Veredicto:** **CORREGIR (media)**. La forma circular de la mesa no obliga a distribuir las sillas con la misma separación. Las afirmaciones son correctas para el modelo regular de los dibujos; falta declararlo en la condición.
- **Lo correcto:** «En una mesa redonda con sillas igualmente espaciadas, la silla opuesta está n/2 puestos más allá cuando n es par. Si n es impar, ninguna silla queda exactamente enfrente». Mantener la convención propia de la mesa cuadrada: lado opuesto y alineación, según la figura.
- **Fuente:** Jay Abramson, *Precalculus 2e*, OpenStax, 2021, [§5.1, “Drawing Angles in Standard Position”](https://openstax.org/books/precalculus-2e/pages/5-1-angles), vuelta completa de 360°. La deducción para las sillas es propia.
- **Demostración propia:** con separación uniforme, cada paso abarca 360°/n. Para girar 180° hacen falta 180°/(360°/n)=n/2 pasos. Este número es entero solo cuando n es par.
- **Contraejemplo propio:** tres sillas en las direcciones 0°, 90° y 180°: hay un número impar, pero las de 0° y 180° están enfrentadas. Con cuatro en 0°, 60°, 120° y 240°, la de 0° no tiene opuesta aunque el número sea par.
- **Conservar:** las respuestas de los dibujos regulares y la diferencia entre estar alineado al otro lado de una mesa cuadrada y estar a media vuelta. Con dos sillas por lado, las parejas del modelo cuadrado son 1–6, 2–5, 3–8 y 4–7.

### A-RM-014 · razonamiento-matematico.ordenamiento-de-informacion · idea posiciones · datos y soluciones

- **Ubicación:** [L746](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js#L746), L801 y L921; R0–R2 y T2.
- **Lo que dice el texto:** datos «En cada piso vive una sola persona, o ninguna»; en R0, «Quedan vacíos los pisos 2 y 4». En cambio, `lee` dice «hay pisos donde no vive ninguno de ellos».
- **Veredicto:** **CORREGIR (media)**. La última frase de `lee` es más precisa: no ubicar a los amigos nombrados en un piso no demuestra que no viva otra persona allí. Para interpretar como vacíos todos los pisos no asignados hace falta que la lista de habitantes sea exhaustiva.
- **Lo correcto:** elegir una formulación consistente: «Solo las personas nombradas viven en este edificio y cada una ocupa un piso distinto»; o preguntar «¿Qué piso no ocupa ninguno de estos amigos?» y llamar así a los huecos. No es necesario convertir el contexto del edificio en una afirmación sobre viviendas reales.
- **Fuente:** demostración propia por dos modelos que cumplen los mismos datos; criterio de deducción válida desarrollado por Philip B. Stark, *SticiGui*, UC Berkeley, s. f., [“Categorical Logic”](https://www.stat.berkeley.edu/~stark/SticiGui/Text/categoricalLogic.htm). También aplica la exigencia de explicitar convenciones del [encargo 4, §3](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md).
- **Contraejemplo propio sobre R0:** Ana vive en 1, Eva en 3 y Dina en 5; el piso 4 está vacío por una pista expresa. Es compatible con esos datos que Juan viva en 2: sigue habiendo una persona como máximo por piso. El 2 no está ocupado por las tres amigas, pero no se ha probado que esté vacío.
- **Conservar:** las ubicaciones calculadas. Bajo el modelo cerrado pretendido, los pisos sin asignar de R0, R1 y R2 son, respectivamente, {2,4}, {1,6} y {2,4}; T2 deja {4}.

### A-RM-015 · razonamiento-matematico.ordenamiento-de-informacion · idea orden-circular · generadores

- **Ubicación:** [L2298](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js#L2298), datos que reciben R0–R2 y T0–T2; definición local disponible en L2369.
- **Lo que dice el texto:** R0: «Fito se sienta entre Beto y Ciro»; T2: «Beto se sienta entre Ciro y Fito». Los datos comunes definen «a la derecha», pero no «entre».
- **Veredicto:** **CORREGIR (media)**. El generador interpreta «entre» como vecino inmediato de ambos. La palabra por sí sola expresa una posición intermedia y no impone siempre adyacencia; en una circunferencia hay además dos caminos entre los extremos. La unidad ya tiene la definición adecuada en algunos ejemplos fijos, pero no la incluye en estos datos generados.
- **Lo correcto:** cuando aparezca la relación, incluir «Entre dos: junto a los dos, uno de cada lado», o escribir directamente «Fito está junto a Beto y junto a Ciro». Especificar lo mismo cuando la pregunta solicita quién está entre otras dos personas.
- **Fuente:** RAE y ASALE, *Diccionario de la lengua española*, edición en línea consultada el 1-12-2026, [“entre”, primera acepción](https://dle.rae.es/entre); [encargo 4, §3](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md), convenciones que deben declararse. La recomendación conserva el uso local de la app, no afirma que el diccionario regule acertijos de admisión.
- **Contraejemplo propio:** seis sillas consecutivas ocupadas por Ana, Luis, Rosa, Beto, Ciro y Dina. En el recorrido de Ana a Beto que pasa por Luis y Rosa, ambos están en medio; ninguno tiene a Ana y Beto como vecinos inmediatos. La condición de adyacencia selecciona una relación más específica que «estar en medio».
- **Conservar:** E4, E7 y E12 del orden circular sí incorporan la definición local. Las claves generadas son consistentes al aplicar esa misma convención.

### A-RM-016 · razonamiento-matematico.ordenamiento-de-informacion · idea comparaciones · E11 y ahoraTu T2

- **Ubicación:** [L1518](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js#L1518) y L1637.
- **Lo que dice el texto:** «Mellizos: hermanos de la misma edad».
- **Veredicto:** **CORREGIR (leve)**. Para el razonamiento basta permitir igualdad de edades. Sin embargo, esa igualdad no define por sí sola qué son mellizos.
- **Lo correcto:** «Mellizos: hermanos nacidos en un mismo parto». Para evitar una definición ajena al objetivo de la pregunta, puede bastar «Puede haber hermanos con la misma edad».
- **Fuente:** RAE y ASALE, *Diccionario de la lengua española*, edición en línea consultada el 1-12-2026, [“mellizo”, acepciones relativas al nacimiento](https://dle.rae.es/mellizo).
- **Contraejemplo propio:** dos hermanos pueden tener ambos 14 años cumplidos durante un intervalo si nacieron en partos distintos separados por menos de un año. La coincidencia del número entero de años no los convierte en mellizos.
- **Conservar:** el tratamiento de ≤ y ≥. En T2, Fito≥Beto y Beto>Eva implican Fito>Eva, sin forzar Fito>Beto ni Fito=Beto.

## Comprobaciones de los ejemplos fijos

Se revisaron E1–E15 de cada fila. La tabla recoge comprobaciones representativas, no un reemplazo del alcance indicado.

| Idea | Total | Comprobaciones |
|---|---:|---|
| orden-lineal | 15 | E2: 12 órdenes, 6 con Rosa e Iván juntos y 6 separados. E12: dos órdenes, ambos con Maru en 1. E13: Rosa, Leo, Nora, Iván, Maru; 14+17=31. E14: Beto, Ana, Fito, Eva, Ciro, Dina. E15 invierte correctamente la referencia de la foto |
| posiciones | 15 | E2: Leo en 6 y tres personas entre 2 y 6. E11: Ana1, Ciro2, Beto3, Eva4, Dina5, vacío6. E13: cuatro arreglos y Leo siempre debajo de Nora. E14 deja 5 y 7 sin asignar |
| comparaciones | 15 | E8 no atribuye transitividad a «ganarle a». E9 permite igualdad. E11: Ana≤Beto<Ciro≤Dina implica Ana<Ciro. E14: 24/2/2=6, porque las dos restricciones comparan pares disjuntos |
| con-numeros | 15 | E7: total62, pares31, Iván17. E11: Ana es la mayor; Ciro y Dina no tienen orden fijo. E13: Teo100 y Vilma10, suma110, aunque Lucho y Maru pueden intercambiar 20 y 50. E15: Ana19, Beto14, Ciro16 |
| orden-circular | 15 | E8: dos mesas y Beto siempre entre Dina y Eva. E12: dos mesas y Maru entre Teo y Vilma. E13: tres mesas; la izquierda de Lucho puede ser Ana o Teo. E15 distingue la izquierda corporal de la derecha del dibujo |
| mesa-cuadrada | 15 | En mesa de 8, frente a 1 está6 y frente a3 está8. En la de12, frente a1 está9. E11: Fito frente a Eva. E12: Omar frente a la silla vacía. E15: tres mesas y Hugo siempre a la derecha de Fito |

**Órdenes enumerados de forma independiente:**

- Orden lineal E12: Maru, Rosa, Iván, Nora, Leo; o Maru, Rosa, Leo, Iván, Nora. Las alternativas distintas de «Maru en 1» no son necesarias.
- Orden circular E13, desde Lucho y contra el reloj: Lucho, Maru, Teo, Vilma, Ana; Lucho, Maru, Vilma, Teo, Ana; Lucho, Maru, Vilma, Ana, Teo. No hay una persona única a la izquierda de Lucho.
- Orden lineal E14: solo Beto, Ana, Fito, Eva, Ciro, Dina cumple las parejas contiguas, la alternancia, el extremo de Dina y las otras dos pistas.

## Registro de semillas mínimas

Las listas de fila van de izquierda a derecha; las circulares, desde la referencia indicada y contra el reloj. Las ubicaciones numéricas de mesa son números de silla, no índices internos.

| Idea | R0 / R1 / R2 | T0 / T1 / T2 |
|---|---|---|
| orden-lineal | Ciro,Hugo,Ana,Fito / Gaby,Hugo,Beto,Dina / Dina,Beto,Ciro,Gaby,Fito | Dina en1 / Gaby en4 / Ciro inmediatamente a la derecha de Eva |
| posiciones | Ana1,Dina5,Eva3 / Beto2,Dina3,Eva5,Fito4 / Ana1,Beto3,Ciro5 | Dina en4 / 2 personas intermedias / piso4 sin asignar |
| comparaciones | Beto,Ana,Leo,Rosa / Eva,Iván,Leo,Beto,Dina / Ciro,Leo,Beto,Eva | Fito / no se asegura Eva<Fito / Fito>Eva |
| con-numeros | Ana50,Beto100,Dina20,Eva200 / Beto100,Ciro200,Eva50,Fito10 / Beto100,Ciro200,Dina20,Fito10 | Rosa100 / Dina>Ana / Fito13 |
| orden-circular | Beto,Fito,Ciro,Dina,Gino / Ana,Dina,Beto,Ciro,Gino,Eva / Ana,Gino,Fito,Eva,Ciro | Ciro a la derecha de Ana / Ana entre Eva y Ciro / Ciro a la izquierda de Dina |
| mesa-cuadrada | Eva3,Ana8,Gino1,Fito6 / Eva5,Beto11,Gino12,Dina4 / Beto4,Fito7,Ciro6,Dina1 | frente a8 está3 / Gino frente a Ciro / silla1 vacía |

En T1 de mesa-cuadrada, la mesa redonda única es Ana,Fito,Ciro,Dina,Eva,Gino. En T2, las sillas 1–6 son vacía,Fito,Beto,Gino,Ciro,Dina. Ambos resultados se verificaron enumerando las asignaciones, no solo leyendo la solución proporcionada.

Unidad `razonamiento-matematico.ordenamiento-de-informacion`: ideas 1–6 revisadas; sin otros hallazgos además de las seis fichas anteriores.

## Límites y dudas

- No se considera erróneo usar la derecha como silla siguiente en los ejercicios circulares: los datos declaran esa convención. Es diferente del orden lineal, donde «a la derecha» puede dejar puestos intermedios.
- No se fuerza un orden total cuando las comparaciones solo dan un orden parcial. Los ejercicios que responden «no se sabe» muestran alternativas compatibles.
- El parentesco «mellizos» se revisa aquí solo como definición del enunciado, no como contenido de biología.
- El alcance de generadores es 0,1,2. No se afirma que se hayan comprobado todas las semillas ni la presentación visual en dispositivos.
