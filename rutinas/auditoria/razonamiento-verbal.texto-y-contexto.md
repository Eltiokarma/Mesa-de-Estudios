# Auditoría de contenido: «Texto y contexto» (razonamiento-verbal.texto-y-contexto)

23 dic 2026. Auditor externo con criterio delegado (cierre de la etapa 18, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Árbol `/home/user/mesa-e18`, rama `a/etapa-18-parte-2`. Contrato: `docs/plan-calidad.md` §3 y
§5; vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/reglas-validador.md`. Propuesta:
`docs/etapa18/propuesta-razonamiento-verbal.texto-y-contexto.md`.

**Qué se revisó.** La teoría `contenido/teoria/razonamiento-verbal/texto-y-contexto.js` (4 ideas: emisor-destinatario,
deicticos, registro, misma-frase; 60 ejemplos, 16 hojas de «Así se resuelve», los 24 mensajes de «Ahora tú» que salen en
200 semillas, 4 predicciones, 4 «En el mundo», glosario) y su prueba; la práctica `plantillas/situacion-comunicativa/`
(16 mensajes con 4 trampas, `casos.json`, `papel.json`, juez `CLAVE`); los códigos RVH en
`docs/investigacion/razonamiento-verbal-ideas-erroneas.md` → `codigos.json`. La app a 390 px con servidor propio (4424).

**Cuentas rehechas** (scripts propios en el scratch de la sesión: `volcar.js` y un volcado de «Ahora tú» y «Así se
resuelve» de 200 semillas; no usan las funciones de la unidad). Los 60 ejemplos, las 16 hojas y los 24 «Ahora tú»
leídos contra su mensaje, alternativa por alternativa. Fechas de la idea 2, con el calendario de 2026 aparte (Python y
`Date`): 8 jul mié, 11 jul sáb, 9 jun mar → 11 jun jue, 2 oct vie → 1 oct jue, 30 abr + 1 = 1 may, 31 jul + 1 = 1 ago,
2 ene − 1 = 1 ene, 5 mar + 1 = 6 mar, 30 nov + 2 = 2 dic, 14 feb + 1, 31 mar + 1, 31 oct + 1, 31 dic + 1, 3 ene − 1,
10 set + 1, 30 jun + 2 = 2 jul, 1 abr − 1 = 31 mar, 14 may + 1 = 15 may. Todas bien. El papel (8 problemas) y los 16
casos coinciden con la clave a mano.

**Fugas de forma** (punto 10, pregunta b). En la teoría, ninguna regla pasa de 34 % contra 25 % de azar. En el
generador, cada idea tiene solo 4 mensajes: una regla que acierta en un mensaje de cuatro da unos 25 a 32 % contra 22 %
de azar, y una que no acierta en ninguno da 0 % (también fuga: descartarla ayuda). Con un banco de 4 por idea, el 32 % es
la granularidad mínima, no una pista que se aprenda: **basta**, siempre que la prueba mantenga el ±10. Se probó a
empujar las reglas de registro y misma-frase hacia el 22 % y cada arreglo movía otra regla fuera del rango (0 % o 50 %).
Lo que sí era pista se quitó: «Al vecino del tercer piso, **no a cualquiera**» (la coletilla que niega a la trampa).

## Hallazgos

| Gravedad | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| Alta | 3 (Predice) | idea 1, Predice | El chat se llamaba «Delegados de aula» y la buena era «A los delegados de cada aula»: se leía tal cual en el encabezado. | Chat «Representantes · 5.º A, B, C y D»; buena «A los cuatro alumnos del chat»: hay que inferir que son cuatro alumnos (tienen compañeros) y que el pedido es para quienes leen ese chat. |
| Alta | 13, respuesta única | práctica, `cuaderno` | La trampa literal «Fabi, ¿tienes tu cuaderno de Química?» con «solo pregunta si lo tiene; no pide» contradice la idea 4 («¿Tiene sal?» es un pedido). | Trampa nueva: el mensaje va a la profesora (familia cambio); la pregunta nombra a Fabi. |
| Media | 13, dato falso | práctica, `entrenador` | «"traigan" no es trato de usted»: «traigan» es de ustedes y sirve con confianza o con distancia. «De tú» a un grupo no se puede marcar. | Buena «A sus jugadoras, con mucha confianza»; las razones van por «Chicas», «¿ya?» y «Profe Rubén». |
| Media | 3 | práctica, `radio` | «¿Quién es la emisora del saludo?» en una radio: «emisora» también es la radio, y la trampa es «La radio». | «¿Quién es el emisor del saludo?». |
| Media | 13, «La trampa» | idea 3, ej. 7 («Espérame») | «La trampa: B juzga el registro por el tema», y B («Estimado Jhon: le ruego…») no habla de ningún tema. | `trampa` propia: «pide lo mismo; pero con "estimado" y "le ruego", una distancia que no calza con un amigo». |
| Media | 13 | idea 3, ej. 13 («El patio») | El resuelto dice «"señor", usted y "atentamente"» y la buena no trae «atentamente» (lo trae la D, que es trampa). | Porqué: «"señor director" y "solicitamos", y se le pide permiso». |
| Media | 13, respuesta única | idea 2, «Ahora tú» («Cartel de la chacra») | «En la casa de la señora Benita» puede ser la misma chacra: el cartel no dice dónde vive. | Trampa: «En la casa de la señora Benita, en el pueblo». |
| Media | 12 (mundo) | idea 3 y 4, «En el mundo» | (Coincide con el lector.) «Hace cuatro siglos» y «a comienzos del XVII» se pisan; Apolo 13: «solo informaba» se defiende con el mismo texto. | Ver «Correcciones de la ronda 1» en `rutinas/frio/`. |
| Baja | 4 (molde) | idea 1, Predice | `siFuera` «Es cierto que el mensaje nombra a esa persona» para un grupo. | `abre` propio: «nombra a los compañeros». |
| Baja | estilo | idea 1, ejemplos 15 y 36 | «Acora» sin tilde. | «Ácora». |
| Baja | 10 | práctica, `perro` | La buena «…, no a cualquiera» niega a la trampa del lector. | «Al vecino del tercer piso, dueño del perro». |
| Baja | códigos | práctica `cuaderno`; idea 3 ej. 7 | La trampa nueva de `cuaderno` va con RVH3 (papeles cambiados) y la B de «Espérame» con RVH8 (por el tema): los dos son el código más cercano, no el exacto. | Para Gerson: un código para «se escribe a otra persona» y otro para «trato formal a un amigo», si la medición los quiere separar. |

Revisado y sin problema: (c) las demás 60 + 16 + 24 preguntas tienen una sola respuesta defendible; (d) todos los
mensajes son propios y ficticios, de Puno y del Perú; ninguno trae texto de academia ni lectura de autor (las únicas
citas son la frase de Carter en el disco de las Voyager y la de Swigert, documentos públicos de la NASA, cortas y
traducidas); (f) los nueve RVH viven en el informe de ideas erróneas y `codigos.json` sale al día de
`herramientas/codigos-verbal.js` (se corrió y no cambia nada).

**(e) «En el mundo», cotejado.** Voyager: la NASA y el American Presidency Project confirman el mensaje impreso de
Carter en el disco y su comienzo («This is a present from a small, distant world»); que lleve **firma** no lo vi en
una fuente (rae.es y otras no abren desde la sesión): sin cotejar la firma. Botella del Paula: Guinness (131 años y 223
días, lanzada el 12 jun 1886, hallada el 21 ene 2018 en Wedge Island), NPR y National Geographic: cotejado; precisado
que era un formulario impreso en alemán llenado a mano. «Vuestra merced»: el DPD (entrada «usted», por búsqueda; rae.es
no abre) y estudios del CORDE: «usted» toma su forma a principios del XVII: cotejado, y corregida la fecha del texto.
Apolo 13: NASA Apollo Flight Journal, día 3 («Okay, Houston, we've had a problem here», Swigert; unos 330 000 km de la
Tierra; regreso el 17): cotejado.

## Lo que está bien y hay que copiar al molde

- El juez aparte de la prueba (`CLAVE`, un trozo que solo trae la lectura defendible) y las fechas rehechas con otro
  calendario: atraparon los cambios de esta auditoría sin tocar el código de la unidad.
- Las familias de error con su `abre` («Bien que…») y el `por` sin «pero»: cada `siFuera` empieza por lo que el alumno
  pensó bien.
- «No se puede saber» es buena en unas preguntas y trampa en otras (idea 2).

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| En verbal, la buena de una Predice no comparte palabras de 5 letras o más con el mensaje (la prueba nueva de esta unidad). | Sí. |
| Una trampa no puede ser un caso que otra idea de la misma unidad enseña como correcto (aquí, el pedido indirecto «¿tienes…?»). | A medias: lista de formas por unidad. |
| «Traigan», «vengan», «les»: el plural no marca tú ni usted en el español de América; no se usa como prueba del trato. | Sí (regex en los porqués). |
| El encabezado de una pieza `mensaje` cabe en una línea (aquí, ≤ 34 letras): la pieza no lo parte y se sale del dibujo. | Sí, en la pieza. |
| Con bancos de 4 mensajes por idea, el ±10 del generador es la granularidad mínima: anotarlo en el método para que no se persiga el 22 %. | No (criterio). |

## Correcciones (23 dic)

Todo lo Alta y Media, cada cosa con su prueba que falla con la versión anterior (se probó contra `HEAD`):
- Predice de la idea 1 rehecha (lugar, buena, trampas, Mira y «Coincide»); prueba «la buena no se lee tal cual en el
  mensaje». El primer intento ponía los cuatro nombres en el encabezado y se salía del dibujo (captura); quedó
  «Representantes · 5.º A, B, C y D».
- Práctica: `cuaderno`, `entrenador`, `radio`, `perro`; prueba «el banco no contradice a la unidad» (falla con la
  versión anterior en los tres primeros). `casos.json` (2 esperados) y `papel.json` regenerado
  (`herramientas/papel-generador.js`, «al día»). Las fugas siguen en ±10.
- Teoría: «Espérame», «El patio», «Cartel de la chacra», «Ácora».
- Decidido por la sesión, Gerson revisa después: los códigos aproximados de la última fila baja.

Pruebas: `texto-y-contexto.test.js` 54/54, `situacion-comunicativa` 27/27, `contenido/teoria/teoria.test.js` 164/164
(una corrida dio rojo en «glosario … archivos de la app al día» mientras otra sesión regeneraba `app/datos`; la
siguiente, verde: el glosario de la app se regenera al integrar con `npm run catalogo`).

## Segunda auditoría (23 dic)

Segundo auditor, independiente del primero (no leyó este informe hasta tener sus hallazgos, salvo la lista de reglas de
«elegir sin leer», que hizo falta para repetir la medición). Árbol `e18/razonamiento-verbal.texto-y-contexto`, servidor
propio (4206). En verbal no hay cuentas: se comprobó que cada pregunta tiene una sola respuesta defendible (intentando
defender cada trampa contra su mensaje), que los textos son propios, la redacción, las fechas y las 200 semillas.

**Qué se leyó, pregunta por pregunta** (volcado propio, sin las funciones de la unidad): 4 Predice, 4 «En el mundo»,
60 ejemplos, los 24 «Ahora tú» y las 16 hojas de «Así se resuelve» que salen en 200 semillas (6 y 4 por idea; ninguna
semilla seguida repite, una sola correcta, cuatro opciones distintas, la solución nombra la correcta), los 16 mensajes
de la práctica con sus 4 trampas, el papel, el glosario, «De dónde sale» y las 11 invitaciones de las tres mesas del
laboratorio (ninguna se cumple sola en el estado inicial; la de abril sí exige el día 28). Fechas: las 18 de la teoría
y las de la práctica, con el calendario de 2026 aparte. Validador con `calidad: 2` simulada y 200 semillas: 0 faltas.

**Regla 5.** Los 60 + 24 + 16 mensajes de la teoría y los 32 de la práctica son mensajes cotidianos, cortos y
ficticios (avisos, chats, notas, carteles), de Puno y del Perú; ninguno parece de autor, de examen ni de manual. Las
dos únicas citas son de documentos públicos (Carter, Swigert), cortas y traducidas.

### Hallazgos

| Gravedad | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| Media | idea 2, ej. 7 «Cartel de la bodega» | «Hoy: pan con chicharrón a S/ 3», pegado en la bodega: «El día en que alguien lee el cartel» se defiende (un cartel de oferta se lee el día que vale). Dos respuestas. | El cartel está guardado en el depósito y la pregunta va en pasado («¿Qué día vendieron…?»): ya no se lee el día que vale. |
| Media | práctica, `bodega` | La trampa «El viernes 10, si lo pegó el martes» es un condicional verdadero (martes 7 + 3 = viernes 10): se defiende. | «El viernes 10, porque lo pegó el martes» (afirma el dato inventado). Prueba: ninguna trampa con «, si …». |
| Media | laboratorio, mesa «Quién habla y a quién» | «Lucía pide lo mismo a tres personas»: a la directora le pide cambiar la fecha, a la amiga que la ayude a pedirlo y al grupo le propone pedirlo. Además el control llama «pedido» a la parte que sí cambia y «contenido» a la que no, y el «bien» dice «El pedido es el mismo». | «Lucía escribe por el mismo asunto a tres personas»; la parte fija se llama «asunto» en el control, la lectura y el «bien». No se tocó el mecanismo. |
| Media | «En el mundo», idea 1 | «un mensaje escrito y firmado por Jimmy Carter»: la firma no se pudo cotejar (ni el primer auditor ni este). | Regla de Gerson (un dato sin fuente se quita): sale la firma del párrafo, de la opción correcta, del `siFuera` y del porqué. |
| Media (decisión e18-tyc) | práctica | 4 mensajes por idea: una regla de forma acertaba hasta 32 % contra 22 %. | 8 por idea (16 nuevos). Ver «Medición». |
| Baja | idea 3, ej. 15 «La escalera» y «Ahora tú» «La cita del abuelo» | «lo demás, igual» y «nada más»: también cambia el saludo («Vecina Rosa» → «Rosita», «Doctora Rivas» → «Doc»). | «El trato: de usted pasa a tú; el pedido, igual». |
| Baja | idea 1, ej. 7 | Firma «Familia Huanca» y dice «dejé». | «dejamos». |
| Baja | toda la unidad (17 veces) | «El aviso firma «Padre Ricardo»»: el que firma es la persona, no el aviso. | «lleva la firma «…»». |
| Baja | «La trampa» de la familia papeles cambiados | «le da el papel que no tiene», en ejercicios que se llaman «Papel en el portón»: «papel» se lee como la hoja. | «lo pone en el lugar de otro: quien escribe no es quien recibe». |
| Baja | práctica, `limpieza` y `entrenador` | El enunciado empezaba «Chat de 3.º C. Chat de 3.º C. …» y «Nota del entrenador. Nota del entrenador del equipo…». | Nombres «Jornada de limpieza» y «Entrenamiento de vóley». Prueba nueva. |
| Baja | laboratorio, mesa «Aquí, mañana y nosotros» | «Ahí está su referente»: la unidad no usa «referente» (es de Cohesión). | «De ahí sale lo que señala». |

Mirado y dejado: «buenazo», «causa», «pata», «llenazo» (son la marca informal que se pregunta); idea 3, ej. 8 «La
carpa» («Solo el trato: lo que se pide es igual» se sostiene); «Ahora tú» «La panera» («¿me alcanzas el pan?» leído
al pie de la letra es flojo como trampa, pero no se defiende); el laboratorio usa verde para el resultado (paleta
anterior, la etapa 18 no lo rehízo).

### Medición de «elegir sin leer» (práctica, 1500 semillas por idea, las 12 reglas del primer auditor)

Azar 22 %. Con 8 mensajes por idea: emisor-destinatario 15 a 27 %; deícticos 14 a 30 %; registro 15 a 31 %;
misma-frase 14 a 30 %. Todas dentro de ±10 (la prueba lo exige). Los 16 mensajes nuevos: `terminal`, `dictado`,
`tarjeta`, `pizarra`; `repartidor`, `plaza`, `gripe`, `cuota`; `cita`, `tia`, `agua`, `autorizacion`; `lluvia`,
`jarabe`, `paraguas`, `olla`. Propios, con clave escrita aparte (`CLAVE`), un caso por mensaje en `casos.json` (32) y
las fechas nuevas rehechas con `Date` (3, 4, 5 y 6 ago; 12 a 15 mar; 19, 20 y 21 nov de 2026). En misma-frase entró un
caso en que la frase hace lo que dice (`jarabe`), para que «la lectura literal» no sea siempre trampa, y en deícticos
un «aquí» sin lugar (`plaza`). **No pasaron por un lector en frío** (esta sesión no puede lanzar subagentes): los leyó
solo este auditor.

### «En el mundo» y datos reales

- Austin, conferencias William James en Harvard, 1955; libro de 1962: **cotejado** (Stanford Encyclopedia of
  Philosophy, «John Langshaw Austin»).
- Voyager, mensaje de Carter y su comienzo: cotejado por el primer auditor; **la firma, no verificada: se quitó**.
  (presidency.ucsb.edu no abre desde esta red.)
- Botella del Paula (12 jun 1886, hallada en enero de 2018), «vuestra merced» → «usted» (DPD) y Apolo 13 (13 abr
  1970, Swigert, más de 300 000 km, regreso a los cuatro días): cotejados por el primer auditor; **este auditor no pudo
  volver a verificarlos** (Guinness, RAE y NASA no están en su red). Los números del texto coinciden con lo que él anotó.

### Lo del primer informe, comprobado

Están en el árbol: Predice de la idea 1 con «Representantes · 5.º A, B, C y D»; `cuaderno`, `entrenador`, `radio` y
`perro` de la práctica; «Espérame», «El patio», «Cartel de la chacra» («…, en el pueblo»), «Ácora»; y del lector, «El
puente» de tú, la P16 del 31 de agosto, los dos «En el mundo» y la nota de Nayeli.

### Capturas

214 en `e18out/…/cap` (claro y oscuro, celular y 1280 de ancho: 8 momentos y 15 ejemplos por idea, glosario y
laboratorio) y 122 más después de corregir. Abiertas: en ancho claro, Predice y Juega de la idea 1, Juega y «Así se
resuelve» de la idea 2, ejemplo 15 de la idea 3 y el laboratorio; en oscuro, Juega de la idea 3 y ejemplo 12 de la
idea 1 (ancho), Mira de la idea 4, Predice de la idea 2, ejemplo 7 de la idea 2 y el laboratorio (celular). Nada
cortado, encimado ni ilegible.

### Reglas que propondría

| Regla | ¿Automática? |
| --- | --- |
| Una trampa no lleva «, si …» (un condicional puede ser verdadero). | Sí. |
| El nombre de un mensaje no repite el comienzo de su cuerpo. | Sí (ya está en la prueba de esta práctica). |
| «Hoy» sin fecha en un cartel a la vista se lee el día que vale: para preguntar «no se sabe», el mensaje tiene que estar fuera de su sitio. | No (criterio). |
| En una mesa de «lo mismo dicho a tres personas», lo que se llama «pedido» tiene que ser la parte que no cambia. | No. |

### Para Gerson (decidido por la sesión, revisa después)

- Los 16 mensajes nuevos de la práctica (tarjeta e18-tyc), sin lector en frío.
- La mesa «Quién habla y a quién» quedó con «el mismo asunto»; si se quiere que de verdad sea «el mismo pedido»,
  hay que reescribir sus tres versiones (la amiga y el grupo no pueden cambiar la fecha).
- Los códigos aproximados que dejó el primer informe.

Pruebas: `texto-y-contexto.test.js` 58/58 (4 nuevas, fallan con la versión anterior), `situacion-comunicativa` 45/45
(2 nuevas y 16 casos más), `teoria.test.js` de la unidad 1/1, validador con calidad 2 simulada: 0.

### Revisor a ciegas de los 16 mensajes nuevos (23 dic)

Un revisor independiente los leyó sin la clave: acertó los 16, clave única y fechas bien. Corregido lo que señaló:
`cuota` («Hasta el día después de leer el mensaje» era verdadero si se leía el viernes 20: ahora Bruno lo lee el domingo
22 y la trampa es «Hasta el lunes 23 de noviembre»; la trampa del jueves 19 abre con «Bien que quisiste fijar la
palabra»); `tia` («tiita», sin tilde); `cita` (la versión «le cuento que mi papá está mal» era un pedido indirecto
según la idea 4: ahora pide el horario; «dame una cita…, ¿ya?» pasa a la familia de la mezcla de registros, y «Doc…
Chau» abre con «Es cierto que pide lo mismo»); `lluvia` («junto a la puerta del patio»); `plaza` pasa a `libro` (el
papel aparece dentro de un libro usado; trampa «En la tienda donde Dany compró el libro»); `terminal` (el cuerpo dice
que lo pegó una empleada); `tarjeta` («ahijada Samanta»). El generador acepta un comienzo propio por trampa (cuarto
elemento). Medición repetida (azar 22 %): emisor-destinatario 15 a 27 %; deícticos 14 a 29 %; registro 13 a 31 %;
misma-frase 14 a 30 %. Pruebas: `situacion-comunicativa` 46/46 (una nueva, falla con la versión anterior).
