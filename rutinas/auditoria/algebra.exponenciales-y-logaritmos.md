# Auditoría de contenido: «Exponenciales y logaritmos» (algebra.exponenciales-y-logaritmos)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`5-auditor.md` y de la tanda B2), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del
constructor: `docs/tanda-b2/propuesta-algebra.md`. Lector en frío: `rutinas/frio/algebra.exponenciales-y-logaritmos.md`.

**Veredicto: pasa a calidad 2: sí** (una grave y nueve medias, todas corregidas y con prueba).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno, con la cuenta rehecha a mano: respuesta, letra y el valor de cada distractor de
  los 30 de nivel 3. Sin errores de cuenta. La letra correcta está repartida (cada idea usa A, B, C, D y E una vez).
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (2 400 casos, los 24 tipos), con un script propio
  que no usa el código de la unidad: lee el texto que ve el alumno con un analizador de expresiones aparte (potencias,
  log de cualquier base, ln, raíces), evalúa «¿cuánto vale…?», busca raíces por barrido y bisección, y decide dominios
  e inecuaciones punto por punto en una grilla. La marcada es la única opción que cumple, ninguna se repite y la
  respuesta de «Así se resuelve» es la de su caso: 0 fallas.
- Las 6 Predice (con cada «si fuera»), las 6 misiones, los pasos de Mira, las reglas con su caso y las 6 preguntas de
  «En el mundo».
- Práctica `plantillas/exponenciales-practica/`: 400 semillas por idea (2 400 problemas, los 18 tipos) con otro script
  propio que lee el enunciado (las cifras de una potencia, con enteros exactos y sin el logaritmo aproximado): la
  marcada es la única que cumple, 0 fallas de cuenta. Los 8 problemas de papel, a mano, y los 10 + 10 de
  `exponenciales-logaritmos` y `funciones-dominio-rango`: sin errores.
- Validador simulando `calidad: 2` (60 semillas): 0 problemas. Pruebas de la unidad, la pieza y las tres plantillas.
- Avance (lección 13 de `etapa-delegada.md`): las seis ideas conservan su `id` y las seis Predice son las mismas de
  `b18a2c3` (pregunta, ids y texto de cada opción, comparados con un script). No se sumaron ideas. **No hace falta
  bloque en `nucleo/avance.js`**, y no se agregó.
- Laboratorio: las cuatro mesas (`pasos-3d`, `base-libre`, `carrera`, `inecuacion`) conservan id, controles, retos y
  casos guardados; contra `b18a2c3` solo cambian colores (`c-d` → `c-f`, curvas de comparación en tinta) y tres textos
  que nombraban un color. `nucleo/exponencial3d.js` y la pieza 3D, sin diferencias.
- Fuentes de «En el mundo»: abiertas las seis (tabla abajo).
- Tema oscuro y pantalla ancha: ver «Tema oscuro y pantalla ancha».

## Fuentes de «En el mundo» (abiertas el 23 dic 2026)
| Idea | Dato | URL | Abierta | Veredicto |
|---|---|---|---|---|
| exponencial | La PCR repite el ciclo 30 o 40 veces y pasa de mil millones de copias; sirve para detectar virus | https://www.genome.gov/about-genomics/fact-sheets/Polymerase-Chain-Reaction-Fact-Sheet | sí | Confirmado («repeated as many as 30 or 40 times, leading to more than one billion exact copies»; «detection of bacteria or viruses»). 2³⁰ ≈ 1 074 millones |
| logaritmo | Cada punto entero de magnitud es una onda 10 veces más alta en el registro | https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity | sí | Confirmado («each whole number increase in magnitude represents a tenfold increase in measured amplitude as measured on a seismogram») |
| numero-e | Google declaró 2 718 281 828 dólares como monto máximo en abril de 2004 | https://www.sec.gov/Archives/edgar/data/1288776/000119312504073639/ds1.htm | sí (con WebFetch; `curl` recibe el aviso de «herramienta automática») | Confirmado: presentado el 29 de abril de 2004; «Proposed Maximum Aggregate Offering Price: $2,718,281,828» |
| logaritmica | Un laboratorio de Microsoft midió unos −20 decibeles y entró a los Guinness en 2015 | https://www.guinnessworldrecords.com/news/2015/10/microsoft-lab-sets-new-record-for-the-worlds-quietest-place-399444 | sí | Confirmado («-20.35 dBA», Redmond, EE. UU., nota del 2 oct 2015) |
| ecuaciones | La cafeína se reduce a la mitad en unas 5 horas; en unas personas tarda bastante menos y en otras casi el doble | https://pmc.ncbi.nlm.nih.gov/articles/PMC10930107/ | sí, por Europe PMC (texto completo del mismo artículo; la página de PMC pide verificación de navegador) | Confirmado («about 5 hours… may range between 1.5 and 9.5 hours») |
| inecuaciones (antes) | Norma de jugos de EE. UU.: bajada de 5 log | https://www.law.cornell.edu/cfr/text/21/120.24 | sí | Confirmado, pero el texto decía «los microbios más peligrosos» y la norma dice el más resistente de los que enferman. Apropiada para menores. **Se cambió por una norma peruana** |
| inecuaciones (ahora) | En el Perú, el agua para consumo humano debe tener pH de 6,5 a 8,5 | https://app.inr.gob.pe/cajaherramientas/download/52581 (edición del Minsa, 2011, del D. S. N.° 031-2010-SA) | sí | Confirmado: anexo II, «pH · Valor de pH · 6,5 a 8,5». La norma figura como vigente en sinia.minam.gob.pe |

Ninguna fuente quedó sin comprobar.

## Graves (corregida)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| G1 | Idea 1, La regla | «La salida siempre es positiva: con exponentes muy negativos se acerca a 0», justo después de hablar de las bases entre 0 y 1. Con base 1/2 es al revés: el alumno aprende algo falso (lector en frío, punto 1) | «se acerca a 0 hacia el lado donde la curva baja, pero no llega» (vale para las dos bases; regla de 58 palabras) |

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Ideas 1, 4 y 5, lectura de «Juega» | Dos igualdades unidas con « · »: «2¹ = 2 · log₂ 2 = 1» y «2ˣ = 4 · x = log₂ 4 = 2» se leen como productos falsos (lector, 2 y 3) | «2¹ = 2, así que log₂ 2 = 1»; «2ˣ = 4 cuando x = log₂ 4 = 2»; «2² = 4; el paso siguiente: × 2» |
| M2 | Idea 4, «Juega» y La regla | Los ejes medían distinto (12 por 12 unidades en un plano de 254 × 170 px): la recta y = x no quedaba a 45° y el reflejo no se veía. La regla habla del reflejo y de «estas curvas», y dibujaba una sola, sin base ni recta (lector, 6 y 8) | Ventana [−3; 9] × [−3; 5], misma escala en los dos ejes. La regla dibuja y = x, 2ˣ y log₂ x, rotuladas |
| M3 | Idea 4, «Juega» y Mira | Pedía mover «el punto lleno» y los dos son huecos; en Mira, «lo de adentro» sin la función escrita (lector, 5 y 7) | «el punto de la curva llena»; el paso 1 de Mira empieza con «La función es y = log₂ (x − 3)» |
| M4 | Idea 4, Lee | En las ideas 1 a 3 el naranja es el exponente y el turquesa el número; aquí x (el número) es naranja e y (el exponente), turquesa, sin aviso (lector, 4). Es la decisión 4 del constructor: el color sigue a la letra | Se conserva la decisión y la tarjeta 2 lo dice: «Desde aquí cada color sigue a su letra: naranja para x, turquesa para y» (Gerson revisa) |
| M5 | Idea 6, «Juega» | La misión pedía una altura («Pon la recta a la altura 1/3») y el control se llama «borde» y mueve x (lector, 9) | Consigna: «mueve el borde: la recta sube o baja con él»; misión: «Mueve el borde hasta que la recta quede a la altura 1/3» |
| M6 | Idea 2, Lee y ejemplo 3 (pieza `alg-exponencial`) | La «torta» era una caja con ocho rectángulos: no se reconocía (lector, 10; lección 9) | Torta redonda vista desde arriba, en su bandeja, con n cortes desde el centro. Sigue marcada como dibujo de prueba |
| M7 | Idea 3, «En el mundo» | El párrafo decía «con la coma corrida nueve lugares», que es la respuesta de la pregunta (lector, 11) | «Son las diez primeras cifras del número e, que empieza 2,718281828, escritas sin la coma» |
| M8 | Idea 6, «En el mundo» | Norma de EE. UU., con una imprecisión («los más peligrosos»). Primero lo peruano (lección 19) | pH del agua potable del Perú, entre 6,5 y 8,5, como (1/10)ⁿ ≤ (1/10)^6,5 ⇒ n ≥ 6,5. Pregunta propia: pH 5 no cumple |
| M9 | Práctica, tipo `porciento` y papel p1 | Una alternativa daba un precio negativo o nulo (S/ −4000), que se descarta sin leer; y la cuenta lineal quedaba a menos del 2 % de la correcta (S/ 9600 contra S/ 9680). `dos-anios` ofrecía depósitos al 60 % y al 100 % anual (lecciones 6, 13 y 15) | El generador descarta esos casos; tasas de 10, 20 y 40 %; p1 de papel rehecho (S/ 5000, 20 %, 3 años: S/ 2560). Caso guardado de `dos-anios` recalculado (S/ 2073,6) |

## Menores
- Corregidas: en la idea 1, el punto violeta (1; b) no tenía rótulo (lector, 15); la voz de Mira de las ideas 1 y 3
  mandaba mirar una columna que en el paso 1 está vacía (16); la idea 3 mostraba el año partido en dos junto a la
  tarjeta que habla de × 1,1 (12: ahora la tarjeta 1 lleva un año de una sola parte); r no decía que va como decimal
  (13: «Vale si» y el dato de los ejemplos); la voz de «Ahora tú» de la idea 3 (14); en el ejemplo 14 de la idea 1,
  «A gramos» chocaba con la alternativa A (18: ahora son 50 gramos); en el ejemplo 14 de la idea 5 la x pasaba de
  naranja a violeta en la respuesta (20); la última frase del «Vale si» de la idea 6.
- Sin cambio, con su razón: los ejemplos 3 de las ideas 1, 5 y 6 y el de las máquinas (lector, 19) son de nivel 1 y
  piden reconocer la regla del recuadro; suben en los siguientes. El paso 4 de Mira de la idea 1 (17) dice «× 2, 4
  veces», que no contradice el factor fijo. La fuente del sismo se llama «magnitud y energía» porque así se titula la
  página.
- Para Gerson: la PCR ya se quitó una vez de Binomio de Newton por forzada (29 nov); aquí duplicar es el hecho mismo,
  pero es biología molecular. Las tasas de 20 % y 40 % anual de la idea 3 no son de un banco (la unidad de Interés
  también las usa). «Asíntota» en el glosario: «sin llegar a tocarla» vale para estas curvas, no para todas.

## Tema oscuro y pantalla ancha
Capturas propias en tema oscuro, a 390 px y a 1280 px (136): los 8 momentos de las 6 ideas, 3 ejemplos por idea (3, 8 y
14), el glosario y el laboratorio. Las cuatro mesas del laboratorio, en oscuro, en computadora y celular: la mesa 3D
`pasos-3d` con sus cuatro lugares (papel, tablero, pelota, café) y girada, y `base-libre`, `carrera` e `inecuacion`.
Sin errores de página. Nada se encima ni se pierde sobre el fondo oscuro; en pantalla ancha el dibujo queda al lado del
texto y nada se corta. Una sola falla, de la unidad y corregida: en La regla de la idea 4 los rótulos «2ˣ» y «y = x»
quedaban pegados («2ˣ y = x»); «2ˣ» pasó al lado izquierdo de su curva (recapturado en celular oscuro). Fallas de
`app/`: ninguna vista.

Sin mirar (se cortó por presupuesto): `herramientas/ecuaciones-ancho.js` a 390 px no llegó a terminar; la regla
corregida de la idea 4 no se recapturó en pantalla ancha; las tres mesas del laboratorio que vienen de «Juega»
(`laboratorioIdeas`) se vieron como momento, no dentro del laboratorio; la práctica nueva no se abrió en pantalla (se
revisó por texto y cuentas); el tema claro solo se vio en celular (capturas del lector), no en pantalla ancha.

## Lo que está bien y hay que copiar al molde
- Las seis Predice conservadas con sus ids: el avance no necesita migración.
- Cada «si fuera» y cada distractor dicen el valor que sale del error («así sale 260»).
- «Así se resuelve» cierra con un paso de sentido («Sale más que sumando siempre 8, que daría 24»).
- La prueba propia rehace las cuentas leyendo el enunciado, no los parámetros.

## Reglas que faltan en el contrato o el validador
| Regla | ¿Automática? |
|---|---|
| Ninguna lectura de «Juega» une dos igualdades con « · » | Sí: patrón «= … · … =» en la lectura evaluada en varios estados |
| Una afirmación de la regla sobre «exponentes negativos» o «a la izquierda» vale para todas las bases que la regla admite | No (lectura); sí se puede probar con una base de cada lado |
| Si el texto habla de reflejo en y = x, los dos ejes miden lo mismo en píxeles | Sí: |X(1) − X(0)| contra |Y(1) − Y(0)| de la pieza «ejes» |
| En una alternativa de dinero, cantidad o tiempo no hay valores negativos ni nulos | Sí, por tipo de magnitud |
| El párrafo de «En el mundo» no trae el número que pide su pregunta | Parcial: buscar la correcta, o su numeral en palabras, en los párrafos |

## Correcciones (23 dic)
Todo lo de las tablas quedó corregido en la misma pasada, cada cosa con su prueba (fallan con la versión anterior):
cinco pruebas «auditoría: …» en `contenido/teoria/algebra/exponenciales-y-logaritmos.test.js`, la de la torta en
`nucleo/kit/piezas/alg-exponencial.test.js` y «auditoría: precios positivos, distractores separados y tasas creíbles»
en `plantillas/exponenciales-practica/generador.test.js`. Decidido por la sesión, Gerson revisa después: el cambio de
la norma de jugos por el pH del agua (M8), mantener «el color sigue a la letra» con aviso (M4) y la torta redonda (M6).
No se tocó `app/`, `nucleo/avance.js` ni `app/sw.js`. Falta `npm run catalogo` al integrar (cambió un `papel.json`).
