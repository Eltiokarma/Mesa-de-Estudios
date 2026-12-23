# Propuesta: «Texto y contexto» (`razonamiento-verbal.texto-y-contexto`)

22 dic 2026 · Etapa 18 del plan de calidad · Rama «Comprensión de lectura», la última, después de Textos discontinuos.
Encargo: `docs/metodo/unidad/etapa-delegada.md` y `docs/metodo/unidad/lecciones-e10-e11.md` (criterio delegado: nada
espera el visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Modelo de unidad terminada:
`textos-discontinuos` (etapa 17: documentos en `rv-soporte`, familias de trampas con su código, juez aparte en la
prueba), con `docs/etapa17/propuesta-razonamiento-verbal.md` como modelo de este documento.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (etapa delegada, lecciones,
reglas del validador, ideas, ejemplos, práctica), `docs/teoria.md` (4f, 4k y §5), la teoría anterior de la unidad
(v0.2.0, tres ideas), su ficha del catálogo, la plantilla `texto-contexto` (formato lectura), la investigación de ChatGPT
(`docs/investigacion/etapas-17-20/razonamiento-verbal.texto-y-contexto.md`, por verificar), `docs/datos/admision-unmsm.csv`
y las unidades vecinas con su mapa (Tipología textual, Cohesión y coherencia, Sentido contextual, Inferencias,
Extrapolación, Textos discontinuos).

**Lo que pregunta la admisión, en corto.**
- **San Marcos**: ninguna de sus preguntas clasificadas (2019-I a 2027-I) cae en esta unidad; las de «término en
  contexto» son de Sentido contextual y las de intención, de Inferencias. La ficha la pone en el tema 18 del temario.
- **UNI**: semana 16 («Texto y contexto: situación comunicativa, emisor y destinatario»). No hay examen de verbal de la
  UNI en el repo: la forma de las preguntas de nivel 3 (quién escribe, a quién se dirige, qué día es «mañana», qué hace
  la frase) es hipótesis, como en la etapa 14.
- **Errores**: RV49 (al pie de la letra, sin la situación), RV50 (se confunde al emisor o al destinatario con alguien
  mencionado) y RV51 (destinatario por el tema) ya están en `codigos.json`. La investigación propone TC-01 a TC-17, todos
  hipótesis salvo TC-10 y TC-11 (Cain y colaboradores, de comprensión general, no de esta unidad). Entran como códigos
  nuevos `RVH1` a `RVH9` (sección 8), con respaldo «hipótesis».

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Tres ideas (deícticos, emisor y destinatario, actos de habla) con `rv-texto`: un mensaje flotante y una lista de
  contexto, sin soporte reconocible (contrato, punto 1 de verbal). Sin misión, sin leyenda, sin ejemplos, sin «En el
  mundo», sin `simple` en el glosario.
- Colores fuera de la paleta de lectura del curso (verde `d` y carmín `h`).
- La idea 2 mezclaba dos cosas: a quién se dirige un mensaje y cómo cambia el trato con el destinatario.
- Código RVK1 anunciado como hipótesis propia: hoy RVK1 es de Cohesión y coherencia. Sale.
- La práctica era solo el banco de lectura (`plantillas/texto-contexto`), sin generador por idea.

## 1. Las ideas en orden

1. **Quién escribe y para quién** (`emisor-destinatario`, rehecha). El emisor es quien se hace cargo del mensaje (lo dice
   la firma); el destinatario, a quien se dirige (lo dicen el «Para», el saludo y a quién se le pide algo). Quien lo pega,
   lo lleva o lo reenvía no es el emisor; quien aparece nombrado o lo lee de paso no es el destinatario.
2. **Aquí, mañana y nosotros** (`deicticos`, rehecha). Los deícticos (yo, nosotros, aquí, hoy, mañana) se cuentan desde
   quien escribe, en la fecha y el lugar en que escribe; leerlo o reenviarlo después no los cambia, y sin esos datos no se
   pueden fijar.
3. **El trato cambia con quien lee** (`registro`, nueva). El saludo, el trato (usted o tú) y la despedida se ajustan al
   destinatario; lo que se pide no cambia. Por eso las marcas del trato dicen a quién se escribe.
4. **La misma frase, otra acción** (`misma-frase`, rehecha). Con una frase se hace algo (pedir, avisar, advertir, informar,
   invitar); qué hace depende de quién la dice, a quién y en qué situación, no solo de su forma.

Orden: la 2 usa a quien escribe (idea 1) para resolver «yo» y «nosotros»; la 3 usa al destinatario (idea 1); la 4 junta
todo lo de la situación. La versión anterior empezaba por los deícticos: se invierte porque «nosotros» se resuelve con el
emisor. La unidad pide Tipología textual (`situación` y `propósito` ya están en su glosario); no usa «referente»,
«anáfora» (Cohesión), «intención» (Inferencias) ni «acepción» (Sentido contextual) como términos.

Lo que la investigación proponía y no entra (ya lo enseñan las vecinas): la palabra polisémica (Sentido contextual), la
anáfora y el referente (Cohesión y coherencia), concluir sin inventar (Inferencias) y aplicar a un caso nuevo
(Extrapolación).

## 2. La primera pantalla de cada idea («Lee»)

Una figura con el documento del juego en su soporte (`rv-soporte`: celular, puerta, cuaderno) y dos tarjetas: qué es la
idea en una frase y qué mirar al jugar. Ninguna adelanta la respuesta de «Predice» (lo comprueba la prueba propia).

## 3. La misión de «Juega»

- Idea 1, el chat de 5.º B: Ana, la delegada, reenvía un mensaje de la tutora a los padres. Se elige a una persona y la
  lectura dice qué papel tiene y qué línea lo muestra. Misión: averiguar quién escribió el mensaje que Ana reenvió.
- Idea 2, un papel en la puerta de la junta de regantes, firmado y fechado («Hoy no atendemos. Volvemos mañana…»). Se
  elige un deíctico y si se ve o no la firma; la lectura dice qué fija la palabra. Misión: averiguar qué día vuelve a
  atender la oficina.
- Idea 3, la solicitud de Mateo para salir temprano el viernes, para la directora. Se eligen saludo, trato y despedida.
  Misión: dejarla adecuada para la directora (las tres marcas formales); lo que se pide no cambia nunca.
- Idea 4, la frase «Ya son las diez de la noche» en cuatro situaciones. Se elige la situación; la lectura dice qué hace la
  frase ahí. Misión: la situación en que la frase solo informa la hora.

## 4. La predicción de cada idea (sin Datos)

1. Chat «Delegados de aula · 2026», mensaje de la Dirección del colegio, sin saludo: «Recojan hoy, en la dirección, las
   fichas del paseo a Sillustani. Repártanlas a sus compañeros antes del viernes». ¿A quién le pide algo este mensaje? Los
   compañeros aparecen nombrados y recibirán las fichas, pero no son los destinatarios; la respuesta sale del chat donde
   está el mensaje y del pedido, no de copiar una línea (cambio del 22 dic, a pedido de la sesión). El juego nunca tuvo un destinatario que pasa el encargo a otros.
2. Luis reenvía el 16 de mayo un mensaje que Rosa escribió el 14: «Mañana recojo mi mochila en el taller». ¿Qué día piensa
   ir Rosa? El juego nunca leyó un mensaje en otra fecha.
3. Nota en la agenda, sin nombre del destinatario: «Buenos días. Le escribo porque Joaquín faltó ayer… ¿Podría usted
   indicarle las tareas que dejó en clase?». ¿A quién se dirige? El juego iba del destinatario a las marcas; aquí, de las
   marcas al destinatario.
4. Un cliente con su plato de papas sin sal le dice al mozo «¿Tiene sal?»: ¿qué hace con esa frase? El juego usó una
   frase que afirma; aquí la forma es de pregunta.

## 5. Qué es «dato» en esta unidad y qué no se da

El mensaje en su soporte es el dato. Los Datos de cada ejercicio dan las definiciones de la idea (emisor, destinatario y
qué los marca; deíctico, fecha del mensaje; registro y trato; acto de habla) y, en la idea 2, el calendario que hace
falta («mayo tiene 31 días»), nunca la respuesta, el paso ni consejos. Predice va sin Datos.

## 6. Colores y símbolos

Solo la paleta de lectura: la evidencia (la firma, el saludo, la fecha, la situación), turquesa `i`; lo que engaña,
naranja `o`; lo que se resuelve (el papel, la fecha, la acción), violeta `f`. En la idea 2 el deíctico va en naranja a
trazos (lo que se prueba) y lo que fija, en violeta. Sin verde ni carmín. `letras: {}`. Todos los mensajes son de
personas e instituciones ficticias; ningún aviso público lleva nombre y apellido de una persona real.

## 7. Ejemplos resueltos (15 por idea)

Sesenta preguntas sobre mensajes propios del Perú y de Puno (Juliaca, Puno, Lampa, Ayaviri, Juli, Capachica, Ácora), en
tres niveles: 1, juzgar una lectura (sí o no y por qué); 2, tres alternativas con «La trampa»; 3, la hoja del simulacro
con cinco alternativas. Cada alternativa incorrecta dice por qué falla contra el mensaje. La letra correcta se reparte.
Las fechas de la idea 2 las calcula el código y la prueba las rehace con `Date`.

## 8. Práctica, códigos y datos del mundo

- **Plantilla nueva `plantillas/situacion-comunicativa/`** (formato predicciones). Dieciséis mensajes (cuatro por idea,
  ninguno de la teoría), dos tipos por idea (nivel 2 y examen), cuatro trampas por mensaje con su familia y su código.
  Papel de 8 problemas con `datos`. La plantilla vieja `texto-contexto` (lectura) sigue en la ficha y pasa a «Más mesas
  del tema» con `"rehacer": true`.
- **Códigos nuevos** (hipótesis, de la investigación): RVH1 (por emisor, quien pega, lleva o reenvía), RVH2 (por
  destinatario, cualquiera que pueda leerlo), RVH3 (emisor y destinatario cambiados), RVH4 (deíctico contado desde quien
  lee), RVH5 (deíctico fijado con un dato que el mensaje no da), RVH6 (un día de más o de menos), RVH7 (cambiar el
  registro cambia lo que se pide), RVH8 (registro juzgado por el tema y no por el trato), RVH9 (registro juzgado por
  una sola marca, sin ver si las demás calzan con quien lee). Van como filas del informe
  `docs/investigacion/razonamiento-verbal-ideas-erroneas.md` (sección «Texto y contexto»), de donde
  `herramientas/codigos-verbal.js` arma `codigos.json` (se le sumó la letra H). Se usan además RV49, RV50,
  RV51, RV34, RV7 y RV8.
- **En el mundo** (cotejado por búsqueda; la red de la sesión no abre todo): idea 1, el disco de oro de las Voyager
  (1977): lo firma el presidente Carter y va para quien lo encuentre (NASA); idea 2, la botella del barco Paula, echada
  al mar el 12 de junio de 1886 y hallada en 2018 en Wedge Island, Australia (Museo de Australia Occidental, Guinness);
  idea 3, «usted» viene de «vuestra merced» (RAE, Diccionario panhispánico de dudas); idea 4, «Houston, we've had a
  problem» (Apolo 13, 1970): una frase que informa en pasado y avisa de una emergencia (NASA, Apollo Flight Journal).
- **Historia:** Austin, «Cómo hacer cosas con palabras» (conferencias de Harvard de 1955, libro de 1962).
- **Laboratorio:** no se toca (encargo de la etapa 18): quedan sus tres mesas y sus ids (`calendario`, `deicticos`,
  `emisor-destinatario`), con su código de antes. `emisor-destinatario` practica el trato: en `laboratorioIdeas` pasa a
  la idea `registro` además de la suya.
- **Prueba del curso:** razonamiento verbal no tiene prueba en `catalogo/pruebas/`: no se crean ítems (como en la etapa
  17).

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, medido en palabras y en letras.
- «No se puede saber» es correcta en algunos ejercicios (idea 2, sin fecha) y trampa en otros.
- El glosario no trae la respuesta de ninguna predicción (ni los delegados, ni el 15 de mayo, ni la profesora, ni el
  pedido de sal).
- Ningún `siFuera` lleva dos «pero»; cada uno empieza por lo que el alumno pensó bien.
- Las fechas no van en igualdades con números: «mañana: 15 de mayo», con dos puntos.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, una nueva (`registro`), y otro orden.** La idea 2 vieja se parte: a quién se dirige un mensaje queda en
   `emisor-destinatario` (ahora la primera) y el trato pasa a `registro`. Los deícticos van segundos porque «nosotros» se
   resuelve con el emisor. Las tres de antes conservan su id con otra Predice. Descartado: cinco ideas como la
   investigación (polisemia, referencias, inferencias y extrapolación ya tienen unidad propia).
2. **`requiere` pasa a Tipología textual.** Usa `situación` y `propósito` de su glosario sin volver a explicarlos. Antes
   no pedía nada. Descartado: definir otra vez «situación» (el glosario es uno por curso).
3. **Nueve códigos nuevos `RVH1` a `RVH9`, todos hipótesis.** La investigación no trae estudios de estos errores en
   postulantes. La hipótesis RVK1 de la versión anterior choca con el RVK1 de Cohesión: sale.
4. **El laboratorio no se toca** (encargo de la etapa 18). Sus mesas siguen con `rv-texto` y la paleta vieja; rehacerlas
   queda para la cuenta que lleva el laboratorio.
5. **Plantilla nueva `situacion-comunicativa`** en vez de rehacer el banco de lectura; `texto-contexto` queda con
   `"rehacer": true`.
6. **«En el mundo» verificado solo por búsqueda** (NASA, Guinness y prensa sobre la botella del Paula, RAE): hay que verlo
   en la fuente primaria antes de `calidad: 2`.

## Avance (hecho en esta etapa)

Las tres ideas de antes conservan su id con otra Predice y se suma `registro`. El bloque va en `REHECHAS_E6` de
`nucleo/avance.js`, con su caso en `nucleo/avance.test.js` (ajuste del 22 dic: ya no queda para la cuenta B):

```js
    { u: 'razonamiento-verbal.texto-y-contexto', p: 'prediccionTYC', e: 'estudiadaTYC',
      cambian: ['deicticos', 'emisor-destinatario', 'misma-frase'], antes: ['deicticos', 'emisor-destinatario', 'misma-frase'] },
```
