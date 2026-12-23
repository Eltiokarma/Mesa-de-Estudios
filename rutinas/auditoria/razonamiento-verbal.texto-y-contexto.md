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
