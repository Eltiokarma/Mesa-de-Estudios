# Auditoría de contenido: «Magnitudes proporcionales y reparto» (aritmetica.magnitudes-proporcionales)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10, `docs/metodo/unidad/reglas-validador.md` (con
`texto-crudo` y `distractor-valor`, del 3 dic) y `docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea.
Decisiones: `docs/etapa13/propuesta-aritmetica.md`. La unidad está en el árbol de trabajo, sin commit.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/magnitudes-proporcionales.js` (6 ideas, 90 ejemplos, «Así se resuelve» y «Ahora
  tú» de tres tipos por idea, 6 predicciones, 6 «En el mundo», glosario de 21 términos, historia) y su apertura
  (`contenido/aperturas/aritmetica/magnitudes-proporcionales.js`).
- La pieza `nucleo/kit/piezas/arit-magnitudes.js`, la práctica `plantillas/magnitudes-proporcionales/` (18 tipos,
  `casos.json`, `papel.json`), los bloques compartidos (`prediccionMP`/`estudiadaMP` en `nucleo/avance.js`, ari-46 y ari-47)
  y la sección «Magnitudes proporcionales (3 dic)» de `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`.
- La app a 390 px con `--entera --lector` (puerto 4582). La primera tanda tenía una pantalla «Cargando...» (la Lee de la
  idea 2): se sacó de nuevo después de las correcciones.

**Cuentas, por otro camino.** Scripts en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e13/aritmetica-cierre/`.
- `ejemplos.js` vuelca los 90 ejemplos como texto; rehíce a mano los 30 de nivel 3 (respuesta y el valor de cada
  alternativa incorrecta con el error que dice su explicación) y las cuentas de los de nivel 1 y 2: todas bien. Letras
  correctas del nivel 3: C A E B D · B D A E C · E C B D A · D B A C E · A E D C B · C E A D B.
- `muestra.js` vuelca «Ahora tú» y «Así se resuelve» (200 semillas cada uno, `at.txt`, `rs.txt`); rehíce 3 semillas de
  cada tipo de cada idea con sus cuatro opciones (54 casos, más de 200 valores): todas bien. Lo que encontré ahí es de
  redacción (M1 a M3).
- Las 6 Predice y las 6 preguntas de «En el mundo», con cada distractor: bien.
- La forma de las opciones, medida por idea y por tipo con un script propio: ver M4.
- Validador con `calidad: 2` simulada y 200 semillas (`validar.js`): 0 hallazgos antes y después (con `texto-crudo` y
  `distractor-valor`; comprobé que las dos reglas corren metiendo «NaN 1 veces x_1» en una condición).

## Graves

Ninguna. Ninguna respuesta, distractor ni dibujo enseña algo falso.

## Medias

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | 10 (lección 6) | generadores de las ideas 1, 3 y 4 | «Los minutos son DP a los páginas e IP a los impresoras», «los personas», «de las kg de más», «24 días días es bien lo que tardan» (133 de 200 semillas de la compuesta), «Más de arroz cuestan más», «Hay más de tela que antes». El validador y la prueba propia no lo veían. | Artículo y nombre por contexto (`ly`, `lx`, `lz`, `mas`), «kilos» en vez de «kg» en la prosa, «${v} sí es lo que…». |
| M2 | 3, 13 | «Así se resuelve» de la idea 2, tipo 0 | «Piden galletas cuando la otra magnitud vale 6. Con 5, 18 galletas.»: no dice qué es la otra magnitud. | Frases por contexto: «Piden cuántas galletas le tocan a cada uno si son 6 niños», «Con cuotas de S/ 100, son 12 cuotas…». |
| M3 | 3 | reparto compuesto (idea 6), «Así se resuelve» y «Ahora tú» | Los pesos son 2,5 y 2, y la cuenta dice «900 × 120 ÷ (120 + 96)» sin decir de dónde salen 120 y 96. | El texto lo dice: «Para no usar decimales, los dos pesos se multiplican por 48: quedan 120 y 96». |
| M4 | 13 (lección 13) | «Ahora tú» de las ideas 1 y 5 | La prueba propia medía la forma con las seis ideas juntas. Por idea: en la directa la mayor acertaba el 43 % (azar 25 %); en el reparto la menor, el 37 %, y en su tipo «frente a partes iguales», el 99 %. | Distractor mayor en la directa (`MP-REGLA`: multiplica sin dividir) y uno menor en el reparto (`MP-UNO`: da k). Ahora 33 % y 22 % por idea, y ningún tipo pasa del 60 %. |
| M5 | 1 (lección 1) | Mira de las ideas 2, 4, 5 y 6; regla de la idea 5 | Cuentas con «=» dentro de la prosa: «echa 600 ÷ 40 = 15 litros», «vale 12 × 10 = 120 días-obrero», «2 + 3 + 5 = 10 horas… 1000 ÷ 10 = 100», «120 + 180 + 300 = 600», «700 ÷ 7 = 100», «k = T ÷ (a + b + c)». La cuenta ya iba en su ecuación. | Dichas en palabras («600 litros en 40 minutos: 15 litros por minuto», «k, el total entre la suma de índices»). |
| M6 | 10 | Predice de la idea 3 (queso) | La pregunta da el ancho y el alto. El `siFuera` de «4 kg» decía «el queso tiene una tercera medida, el alto»: el alto es una de las dos que el alumno ya contó. Mira y el otro `siFuera` hablaban de «largo». | La tercera medida es el fondo («de adelante hacia atrás»), que crece porque es de la misma forma; Mira y `coincide` dicen lo mismo. |
| M7 | 10 (lección 15) | glosario | «IP: cuando una sube, la otra baja en la misma medida» describe el error AR6 (restar lo mismo); «DP: crecen al mismo paso», igual. «Proporcional al cuadrado: se compara con el número por sí mismo, no con el número» no se entiende. | «Si una se duplica, la otra queda en la mitad»; «…multiplicado por sí mismo, no con el número solo». |
| M8 | 19 | «En el mundo» de la idea 3 (lejía) | No decía que la lejía pura es peligrosa; «al 5 %» sin decir qué es. | «La lejía pura es peligrosa: la echa un adulto, y lo que se toma es el agua ya tratada»; «(el 5 % de la etiqueta dice cuánto cloro trae)». |

## Menores

| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | Predice de la idea 6 | El `siFuera` de «Reciben lo mismo» decía «los dos criterios no pesan lo mismo aquí», que no es la razón. | «Rosa no llega al triple de aciertos de Iván y sí tiene el triple de errores». |
| B2 | regla de la idea 6 | «se reparte en forma directa a sus inversos…, sin fracciones» | «…multiplicados por un número que quite las fracciones». |
| B3 | Mira de la idea 4 | «eficiencia» aparecía por primera vez en la regla. | Mira: «Quien rinde el doble cuenta doble (su eficiencia es 2)». |
| B4 | «En el mundo» de la idea 4 | «los panaderos pedían bajarla desde 16 horas» solo está en El Peruano (2019), no en una fuente primaria. | «Según El Peruano, … desde unas 16 horas al día». |
| B5 | ejemplo 5 de la idea 1 | «Un cuaderno cuesta 35 ÷ 10 = 3,50.» sin moneda. | «… = 3,50 soles». |
| B6 | apertura | La cabecera nombraba las Predice viejas (12 obreros, 15 días). | Nombra las nuevas (taxi, tanque, queso) y dice por qué la pizza no adelanta el queso. |
| B7 | práctica `magnitudes-proporcionales`, tipo `iguales` | La menor acierta el 58 % (azar 25 %); la prueba del generador lo mide con todos los tipos juntos. | Corregido (ver «Correcciones»). |

**Hechos de «En el mundo».** `bcrp.gob.pe`, `gob.pe`, `elperuano.pe` y `research.google` no se abren desde la red de la
sesión. Los comprobé con búsquedas que citan la página primaria, con el texto que dice cada una.
- Moneda de S/ 1: el cono monetario del BCRP y su nota informativa del 4 dic 2025 dan «Alpaca, 7,32 g, 25,50 mm». Bien.
- Night Sight: el blog de Google Research (14 nov 2018) dice 6 tomas en trípode y hasta 15 a mano, con 6 s en total como
  tope. «Hasta unos 6 segundos en total» está bien.
- Lejía: la página de gob.pe sobre la EDA dice «aplica dos gotas de lejía comercial al 5 % por litro de agua, tápalo y
  déjalo reposar durante 30 minutos». Bien. Se agregó el cuidado (M8).
- 1919: el decreto se firmó el 15 de enero y salió en El Peruano el 16, firmado por José Pardo, después del paro general
  de Lima y el Callao (El Peruano, Andina, El Comercio). El texto no dice «en todo el país», que no está claro. Lo de los
  panaderos va con cautela (B4).
- D. Leg. 892, art. 2: 50 % según los días laborados y 50 % según las remuneraciones; empresas con más de 20 trabajadores
  (El Peruano, LP Derecho, Andina). Bien.
- Shepard (1968), «A two-dimensional interpolation function for irregularly-spaced data», Proceedings of the 1968 ACM
  National Conference, 517–524. Usó sobre todo 1/d²; el texto dice «en su forma más simple», bien.

**Lejía al 5 % antes de Porcentajes.** Se entiende: es una etiqueta y la pregunta usa «la mitad de concentración», no el
5 %. Un alumno de 5.º ya leyó porcentajes en primaria. Se agregó qué dice ese 5 % (M8). Decidido por la sesión; Gerson
revisa después.

**Lecciones e10-e11, idea por idea.**
1. Ecuación sola: M5. `ecuaciones-ancho.js` a 390 px, ver «Correcciones».
2. Sin «_», «^», «1 horas»: prueba propia y `texto-crudo`, 200 semillas, limpio.
3. Nada antes de presentarlo: «eficiencia» (B3); «origen», «constante de proporcionalidad», «caudal» y «horas-pintor»
   salen antes en Lee o Mira, o vienen de Razones y proporciones.
4. Doble sentido: «obra» y «peso» (en el reparto) están en el glosario o se dicen en Mira. Bien.
5. «Vale si»: las seis condiciones empiezan por lo que tiene que cumplirse.
6. Números del Perú y concordancia: precios, sueldos y lejía creíbles; concordancia, M1.
7. Regla y dibujo del mismo caso: 3,5 kg y S/ 10,50; 30 L/min y 20 min; 2 sacos y 40 personas; 4 × 6 × 6 entre 6 aulas;
   6, 4 y 2 horas; Rosa e Iván. La prueba propia los compara.
8. El dibujo no adelanta la Predice: tablas con «?», quesos sin el peso, sobres con «?». Bien.
9. Objetos de prueba con `data-prueba`: sí, en la pieza.
10. Nada se sale: prueba de la pieza en verde; capturas.
11. Colores: k carmín, x naranja, y turquesa, lo pedido violeta, sin verde, igual que Razones y proporciones.
12. Datos sin el paso: los Datos dan la definición (DP, IP, la del reparto); ninguno da el resultado.
13. La forma no delata: M4.
14. Una sola respuesta: la Predice del taxi supone el cobro afín («cobra siempre de la misma manera»), que es lo que
    enseña. Bien.
15. Cada distractor con su valor: rehecho; `distractor-valor` limpio.
16. Predice calculable con sus datos: las seis.
17. Los niveles suben (3 → 8 → 14): sí; el nivel 3 trae las trampas de San Marcos.
18. La voz dice lo que pasa: bien.
19. «En el mundo»: arriba.
20. Misiones exactas: aritmética no tiene prueba de animación; los controles van por pasos y la prueba propia exige una
    sola manera en la grilla.
21. Bloques compartidos: `nucleo/avance.js` solo toca el bloque de MP; `verificar.js`, ari-46 y ari-47.

## Lo que está bien y hay que copiar al molde

- La prueba propia lee el enunciado, rehace la respuesta y el valor de cada error, y exige que el `siFuera` lo diga.
- `_v` en cada distractor generado: la prueba compara el valor guardado con el error rehecho.
- La Predice del taxi (cargo fijo) y la del queso (cubo) prueban la trampa del examen con un objeto cotidiano.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pediría | ¿Automática? |
|---|---|---|
| `forma-por-tipo` | Medir la forma (mayor, menor, más larga) por idea y por tipo de «Ahora tú», no con la unidad entera: aquí el promedio escondía un 99 %. | Sí: el validador ya genera las semillas; el tipo sale de la semilla o de un campo `tipo`. |
| `concordancia` | Artículo y sustantivo concuerdan en lo generado («los páginas»), y ninguna palabra se repite («días días»). | Parcial: una lista de sustantivos femeninos y masculinos comunes atrapa casi todo. |
| `cuenta-en-prosa` | Ninguna cadena «N op N = N» dentro del texto de Lee, Mira, la regla o «En el mundo» (lección 1). | Sí: la prueba nueva de esta unidad lo hace con una expresión regular. |

## Correcciones (3 dic)

Todo lo medio y lo menor de la teoría está corregido, y cada corrección tiene su prueba en
`contenido/teoria/aritmetica/magnitudes-proporcionales.test.js`, que falla con la versión anterior (comprobado
cambiando el archivo y volviendo a correr): concordancia y palabras repetidas (M1, M2), cuentas en la prosa (M5), pesos sin
decimales explicados (M3), la tercera medida del queso (M6), el glosario (M7), la lejía (M8) y la forma por idea y por
tipo (M4). El `siFuera` de B1, la regla de B2, Mira de B3 y el texto de B4, B5 y B6 son cambios de texto sin prueba propia.

- Error nuevo `MP-REGLA` (hipótesis), en la sección de la unidad de `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`.
- Validador con `calidad: 2` y 200 semillas: 0 hallazgos. Pruebas de la unidad, la pieza, la práctica, `nucleo/avance`,
  la prueba del curso, `regla-de-tres`, `porcentajes-planteo` y `papel-reglas`: en verde.

- B7 (forma del tipo `iguales` de la práctica): corregido con el mismo arreglo que M4. `tIguales` suma el distractor
  `MP-UNO` (k, el valor de una parte); `generador.test.js` lo rehace y comprueba que la menor acierta como mucho el 45 %
  en ese tipo. Los `casos.json` no cambian (prueban el motor, no las opciones).
- Lector en frío (ronda 1): sus correcciones están en `rutinas/frio/aritmetica.magnitudes-proporcionales.md`. La más
  seria era de esta auditoría sin verse: en «Ahora tú» de la compuesta la respuesta podía repetir un dato (14 días),
  porque el filtro comparaba con `includes` y la cuenta da 13,999…; ahora compara con tolerancia.

**Lo que queda.**
- Las tres reglas nuevas de la tabla, si la sesión las quiere en `nucleo/teoria-reglas.js`.
