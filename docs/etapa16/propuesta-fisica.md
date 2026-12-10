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
6. (Constructor de cierre, 10 dic) La práctica nueva `plantillas/fis-circuitos/` (18 tipos, 3 por idea, `TIPOS_POR_IDEA`)
   va primera en la ficha; su papel sale de `herramientas/papel-generador.js` (8 problemas con Datos). Se cambiaron tres
   distractores: «V − R» daba una corriente negativa (ahora «copia el voltaje como corriente»), y en `corrienteReal` y
   `femOculta` la correcta quedaba siempre en un extremo (ahora «invierte la ley de Ohm» y «halla la corriente con la
   resistencia interna», que da el doble del voltaje medido). Decidido por la sesión, Gerson revisa después.
7. (Ídem) Ítems `cir-01` (resistencia interna con dos lecturas del voltímetro) y `cir-02` (dos baterías con los positivos en
   un mismo nudo) a la reserva de `catalogo/pruebas/fisica.json`, con códigos nuevos `CIR-*` como hipótesis. Las formas ya
   tienen 10 pares.
8. (Ídem) Laboratorio: sí lleva mesa. Una sola, «Focos en serie o en paralelo» (focos de 6 Ω, 1 a 4 pilas, tres retos), de
   las ideas 3 y 6; las ideas 1, 2, 4 y 5 aportan su juego. Como toda mesa, es exploración libre y deja ver que en paralelo
   la batería entrega más (la Predice 3), igual que en las demás unidades.
9. (Ídem) La linterna: se dibuja, arriba a la izquierda, una linterna cerrada (cuerpo, cabeza, vidrio y botón; con haz
   violeta si el foco brilla) y el foco pasa a foco de rosca (postes, filamento y rosca) en todos los dibujos de objetos.
   Siguen siendo dibujos de prueba.
10. (Ídem) «En el mundo»: sin red para la fuente primaria. Se dejó como aproximado lo que no se pudo confirmar: la resistencia
   interna de la pila AA («unas décimas de ohmio, más o menos entre 0,15 y 0,3 Ω») y el precio del kWh («más o menos un sol
   o algo menos»). Los 30 000 A de NOAA, el Pt100 (IEC 60751) y los 220 V del Perú son datos de referencia conocidos.
11. (Ídem) Ocho ecuaciones se partían después de «=» a 390 px: se acortaron (fracción apilada ρ·L/A, sin el paso
   intermedio) o se partieron en dos pasos.
12. (Ídem) El bloque del avance usa solo `prediccionCIR`: no hay ideas nuevas, así que «Ya la estudié» no se toca y no hace
   falta `estudiadaCIR` (como en otros bloques sin ideas nuevas).

## Estado al cerrar el constructor (10 dic)

- **Fase:** fases 1 a 5 hechas. Seis ideas con 15 ejemplos cada una, práctica por idea, papel, ficha, ítems, avance,
  laboratorio y prueba propia. Sin `calidad: 2` (la pone la sesión al integrar). Listo para el auditor y el lector en frío.
- **Validador simulando `calidad: 2`:** 0 problemas con 200 semillas (antes, la mesa nueva pedía `laboratorioIdeas`, un
  reto de 20 palabras y dos fuentes de más de 140 caracteres: corregido). Regla del papel: sin fallas.
- **Pruebas:** `corriente-y-circuitos.test.js` (9, con la mesa en toda su grilla y su lectura rehecha por otro camino),
  `fis-electrico.test.js`, `plantillas/fis-circuitos/generador.test.js` (casos.json y 600 problemas recalculados por
  bisección y sumas), `nucleo/avance.test.js`, `catalogo/pruebas/pruebas.test.js` (cir-01 y cir-02 con su verificador). Ver
  el mensaje final para el estado de `teoria.test.js` (sus fallas son de otras unidades).
- **Cuentas aparte:** `casos.json` rehecho con un script Python propio (18 de 18); ítems rehechos a mano y por bisección.
- **Capturas miradas:** Juega, Predice y La regla de varias ideas; la linterna nueva en Juega y Predice de la idea 1.
- **Falta (cierre):** auditor y lector en frío; Gerson: la linterna y el foco (dibujos de prueba).
