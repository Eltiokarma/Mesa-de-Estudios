# Etapa 17: estado y decisiones

Cerrada el 10 dic 2026. Las ocho unidades se rehicieron con el método delegado (constructor → auditor → lector en frío →
correcciones) y están en `main` con `calidad: 2`. La primera sesión se cayó a media construcción por el límite del modelo
(HTTP 429); una sesión nueva la retomó desde la rama `claude/etapa-17` y la terminó.

## Qué entró a `main`

| Lote | Unidades | Commit de cierre | VERSION |
|---|---|---|---|
| 1 | Textos discontinuos, Transformaciones trigonométricas, Diagramas de flujo, Electroquímica | `9d57271` | v326 |
| 2 | Poliedros, Campo y fuerza magnética, Lógica y conjuntos, Lógica proposicional | ver `git log` | v328 |

Un commit por unidad y uno de lo compartido (avance, `verificar.js`, pruebas del tema, `app/datos`). Suite entera en verde
antes de cada push. Marcas de avance: `LGC`, `LP`, `MG`, `POL`, `EQM`, `DF`, `TXD`, `TRF`. Ítems de reserva `xx-01` y
`xx-02` de cada una, salvo Textos discontinuos (verbal no tiene prueba del curso).

Informes: `rutinas/auditoria/<unidad>.md` y `rutinas/frio/<unidad>.md` (con «Correcciones de la ronda 1»). Decisiones
de cada unidad: `docs/etapa17/propuesta-<curso>.md` («Decisiones para Gerson»).

## Lo que se encontró y se corrigió (resumen)

- **Texto roto en «La regla»**: `regla.texto` armado con nodos de letra salía «[object Object]» (Diagramas de flujo y
  Lógica y conjuntos). Se pasó a texto plano. Lo mismo estaba en `main` en Corriente y circuitos (etapa 16): se avisó a la
  coordinadora y el validador ya tiene la regla (`cadfd4c`).
- **Choque entre Álgebra y Aritmética** (se rehicieron a la vez): dos Predice casi iguales y tres «En el mundo» repetidos
  (Wason, Shannon, 641 de Euler). Se cambiaron los de Álgebra; Aritmética quedó igual. Collatz de Aritmética repetía el de
  Diagramas de flujo: se cambió por los perfectos impares.
- Datos que regalaban la respuesta, rótulos encimados, polaridad de pila contraria al sentido de la corriente
  (Magnetismo), sólidos dibujados planos (Poliedros), escala horizontal descrita como «arriba/abajo» (Electroquímica),
  letras con dos sentidos (β en Trigonometría pasa a u para el último ángulo), fugas de forma en la práctica.
- En la integración: «campo uniforme» de Magnetismo se quitó del glosario (ya lo define Electrostática, mismo curso).

## Para Gerson (decidido por la sesión, revisa después)

- **«En el mundo» sin fuente primaria en las ocho unidades**: la red de la sesión no abre inei, igp, senamhi, who, noaa ni
  otras. Los auditores quitaron lo que no se pudo cotejar y dejaron con cautela («cerca de», «unos») lo demás. Hay que
  verificarlos a mano.
- **Dibujos de prueba por reemplazar** (marcados en cada propuesta): válvula, rueda y reflectores (Trigonometría);
  balanza y perilla (Diagramas de flujo); cuchara y linterna (Electroquímica); cremas (Lógica y conjuntos); cinta
  (Lógica proposicional); cubo con puntas (Poliedros); esquemas de Playfair y SENAMHI (Textos discontinuos).
- **Notación entre las dos unidades de lógica**: Aritmética usa «;» en conjuntos y P(x); Álgebra, «,» y p(x). El auditor
  recomienda «;» y P(x) en las dos.
- Trigonometría: seis ideas; «la alternativa E» para no chocar con la expresión E; u para el último ángulo.
- Textos discontinuos: idea nueva `conclusion`; plantilla nueva `tablas-y-graficos` (ojo, distinta de `tablas-graficos`
  de razonamiento matemático); decidir si verbal tiene prueba del curso.
- Poliedros: `pol-02` cambiado a la distancia del vértice al centro de una cara que no lo contiene.
- Magnetismo: «tesla» reemplaza a «microtesla» en el glosario; la gotita de mg con μC (clásico de academia, poco creíble).
- Los errores «documentados» de la investigación de ChatGPT (`docs/investigacion/etapas-17-20/`) no se leyeron en sus
  originales.
- Cosas de la app (no de las unidades): la pestaña Glosario que a veces no aparece en Predice, el globo de Faro sin
  mascota, «Volver al inicio» entre las opciones del juego, los deslizadores sin mínimo ni máximo visibles, la lectura
  del juego con letra de serifa.

## Tropiezos de la orquestación

- Varios agentes rompieron reglas menores sin daño: un `git checkout --` y un `git reset HEAD` sobre archivos propios,
  `pkill -f` sobre su propio proceso, dos navegadores a la vez unos segundos.
- Con ocho agentes a la vez la máquina se carga: capturas en «Abriendo la teoría…» y «No se pudo cargar el catálogo»
  cuando otro corre `npm run catalogo`. Los auditores sacaron las capturas con reintentos y md5.
- Los `docs/etapa17/wip-*` del primer intento quedan en la rama `claude/etapa-17`; no se subieron a `main`.
