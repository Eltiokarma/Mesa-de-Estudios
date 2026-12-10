# Propuesta de ideas: «Diagramas de flujo y operadores» (`razonamiento-matematico.diagramas-de-flujo`)

10 dic 2026 · Etapa 17 del plan de calidad, rama «Tiempo y datos» de razonamiento matemático · encargo con criterio
delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de `lecciones-e10-e11.md`, §4 de
`docs/revision-14-etapas.md`). Gerson delegó el criterio: la propuesta ya está aplicada en la unidad. **No hay ningún
conflicto crítico.** **El trabajo se detuvo antes de terminar: ver «Estado al parar (WIP)» al final.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/`, la propuesta y la unidad modelo de la etapa 14 (Relojes y calendarios, pieza `rm-cronos`), la
teoría de antes (v0.2.0, tres ideas), su ficha, su plantilla (`rm-diagramas-flujo`), las dos preguntas de San Marcos de
`docs/datos/admision-unmsm.csv` y la investigación de ChatGPT
(`docs/investigacion/etapas-17-20/razonamiento-matematico.diagramas-de-flujo.md`, por verificar).

## Qué se pregunta en San Marcos (2019-I a 2027-I)

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Seguir un diagrama con multiplicaciones y divisiones y sumar lo impreso (2023-I, n.º 29) | 1 | 3 y 4 |
| Diagrama con potencias, divisiones y condiciones; valor impreso; trampa: salir del bucle antes (2026-I, n.º 24) | 1 | 2, 3 y 4 |

La UNI (2019-II, preguntas 28 a 30, según la investigación) pide operadores por fórmula y por tabla, con neutro e
inverso: ideas 5 y 6.

## 0. Diagnóstico de la teoría de antes

Tres ideas sobre `rm-tablero`: sin objeto reconocible, sin misión, leyenda, Lee, «Así se resuelve», Datos, ejemplos ni
«En el mundo»; el glosario sin `simple`; no había diagrama dibujado (solo la tabla de estados) ni rombos; faltaban las
tablas de operación.

## 1. Las ideas, en orden

**Seis.** Hilo: una regla escrita se cumple al pie de la letra, en su orden y con el valor de ese momento.

1. `paso-a-paso` «Cada paso cambia el valor» · pizarra del puesto de jugos · misión: terminar en 7 vasos · Predice:
   x = 4, duplicar y sumar 3 → 11 (14, 7, 8).
2. `condicion` «La condición elige un camino» · balanza de la agencia de encomiendas · misión: el paquete más pesado
   que sale por «no» (2 kg) · Predice: 3 kg + 1 kg de embalaje, «¿x > 4?» → cobra S/ 8.
3. `seguir-un-bucle` «Repetir mientras se cumpla» · frasco de monedas · misión: S/ 22 en 3 vueltas (empieza en 7) ·
   Predice: empieza en 20 con «x < 20» → ninguna vuelta.
4. `contador-y-acumulador` «Contar no es sumar» · libreta de ahorro · misión: juntar S/ 25 (5 depósitos) · Predice:
   mostrar y duplicar desde 1 mientras x < 20 → suman 31 (32, 5, 15).
5. `operadores` «El operador trae su regla» · máquina de dos tarjetas (a ∗ b = 2a + b) · misión: a ∗ b = 9 y
   b ∗ a = 12 (2 y 5) · Predice: 3 ∗ (1 ∗ 2) → 10 (16, 11, 6).
6. `tabla-de-operacion` «Tabla, neutro e inverso» · perilla de ventilador de cuatro posiciones · misión: de 3 a apagado
   con un clic · Predice: el neutro de una tabla nueva → 3.

## 2 a 6. Objeto, misión, predicción, letras y colores

- Pieza nueva `nucleo/kit/piezas/rm-flujo.js` (dibujo de prueba): escenas `flujo` (cajas, rombos, saltos por rieles
  laterales, objeto y tabla de estados a la derecha), `maquina` y `tabla` (con perilla).
- Letras (`letras`): x, y, C, S, a, b, e, n. «←» se lee «recibe».
- Colores: naranja x y a; turquesa y, S y b; violeta lo pedido ya hallado; tinta C, e, n y las condiciones. Sin verde ni
  carmín.

## 7. Práctica

- Teoría: «Así se resuelve» y «Ahora tú» con tres tipos por idea; 15 ejemplos por idea (5 de nivel 3 con letras A a E
  repartidas). Todo número sale del motor de la unidad (`correr`, `evaluar`, tablas) y cada ejemplo trae su `espera`.
- **Falta** la plantilla nueva `rm-flujo-ideas` y pasar `rm-diagramas-flujo` a «Más mesas del tema» (`rehacer`).

## 8. «En el mundo»

1. La tabla de la nota G de Ada Lovelace (1843, Scientific Memoirs vol. 3). 2. OMS: protegerse con índice UV de 3 o
más. 3. Collatz, comprobado hasta 2⁶⁸ (Barina, 2021). 4. El dígito de control de Luhn (patente US 2 950 048, 1960).
5. Promediar de dos en dos (cuenta propia). 6. Piedra, papel o tijera no tiene neutro (cuenta propia).

**Verificación:** la red de la sesión no dejó abrir las fuentes primarias (fourmilab.ch, link.springer.com,
patents.google.com, who.int). Con el buscador se confirmó: Barina (J. Supercomputing 77, 2681–2688; 2⁶⁸ según su artículo
de 2025), la patente de Luhn (pedida el 6 ene 1954, concedida el 23 ago 1960), la publicación de Lovelace (Scientific
Memoirs 3, 666–731, 1843) y que la OMS recomienda protección con índice 3 o más. **Sin confirmar en fuente primaria:**
la forma de la tabla de Lovelace (filas = operaciones, columnas = variables) y la frase sobre el sol en la sierra.

## 10. Investigación de ChatGPT: qué se usó y qué no

- **Usado:** los códigos DF-01 a DF-13 (de segunda mano o hipótesis), el orden secuencia → condición → bucle →
  operador → tabla, las predicciones reservadas (frontera, cero vueltas, neutro en tabla nueva).
- **No usado:** la idea 6 «encadenar y comprobar» como idea aparte (va en ejemplos de nivel 3), el argumento desplazado
  f(a + 1) = 2a + 3, los billetes del BCRP.
- **Nuevo:** DF-14 (hipótesis): responder el contador por el acumulador, o al revés.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas:** se conservan los tres ids de antes con otra Predice y entran `paso-a-paso`, `condicion` y
   `tabla-de-operacion`. Descartado: fundir bucle y contador para dar lugar al argumento desplazado (San Marcos pregunta
   bucles con valores impresos; la UNI es secundaria en la ficha).
2. **Fuera de alcance:** el operador con argumento desplazado (UNI 2019-II, n.º 28). Candidato a `septimaIdea`.
3. **Sin laboratorio propio** (las tres mesas viejas usaban `rm-tablero` y `recta`); cada idea aporta su juego.
4. **C en tinta** (no hay color seguro junto al naranja y al turquesa).
5. **Hechos de «En el mundo» sin fuente primaria abierta** (ver §8): revisar antes de publicar.
6. **Precios y masas de la agencia y del frasco** son datos del ejercicio, no tarifas reales.

## Estado al parar (WIP)

Se detuvo por falta de créditos, en la **fase 3** (después de escribir las seis ideas y antes de la práctica).

**Hecho y en el árbol:**
- `contenido/teoria/razonamiento-matematico/diagramas-de-flujo.js`: las seis ideas completas (Lee, Juega con misión,
  Predice, Mira, regla, «En el mundo», «Así se resuelve», «Ahora tú», 15 ejemplos cada una), glosario, letras e historia.
  El archivo carga. El validador con `calidad: 2` simulada y 200 semillas dio **0 hallazgos** (última corrida, antes del
  cambio de las flechas de la pieza, que no toca textos).
- `nucleo/kit/piezas/rm-flujo.js`: la pieza. Miradas en lámina las figuras de las ideas 1, 2 y 3 (limpias; en la 3 se
  ve el último cambio: la punta de flecha va a media altura del riel).
- `catalogo/cursos/razonamiento-matematico.json`: los seis temas de la ficha (solo ese bloque). `npm run catalogo` corrido.

**Falta (en este orden):**
1. Mirar las láminas de las ideas 4, 5 y 6 y de los ejemplos
   (`node <SCRATCH>/figs.js <idea> <salida.png> [ejemplos]`), y las capturas a 390 px con `--entera`.
2. `nucleo/kit/piezas/rm-flujo.test.js` (encuadre, rótulos que no se pisan, texto dentro de cajas y rombos con
   `ROMBO_UTIL`, `CAJA_UTIL`, `PILDORA_UTIL`; modelo: `rm-cronos.test.js`). **Sin escribir.**
3. `contenido/teoria/razonamiento-matematico/diagramas-de-flujo.test.js` (resolvedores aparte, misiones, predicciones,
   400 semillas, `_`/`^`, validador simulado). **Sin escribir.** Las cuentas aparte (`cuentas.py`) tampoco: hoy solo
   las comprueba el propio motor al cargar (`espera`).
4. Práctica: `plantillas/rm-flujo-ideas/` (generador con `TIPOS_POR_IDEA`, casos, prueba, papel), `rehacer` en
   `rm-diagramas-flujo`, y sumarla a la ficha.
5. Avance: entrada en `REHECHAS_E6` de `nucleo/avance.js` (`prediccionDF`, `estudiadaDF`; cambian y antes:
   `seguir-un-bucle`, `contador-y-acumulador`, `operadores`) y su prueba en `nucleo/avance.test.js`. **Sin tocar.**
6. Reserva: `df-01` y `df-02` en `catalogo/pruebas/razonamiento-matematico.json` y `verificar.js`. **Sin tocar.**
7. `node herramientas/ecuaciones-ancho.js`, la regla del papel simulada, `teoria.test.js` y el ícono
   (`app/dibujos/`, no tiene texto: no debería cambiar).
8. Pendientes de contenido vistos: la tarjeta 1 de Lee de la idea 1 escribe «x = 6» en la pizarra antes de presentar x
   (cambiar a «6»); el campo `_motor` de la unidad es solo para pruebas; redacción (pase del Escribidor) sin hacer.

**Cómo retomar:** `PORT=4705 node herramientas/servidor.js &`; validar con
`node /tmp/claude-0/s/270121874815/scratchpad/razonamiento-matematico/val.js 200` (si el scratchpad ya no existe: es
`Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas, semillas: 200 })`); seguir la lista de arriba.
