# Etapa 17: estado y decisiones (traspaso)

Actualizado el 10 dic 2026, 19:35 UTC. La etapa pasa a una sesión nueva. Todo está en la rama `claude/etapa-17`;
**nada de esta etapa está en `main`** y ninguna unidad tiene `calidad: 2`.

## Retoma (10 dic, sesión nueva)

- Se relanzaron los ocho constructores con el encargo común (cada uno sigue desde la fila de su unidad y anota
  su avance en «Estado al parar (WIP)» de su propuesta). Después vienen auditor, lector en frío e integración.

## Qué pasó

- 05:10 UTC: ocho constructores en paralelo (`docs/metodo/unidad/etapa-delegada.md`), uno por unidad.
- 05:45: pararon unos minutos por un aviso de créditos, dejaron «Estado al parar (WIP)» en su propuesta y se
  reanudaron.
- ~06:00: los ocho se cayeron por el límite del modelo (HTTP 429), a mitad de lo que hacían. No volvieron a correr.
- Ninguna unidad llegó al auditor ni al lector en frío. No se integró nada.

Ojo: la sección «Estado al parar (WIP)» de cada propuesta es de las 05:45. Después cada constructor avanzó unos
diez minutos más sin anotarlo; la tabla de abajo sale de lo que hay en el árbol.

## Estado exacto de cada unidad

Los ocho archivos de unidad cargan con `require`. No se corrió `teoria.test.js` ni ninguna prueba sobre el árbol
final (un intento se cortó por tiempo): **lo primero al retomar es correr las pruebas de cada unidad**.

| Unidad | Fase del constructor | En el árbol | Falta |
|---|---|---|---|
| `algebra.logica-y-conjuntos` | 3 a medias | La unidad publicada **no se tocó** (versión vieja, 0.2.0). Ideas 1 a 4 validadas e idea 5 escrita sin validar, como partes en `docs/etapa17/wip-algebra/` (`p0`…`p5`, `p9`, `construir`). Pieza `nucleo/kit/piezas/alg-logica.js`, sin prueba | Validar idea 5; escribir idea 6 (`certezas`); armar e instalar; prueba de la pieza y de la unidad; práctica `logica-conjuntos-practica`, papel y ficha; bloque `LGC` en avance; `lgc-01`, `lgc-02`; ecuaciones-ancho; capturas (ninguna) |
| `aritmetica.logica-proposicional` | 3 a medias | Unidad nueva **instalada después del reporte** (0.3.0, 6 ideas en el archivo) y la ficha del catálogo tocada, sin revisar. Al reportar: ideas 1 y 2 validadas; 3, 4 y 5 escritas sin validar; la 6 (cuantificadores) no existía: **comprobar qué trae la idea 6 instalada**. Pieza `arit-encomienda` con prueba; práctica `plantillas/logica-practica/` (18 tipos) | Validar ideas 3 a 6; regenerar `casos.json` y `papel.json` de `logica-practica` (el motor cambió después); `logica-proposicional.test.js`; `lp-01`, `lp-02`; bloque `LP`; `"rehacer"` en `plantillas/logica`; capturas, ecuaciones-ancho, papel. Partes en `docs/etapa17/wip-aritmetica/` |
| `fisica.magnetismo` | 3 a medias | Seis ideas en borrador (90 ejemplos), glosario, letras, dos mesas; pieza `fis-iman` sin prueba. Tras reanudar hizo correcciones (82 líneas), se supone que del validador | Terminar el validador; capturas (ningún dibujo se vio); `fis-iman.test.js`; `magnetismo.test.js`; práctica `fis-magnetismo`; ficha; bloque `MG`; `mg-01`, `mg-02`; ícono. Quitar o respaldar «más de cien amperios» (idea 3, «En el mundo») |
| `geometria.poliedros` | 4 | Cuatro ideas completas (`elementos`, `euler`, `regulares`, `medidas`), validador simulado en 0 (60 semillas). Práctica `plantillas/geo-poliedros/` empezada: solo `generador.js` y `plantilla.json` | Terminar la práctica (casos, papel, prueba) y sumarla a la ficha; `poliedros.test.js`; ecuaciones-ancho; `rehacer` y `unidades` en el papel de `solidos`; bloque `POL`; `pol-01`, `pol-02`; mirar el último ajuste de figuras |
| `quimica.electroquimica` | 2 | **Archivo parcial: solo la idea 1 nueva (`pila-galvanica`), `estado: 'borrador'`; las ideas viejas ya no están. No integrar así.** Práctica `plantillas/electroquimica-practica/` (19 tipos, 41 casos) y piezas `quim-electro` y `quim-celda` (rehecha), en verde al reportar | Ideas 2 a 6; mesa del mapa; `electroquimica.test.js`; ficha (práctica, `"rehacer"` en `celda-galvanica`); bloque `EQM`; `eqm-01`, `eqm-02`; repaso-tipos; ícono. Partes en `docs/etapa17/wip-quimica/` (`build.js` arma) |
| `razonamiento-matematico.diagramas-de-flujo` | 3 a 4 | Seis ideas completas, validador simulado en 0 (200 semillas); pieza `rm-flujo`. Tras reanudar: `rm-flujo.test.js` y `diagramas-de-flujo.test.js` nuevos, sin correr | Correr y terminar esas dos pruebas; mirar figuras de las ideas 4 a 6 y de los ejemplos; práctica `rm-flujo-ideas` y `rehacer` en `rm-diagramas-flujo`; bloque `DF`; `df-01`, `df-02`; ecuaciones-ancho, papel |
| `razonamiento-verbal.textos-discontinuos` | 4 | Cuatro ideas completas (`tabla`, `escala`, `texto-y-grafico`, `conclusion`), fugas de forma medidas; bloque `TXD` en `nucleo/avance.js` con su prueba; cambio en la pieza compartida `rv-soporte` (bloque «Etapa 17») con prueba. Práctica `plantillas/tablas-y-graficos/` empezada (generador, casos, prueba, ficha), sin correr | Terminar y probar la práctica (falta papel); `textos-discontinuos.test.js`; ficha (`requiere` Inferencias); `txd-01`, `txd-02` (`catalogo/pruebas/razonamiento-verbal.json` no existe); capturas de las ideas 2 a 4; sección de decisiones de la propuesta |
| `trigonometria.transformaciones-trigonometricas` | 3 a 4 (nunca reportó) | Seis ideas instaladas con 15 ejemplos cada una (`flechas-rombo`, `restas-producto`, `cocientes`, `producto-suma`, `cadena-flechas` y la sexta); `transformaciones-trigonometricas.test.js` escrito; `plantillas/trig-transformaciones/` solo tiene `juez.js`. Su propuesta no tiene «Estado al parar» | Validador con `calidad: 2` simulada; correr su prueba; práctica; ficha; bloque `TRF`; `trf-01`, `trf-02`; capturas; ecuaciones-ancho. Partes en `docs/etapa17/wip-trigonometria/` |

De los bloques compartidos repartidos, el único escrito es `TXD` en `nucleo/avance.js`. No hay ningún ítem de reserva
(`xx-01`, `xx-02`) en `catalogo/pruebas/`.

`app/datos/` se regeneró con unidades a medias: vuelve a correr `npm run -s catalogo` antes de mirar la app.

## Para Gerson

- **«En el mundo» sin fuente primaria, en las ocho unidades.** La red de la sesión no abre inei.gob.pe, igp.gob.pe,
  who.int, noaa.gov, wikipedia ni otras; los hechos se cotejaron solo con resúmenes del buscador. Hay que verificarlos
  a mano o dejarlos con cautela.
- Los errores «documentados» de la investigación de ChatGPT (`docs/investigacion/etapas-17-20/`) no se leyeron en
  sus originales.
- Las decisiones de cada unidad están en su propuesta (`docs/etapa17/propuesta-<curso>.md`), sección «Decisiones
  tomadas» o «Decisiones para Gerson». Las de más peso:
  - Trigonometría: seis ideas en vez de cuatro; el punto medio M en vez del rombo; α y β en carmín los dos.
  - Geometría: idea nueva «Medidas del cubo y del tetraedro».
  - Razonamiento verbal: idea nueva `conclusion`; plantilla nueva `tablas-y-graficos`; eje con mínimo en `rv-soporte`.
  - Razonamiento matemático: de 3 a 6 temas en la ficha.
  - Química: `quim-celda` rehecha (solo la usa esta unidad).

## Cómo retomar

1. `git checkout claude/etapa-17`; `npm run -s catalogo`.
2. Por unidad: corre `npm run -s test:corto -- contenido/teoria/teoria.test.js` y las pruebas de sus archivos; lee su
   propuesta y sigue `docs/metodo/unidad/etapa-delegada.md` desde lo que falta en la tabla.
3. `docs/etapa17/wip-<curso>/` guarda las partes y los guiones con que cada constructor armó su unidad (extensión
   `.txt` en varios; las rutas apuntan a un scratchpad que ya no existe). Se borran al cerrar la etapa.
4. Después, auditor (`cierre-delegado.md`), lector en frío (`lector-delegado.md`) e integración a `main` desde un
   worktree de `origin/main`: un commit por unidad, `calidad: 2` y la suite entera en verde.
5. Marcas y prefijos repartidos: `LGC` `lgc-`, `LP` `lp-`, `MG` `mg-`, `POL` `pol-`, `EQM` `eqm-`, `DF` `df-`,
   `TXD` `txd-`, `TRF` `trf-`.
