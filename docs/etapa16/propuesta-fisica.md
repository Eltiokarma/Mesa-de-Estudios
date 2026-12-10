# Propuesta de ideas: Corriente eléctrica y circuitos

Unidad: `fisica.corriente-y-circuitos`. Curso: Física. Etapa 16. Fecha: 10 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md`): Gerson delegó el criterio y revisa después. La etapa se detuvo antes de terminar:
este documento es corto y su última sección dice el estado exacto. No hay CONFLICTO CRÍTICO.

## 1. Ideas en orden (los seis ids de antes; serie y paralelo pasa antes de la pila real)

| # | id | Título | Objeto | Misión | Predice (correcta; errores) |
| --- | --- | --- | --- | --- | --- |
| 1 | `no-se-gasta` | Corriente antes y después del foco | linterna abierta con un amperímetro | que pasen 27 C con tres pilas | otro amperímetro después del foco: 0,6 A, lo mismo (C2, C3, CI-FALTA) |
| 2 | `ohm-resistividad` | Ley de Ohm y resistividad | alambre de nicromo sobre una regla | 2 A con 0,75 m | doble de área, mismo voltaje: 4 A (C1, PR4, CI-DIAM) |
| 3 | `serie-paralelo` | Serie y paralelo | focos de 4 Ω de una maqueta | 1,5 A por tres focos en serie | otro foco en paralelo: la batería da 6 A (C1, CI-REQ) |
| 4 | `fem-y-medidores` | La pila real y sus medidores | portapilas de 6 V y 1 Ω con voltímetro | que el voltímetro marque 5 V | interruptor abierto: 6 V (C7, CI-SIN-INTERNA) |
| 5 | `kirchhoff` | Las reglas de Kirchhoff | tablero con un nudo y dos ramas | triple de corriente por la rama derecha | linterna con una pila al revés: 0,3 A (C10, CI-SUMA-FEM, CI-MAYOR) |
| 6 | `potencia-joule` | Potencia y efecto Joule | dos focos en paralelo; placas | foco A con el triple de potencia que B | focos de 25 W y 100 W en serie: brilla más el de 25 W (CI-NOMINAL, CI-IGUAL-I) |

## 2. Letras y colores

I carmín, V y ε naranja, R, r y R_eq turquesa, P violeta (antes verde: no puede ir junto a naranja ni carmín). Q, t, E, ρ,
L, A, J, n, e, v_d, N, α y ΔT en tinta. Unidades: ampere, voltio, ohmio, coulomb, watt, kilowatt hora. Tabla completa en el
campo `letras` de la unidad. Pieza nueva `fis-electrico` (objetos de prueba y esquemas); ya no se usa `fis-circuito`.

## 3. «En el mundo» (fuentes por verificar por el auditor)

1 rayo de unos 30 000 A (NOAA NWS); 2 termómetro Pt100 (IEC 60751); 3 220 V y todo en paralelo en casa (MINEM, CNE
Utilización); 4 resistencia interna de la pila AA (hoja de datos Energizer E91); 5 no mezclar pilas nuevas y gastadas
(manual de Energizer); 6 el recibo cobra kWh (Osinergmin, BT5B; «menos de un sol», S/ 0,80 es supuesto del ejercicio).

## 4. Decisiones tomadas (Gerson revisa después)

1. Seis ideas con sus ids; `serie-paralelo` antes de `fem-y-medidores` (la resistencia interna usa la suma en serie).
2. Deriva y densidad de corriente en la idea 1; Drude, en palabras, y R = R₀(1 + α·ΔT) en la idea 2.
3. P pasa de verde a violeta. «Watt» y «kilowatt hora», como en Trabajo y energía.
4. Las tres plantillas viejas (`circuitos-cc`, `circuitos-joule`, `circuitos-mallas`) quedan con `rehacer: true`.
5. El laboratorio viejo (tres mesas sobre `fis-circuito`) se quitó: falta rehacerlo con la pieza nueva.

## Estado al parar (10 dic)

- **Fase alcanzada:** fases 1 a 4 de la teoría. Las seis ideas están completas (Lee, Juega con misión, Predice, Mira, regla,
  «En el mundo», «Así se resuelve», «Ahora tú») y **cada una con sus 15 ejemplos**; glosario de 21 términos, `letras`,
  historia. La unidad carga, está en `estado: 'completa'`, sin `calidad: 2`, y el validador simulando `calidad: 2` da 0
  problemas (60 y 200 semillas). `npm run catalogo` pasa.
- **Pruebas que pasaron antes de parar:** `corriente-y-circuitos.test.js` (8 de 8: las 90 respuestas rehechas aparte, letras
  de nivel 3 seis veces cada una, distractores de «Ahora tú» rehechos en 400 semillas, colores, figuras sin choques, misiones).
  **Sin confirmar** (la corrida quedó en marcha al parar): `nucleo/kit/piezas/fis-electrico.test.js`, la prueba nueva de
  `nucleo/avance.test.js` y `contenido/teoria/teoria.test.js` (fallará «glosario al día» si otro agente cambió algo; vuelve
  a correr `npm run catalogo`).
- **Hecho en compartidos:** bloque `prediccionCIR` en `REHECHAS_E6` (`nucleo/avance.js`) y su prueba al final de
  `nucleo/avance.test.js`.
- **Falta:** práctica nueva por idea (`plantillas/fis-circuitos` con `TIPOS_POR_IDEA`, casos y papel) y ponerla en la ficha
  de `catalogo/cursos/fisica.json`; ítems `cir-01` y `cir-02` (`catalogo/pruebas/fisica.json` y `verificar.js`); laboratorio;
  `node herramientas/ecuaciones-ancho.js`; mirar las capturas de las ideas 2 a 6 (solo se miraron Juega y Predice de la 1);
  redactor, lector en frío y auditor; verificar las fuentes de «En el mundo».
- **Nota de la sesión, ya aplicada:** el título «La corriente no se gasta» delataba la Predice 1; ahora es «Corriente antes y
  después del foco» (una prueba lo exige). Revisar que la ficha o el mapa no muestren el título viejo.
- **Cómo retomar:** las partes de trabajo están en el scratchpad de la sesión (pueden perderse); la fuente es
  `contenido/teoria/fisica/corriente-y-circuitos.js`. Simular la marca: `Teoria.problemas(def)` con `def.calidad = 2` y la
  pieza `fis-electrico` cargada. Con la práctica nueva y el cierre hechos, se puede marcar `calidad: 2`.
