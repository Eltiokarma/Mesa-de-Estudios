# Propuesta de ideas: Inducción electromagnética

Unidad: `fisica.induccion-electromagnetica`. Curso: Física. Etapa 19 (parte 2, cuenta A). Fecha: 23 de diciembre de 2026.
Método delegado (`docs/metodo/unidad/etapa-delegada.md`, `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa
después. Modelo: `docs/etapa17/propuesta-fisica.md` (Campo y fuerza magnética, la unidad anterior de la rama).

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson.

## 0. Diagnóstico y alcance

La unidad publicada (0.1.0, 14 nov, sin `calidad: 2`) tiene seis ideas, una por tema del catálogo (`flujo`, `faraday`,
`lenz`, `barra-movil`, `generador`, `transformador`), pero le falta casi todo el contrato: sin «Lee», misión, leyenda,
`aprendizaje`, `actividad`, ejemplos, «Así se resuelve», «En el mundo», `datos` ni `letras`; el glosario no trae `simple`
ni tres ejemplos. Defectos que se arrastran: Φ verde junto a ε carmín en la misma fórmula (el par que el molde §5b
prohíbe); el signo menos de Faraday en la idea 2, antes de Lenz; la Predice del transformador (la pila) y las de las ideas
2, 3 y 4 (imán quieto, imán que se aleja, barra que se detiene) las muestra hoy la mesa 3D «Donde nace la corriente»
(`donde-nace-3d`), que no se toca; la lectura del generador da el valor eficaz antes de predecirlo; la misión del
transformador era la misma que un reto de la mesa 3D; el glosario decía «311 V → 220 V», la respuesta de la Predice 5.

**Qué preguntan.** San Marcos 2021 #83 (anillo aislante y anillo cortado: sin circuito conductor cerrado no hay
corriente). UNI 2011-2, tercera prueba #12 (espira que entra, queda y sale de una región con campo: flujo y sentido por
tramos). CEPRE-UNI (sílabo, semana 18): Faraday, Lenz, generador, valores eficaces, transformador. El banco Cuzcano tiene
unas 87 fichas (transformador 16, flujo 15, Faraday 14, alterna 14, Lenz 11): inspiran tipos, no se copian.

**Investigación de ChatGPT** (`docs/investigacion/etapas-17-20/fisica.induccion-electromagnetica.md`, por verificar). Se
toma: el orden de las seis ideas; Faraday en magnitud en la idea 2 y el signo en la idea 3; la normal con su ángulo; las
reservas de Predice de las ideas 3 y 6 (campo que entra y baja; elevador con carga: corriente a la mitad); los errores
IM-01 a IM-18 como códigos de hipótesis o de segunda mano; la línea eléctrica de Puno como dato del mundo. Se descarta:
la Predice de la idea 4 (espira rígida que se traslada: la mesa 3D la muestra con «Espira que cruza»), la de la idea 2
(imán quieto: la muestra la mesa) y la de la idea 5 (fem nula con flujo máximo: la muestra un reto de la mesa); el enlace
total Λ (no sale en la muestra y suma una letra); dΦ/dt (no hay cálculo). Los datos de San Gabán de la ficha de CESEL no se
pudieron abrir (la red de la sesión no llega a cesel.com.pe): se usa la línea Azángaro–Juliaca–Puno de Red Eléctrica.

**Alcance.** Seis ideas con sus seis ids (el laboratorio las nombra); cinco con otra Predice y la del generador con la
misma pregunta y las mismas opciones. Migración del avance en `nucleo/avance.js` (entrada propia en la lista de unidades
rehechas, marcas `prediccionIEM` y `estudiadaIEM`): las predicciones viejas sin huella de las cinco se vuelven a
preguntar, una vez; no se suman ni se quitan ideas, y quien terminó las seis conserva «Ya la estudié».

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `flujo` | Flujo magnético | El flujo es B por el área que la espira le muestra al campo, A cos θ, con θ medido desde la normal. |
| 2 | `faraday` | Ley de Faraday | La fem sale del ritmo con que cambia el flujo: N por ΔΦ entre Δt; un flujo grande y quieto no da nada. |
| 3 | `lenz` | Ley de Lenz | La corriente inducida crea un campo contra el cambio del flujo: si el flujo baja, su campo acompaña al de afuera. |
| 4 | `barra-movil` | Barra en movimiento | La barra barre área: ε = B ℓ v, I = ε / R, y la corriente la frena con F = B I ℓ: hay que empujarla. |
| 5 | `generador` | Generador y valor eficaz | Una bobina que gira da una fem senoidal de pico N B A ω; su eficaz es el pico entre √2. |
| 6 | `transformador` | Transformador | Con alterna, el voltaje sigue a las vueltas y la potencia se conserva: si el voltaje sube, la corriente baja. |

`requiere`: `fisica.magnetismo` (y por su cadena, corriente y circuitos). Ninguna idea usa algo posterior: la 2 usa el
flujo de la 1; la 3, el cambio de flujo de la 2 y la mano derecha de Magnetismo; la 4, Faraday, Lenz y F = B I L de
Magnetismo (dicha en Datos); la 5, Faraday y el seno; la 6, el flujo que cambia, el valor eficaz de la 5 y P = V I de
Circuitos (en Datos).

## 2. Primera pantalla y objeto

| Idea | Objeto (primera tarjeta de «Lee» y juego) | Pieza |
| --- | --- | --- |
| 1 | Una espira de alambre vista de canto entre los polos de un imán grande, con su normal y su sombra | `flechas` (la del juego de siempre) |
| 2 | Un imán que entra en una bobina conectada a un voltímetro; en el juego, la gráfica del flujo de esa bobina | `fis-iman` y `ejes` |
| 3 | Una espira de cobre de frente, delante de un electroimán cuyo campo entra en la pantalla | `fis-iman` |
| 4 | Dos rieles con un foco y una barra que se desliza | `fis-espira` (modo barra) |
| 5 | Una bobina con manivela entre dos imanes; en el juego, su fem contra el tiempo | `fis-iman` y `ejes` |
| 6 | Un núcleo de hierro con dos bobinas | `fis-espira` (modo transformador) |

Dibujos de prueba (data-prueba): el electroimán, la manivela y el voltímetro de `fis-iman` (pieza de Magnetismo, que se
usa sin tocar).

## 3. Misiones

| Idea | Misión (el motor la comprueba) |
| --- | --- |
| 1 | Haz que ninguna línea de B cruce la espira, sin apagar el campo (θ = 90°). |
| 2 | Logra una fem de 125 V mientras el flujo sube (1 Wb en 0,4 s, con 50 vueltas: única). |
| 3 | Con el campo saliendo de la pantalla y subiendo, elige la corriente que aparece de verdad (horaria). |
| 4 | Logra una fem de 1,2 V (B v = 2,4: dos maneras). |
| 5 | Haz que el pico de la fem pase de 20 V. |
| 6 | Haz que salgan 55 V (400 vueltas en el primario y 100 en el secundario: única). |

Ninguna se cumple al abrir ni con un control animado (se quitaron los `auto` de θ y de Ns).

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Una espira con su plano a 30° de las líneas del campo: ¿cuánto flujo tiene, comparado con el que tendría de frente? | la mitad | unos 0,87 (IM-07: el coseno del ángulo con el plano), el mismo (IM-08), nada (FL-FRENTE) |
| 2 | Bobinas de 100 vueltas: en A el flujo sube de 0,1 a 0,3 Wb en 0,1 s; en B, de 0,8 a 1,2 Wb en 1 s. ¿Cuál marca más fem? | A | B porque tiene más flujo (MG10, IM-15), B porque cambia más (FA-SIN-T, IM-09), igual (FA-IGUAL) |
| 3 | El campo del electroimán entra en la pantalla y baja. ¿Cómo circula la corriente en la espira? | horaria: su campo entra | antihoraria contra el campo (IM-06, MG9), ninguna (IM-05), antihoraria con la mano al revés (IM-04) |
| 4 | La barra corre y el foco brilla; se suelta sin rozamiento. ¿Qué le pasa? | va frenando | sigue igual (IM-12), acelera (BA-EMPUJA, del motor), se detiene en seco (BA-SECO) |
| 5 | La toma va de +311 V a −311 V y vuelve, sesenta veces por segundo. ¿Qué voltaje continuo calentaría igual una terma? | unos 220 V | 0 V (AC-PROMEDIO, IM-14), unos 155 V (AC-MITAD), 311 V (AC-PICO, IM-13) |
| 6 | Un transformador ideal sube 220 V a 440 V para una terma. ¿Cómo es la corriente del secundario? | la mitad | el doble (TR-CORRIENTE, IM-16), la misma (TR-IGUAL), cero (MG7) |

La mesa `donde-nace-3d` muestra el imán quieto, el imán que se aleja (atrae), la varilla detenida y la pila: ninguno es ya
una Predice. La mesa `espira-sombra-3d` invita con «poca área de frente o mucha inclinada», que era la Predice 1 de la
primera versión de esta propuesta (dos espiras con el mismo flujo): por eso la Predice 1 pasó al plano a 30°.
MG7 a MG10 tienen respaldo en `docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md`; los IM-* son
de la investigación de ChatGPT (documentados de segunda mano o hipótesis); los demás, hipótesis de diseño.

## 5. Letras, convenciones y colores

**Letras** (campo `letras`): B el campo magnético (T); A el área (m²); θ el ángulo entre B y la normal n; Φ el flujo por
vuelta (Wb); N las vueltas (los polos se escriben «norte» y «sur»); t el tiempo, ΔΦ y Δt los cambios (final menos inicial);
ε la fem (V); I la corriente; R la resistencia; ℓ el largo de la barra; v su rapidez; F la fuerza magnética sobre la barra;
P la potencia; f las vueltas por segundo (Hz); ω la rapidez angular (rad/s); ε_máx el pico y ε_ef el eficaz (lo mismo con
I); V_p, V_s, N_p, N_s, I_p, I_s del primario y del secundario. Convenciones: ⊙ sale de la pantalla y ⊗ entra; horario y
antihorario, mirando la pantalla; mano derecha con el pulgar en el campo de la espira (los dedos dan el giro de la
corriente), la misma de Magnetismo.

**Colores** (un color por magnitud, molde §5b; prueba en la unidad): ε y los voltajes V naranja (c-o, como en Corriente y
circuitos); Φ violeta (c-f: lo nuevo de la unidad y lo que se pide en la idea 1); B turquesa (c-i, como en Magnetismo);
θ carmín (c-h). N, A, t, I, R, ℓ, v, F, P, f y ω en tinta. Sin verde (iría junto a ε naranja o θ carmín). La v de la barra
queda en tinta porque va junto a ε naranja en ε = B ℓ v (en Magnetismo es naranja).

## 6. Ejemplos y práctica

15 ejemplos por idea (5 + 5 + 5), con cuentas rehechas aparte en `induccion-electromagnetica.test.js`. Práctica nueva
`fis-induccion` (formato «predicciones», `TIPOS_POR_IDEA`, tres tipos por idea del nivel 1 al 3, casos y papel):
flujo (flujo, ángulo con el plano, cambio de flujo); Faraday (fem media, campo que cambia en una bobina, corriente);
Lenz (sentido con el campo, imán que se acerca o se aleja, espira que cruza una región); barra (fem, corriente, fuerza para
mantenerla); generador (eficaz, pico con N B A ω, corriente eficaz); transformador (voltaje, corriente, vueltas). La escena
vieja `induccion` y la práctica `induccion-flujo` quedan con `"rehacer": true` (a «Más mesas del tema»). Dos ítems de
reserva para la prueba del curso (`iem-01`, `iem-02`), con su verificación en `catalogo/pruebas/verificar.js`.

## 7. Datos del mundo («En el mundo»)

| Idea | Hecho | Fuente cotejada (WebSearch, 23 dic) |
| --- | --- | --- |
| 1 | Los cargadores inalámbricos Qi2 traen imanes para centrar el celular sobre la bobina | Wireless Power Consortium, estándar Qi2 (2023) |
| 2 | La pastilla de una guitarra eléctrica: la cuerda de acero cambia el flujo de su bobina; una de nailon no sirve | Sweetwater y StewMac, guías de pastillas (cotejado el 23 dic, cierre) |
| 3 | El tren de levitación de Japón (603 km/h, 2015) flota sobre corrientes inducidas; lento, va sobre ruedas | Guinness World Records; Wikipedia, «SCMaglev» (cotejado el 23 dic, cierre) |
| 4 | El cable del satélite TSS-1R (1996), de 19,7 km, daba unos 3500 V al cruzar el campo de la Tierra | NASA (NSSDC), informe del TSS-1R; ESA (cotejado el 23 dic, cierre) |
| 5 | El Perú usa alterna de 60 Hz y Bolivia, de 50 Hz | World Standards; V. Smil, IEEE Spectrum (2021) (cotejado el 23 dic, cierre) |
| 6 | La línea Azángaro–Juliaca–Puno lleva la energía a 220 kV por 115 km | Red Eléctrica, nota de prensa de junio de 2018 |

> **Segunda auditoría (23 dic):** esta tabla quedó como registro. Los hechos y las fuentes que hoy trae la unidad están en
> `rutinas/auditoria/fisica.induccion-electromagnetica.md`, fila S4: solo lo leído en arXiv y archive.org.

## 8. Orden con otras unidades

Viene después de Campo y fuerza magnética (B, mano derecha, F = B I L, el solenoide). La sigue Ondas electromagnéticas
(no se adelanta nada de ella). No repite hechos de Magnetismo (Huancayo, resonador, auroras, parlante).

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco Predice nuevas.** Las de las ideas 2, 3, 4 y 6 las mostraba la mesa 3D «Donde nace la corriente», y la 1 (en
   las dos versiones: la vieja y la de dos espiras con el mismo flujo) la adelantaba la invitación de la mesa
   `espira-sombra-3d`; ahora es «plano a 30° → la mitad». La 5 queda con la misma pregunta (311 V), pero el juego ya no
   muestra el eficaz; su respuesta guardada se conserva. Descartado: conservar las de antes, o tocar las mesas.
2. **Faraday en magnitud en la idea 2 y el signo en la idea 3** (investigación). Descartado: −N ΔΦ/Δt desde la idea 2, que
   pide un signo que solo Lenz explica.
3. **Paleta nueva**: ε naranja, Φ violeta, B turquesa, θ carmín. Las mesas 3D (`donde-nace-3d`, `espira-sombra-3d`) siguen
   con Φ verde y ε carmín porque no se tocan; su código queda igual, con sus propias constantes de color. Hay que pasarlas
   a la paleta nueva en una ronda de mesas (cuenta B). Descartado: dejar Φ verde junto a ε carmín (el par prohibido).
4. **La Predice 4 pasa a la fuerza sobre la barra** (va frenando: la corriente inducida la frena). La traslación de una
   espira rígida, que proponía la investigación, la muestra la mesa con «Espira que cruza».
5. **La v de la barra en tinta** (ε naranja va junto a ella en ε = B ℓ v). Descartado: ε violeta, que rompería el color de
   la fem en todo el curso.
6. **«En el mundo» de la idea 3**: el tren de levitación, no los frenos magnéticos, porque los frenos adelantaban la
   Predice de la idea 4.
7. **La pieza `fis-espira` suma dos opciones, sin cambiar lo que dibujaba**: en el modo barra, `F: true` dibuja la fuerza
   contra la velocidad (la usa el «revelar» de la Predice 4), y `colores.V` pinta los rótulos de voltaje del
   transformador (naranja, como ε). Solo esta unidad las usa; las demás siguen igual. Descartado: una pieza nueva.

