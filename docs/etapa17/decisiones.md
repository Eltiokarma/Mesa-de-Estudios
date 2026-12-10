# Etapa 17: estado y decisiones

Respaldo vivo: se actualiza con cada avance. La rama es `claude/etapa-17`; nada de esta etapa está en `main` todavía.

## Estado de cada unidad (10 dic, 05:50 UTC)

Los ocho constructores pararon unos minutos por el aviso de créditos y se reanudaron. Cada propuesta
(`docs/etapa17/propuesta-<curso>.md`) termina con «Estado al parar (WIP)»: qué falta y cómo retomar.

| Unidad | Fase | Hecho | Falta |
|---|---|---|---|
| `algebra.logica-y-conjuntos` | 3 a medias | Ideas 1 a 4 validadas, idea 5 escrita, como partes en `docs/etapa17/wip-algebra/`; pieza `alg-logica`. La unidad publicada no se tocó | Idea 6, armar el archivo, pruebas, práctica, bloque `LGC`, `lgc-01/02`, capturas |
| `aritmetica.logica-proposicional` | en obra | Piezas `arit-encomienda`, plantilla `logica-practica` | Sin reporte todavía |
| `fisica.magnetismo` | 3 a medias | Seis ideas en borrador (90 ejemplos), pieza `fis-iman`; carga | Validador, capturas, pruebas, práctica, bloque `MG`, `mg-01/02`, ícono |
| `geometria.poliedros` | 4 (teoría) | Cuatro ideas completas, validador simulado en 0 | Prueba propia, práctica `geo-poliedros`, bloque `POL`, `pol-01/02`, papel de `solidos` |
| `quimica.electroquimica` | 2 | Idea 1 nueva; práctica `electroquimica-practica` y piezas en verde. **El archivo de la unidad es parcial (solo la idea 1): no integrar así** | Ideas 2 a 6, prueba propia, ficha, bloque `EQM`, `eqm-01/02` |
| `razonamiento-matematico.diagramas-de-flujo` | 3 | Seis ideas completas, validador simulado en 0, pieza `rm-flujo` | Pruebas, práctica `rm-flujo-ideas`, bloque `DF`, `df-01/02` |
| `razonamiento-verbal.textos-discontinuos` | 4 (teoría) | Cuatro ideas completas, fugas medidas, bloque `TXD` en avance | Prueba propia, plantilla `tablas-y-graficos`, ficha, `txd-01/02`, capturas |
| `trigonometria.transformaciones-trigonometricas` | en obra | Plantilla `trig-transformaciones` | Sin reporte todavía |

Ninguna pasó todavía por auditor ni por lector en frío.

## Para Gerson

- En todas las unidades, los hechos de «En el mundo» se comprobaron solo con resúmenes del buscador: la red de la
  sesión no abre las fuentes primarias (inei.gob.pe, igp.gob.pe, who.int, wikipedia…). Hay que verificarlos a mano o
  dejarlos dichos con cautela.
- Las decisiones menores de cada unidad están en la sección «Decisiones para Gerson» de su propuesta.

## Cómo retomar

1. `git checkout claude/etapa-17`.
2. Por unidad: leer «Estado al parar (WIP)» de su propuesta y seguir `docs/metodo/unidad/etapa-delegada.md`; después
   auditor (`cierre-delegado.md`) y lector (`lector-delegado.md`).
3. Integrar a `main` desde un worktree de `origin/main`, un commit por unidad, con `calidad: 2` y la suite en verde.
