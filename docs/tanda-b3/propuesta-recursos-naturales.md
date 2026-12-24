# Propuesta: quimica.recursos-naturales (tanda B3, 23 dic 2026)

Unidad rehecha en `contenido/teoria/quimica/recursos-naturales.js` (0.3.0). Auditada el 23 dic
(`rutinas/auditoria/quimica.recursos-naturales.md`, `rutinas/frio/quimica.recursos-naturales.md`); lleva `calidad: 2`. Los ids de la unidad, de las cuatro ideas, de las cuatro mesas, de los controles y de las opciones de «Predice»
no cambian (la Predice de `octanaje` suma la opción `menos`), y tampoco sus preguntas, así que no hace falta `REHECHAS_E6`. Un juego suma un control (ver «Lo guardado»).

## Las cuatro ideas

| id | La idea, en una frase |
|---|---|
| `destilar-separa` | La torre reparte el crudo por tramos de ebullición; para fabricar moléculas nuevas hay que craquear. |
| `octanaje` | El octanaje compara una gasolina con una mezcla patrón: mide cuánto resiste, no su energía ni su composición. |
| `combustion` | Se cuentan los oxígenos: si faltan, el carbono se queda con menos y aparece CO. |
| `mena-ley-metal` | Metal = mena · ley · recuperación; la pureza del metal es otra medida. |

Títulos nuevos (los anteriores daban la respuesta): «La torre de la refinería», «El número de la gasolina», «La combustión y
su oxígeno», «De la roca al metal».

## Letras, colores y notación

- T: temperatura de un plato (carmín). m: masa (turquesa). w: ley (naranja). r: recuperación (violeta). t: tiempo.
- La recuperación era verde, junto al naranja de la ley. Pasa a violeta en el juego, la mesa de barras y la mesa 3D.
- Los átomos llevan el color de su elemento, y cada caja rotula sus moléculas con dibujo, número y fórmula.

## Misión y predicción

| idea | misión | «Predice» (la correcta) |
|---|---|---|
| 1 | Recoger dos fracciones a la vez | En la torre las moléculas no cambian: solo se reparten |
| 2 | Hallar el menor octanaje que no golpea en el motor C (95) | Con 95 y 90 octanos no se puede saber cuál da más energía |
| 3 | Que sobre una sola molécula de O₂ (carbón, de sobra) | Con 3 O₂ por cada 2 CH₄ aparece CO |
| 4 | Sacar 56 kg de metal (7 % y 80 %, u 8 % y 70 %) | De una mena de 1 % sale cobre de más de 99,9 % |

## Práctica

`plantillas/recursos-naturales-practica/`: 16 tipos, cuatro por idea, con errores típicos calculados por el motor; 32 casos en
`casos.json` resueltos aparte y 8 problemas de papel. Los problemas compartidos de `quimica-ambiente`, `quimica-conceptos` y
`estequiometria-admision` ganan sus «Datos». La escena vieja `quimica-ambiente` queda marcada `rehacer` también aquí.

## «En el mundo» (fuentes abiertas el 23 dic 2026)

| idea | dato | URL | frase textual | ¿abre? |
|---|---|---|---|---|
| 1 | Flexicoking de Talara | https://petroperu.com.pe/Docs/files/noticias/presentacion-pmrt.pdf | «Procesar 22.600 BPD de residuo de vacío proveniente de Unidad de Destilación al Vacío III (DV3) y generar gas, nafta, gasoil (liviano y pesado) y flexigas» | sí |
| 2 | Gasohol regular: 91 mínimo; topes de aromáticos y olefinas | https://www.petroperu.com.pe/Docs/spa/files/productos/et-gasohol-regular.pdf | «Número de octano Research 91.0»; «Aromáticos, % Vol. 45»; «Olefinas, % Vol. 25» | sí |
| 3 | Lo amarillo de una vela | https://www.nasa.gov/image-article/candle-flame-1g-vs-microgravity/ | «gravity-driven buoyant convection causes a candle flame to be teardrop-shaped and carries soot to the flame's tip, which makes it yellow» | sí |
| 4 | Cerro Verde: ley 0,34 % y recuperación 85,6 % | https://www.sec.gov/Archives/edgar/data/831259/000083125925000006/a2024trscerroverde-finalxp.pdf | Tabla 1.1, «Mill Total»: cobre 0,34 %; recuperación 85,6 % | sí |

Otras fuentes abiertas:

- Premium de 96 («Lee» de la idea 2): Petroperú, `et-gasohol-premium.pdf`, misma carpeta: «Número de octano Research 96.0».
- Historia de la unidad: https://www.sciencehistory.org/education/scientific-biographies/eugene-houdry/ («In 1937 Sun Oil
  opened a full-scale "Houdry unit" at its refinery in Marcus Hook, Pennsylvania…»). Reemplaza a la EIA.

No abrieron: EIA (403), NASA «strange-flames» (404), ACS Houdry (página vacía), BCRP (recuadro de ley), y los informes de Cerro
Verde de 2024 y 2025 en su propio sitio. La mancha de la cuchara no es un dato citado: es la consecuencia de que haya hollín.

## Lo guardado por los alumnos

- `octanaje` gana el control «Motor». Una visita vieja abre en el motor A con el octanaje que tenía (`JUEGOS_CAMBIADOS`).
- Los demás juegos y las cuatro mesas conservan controles, rangos y opciones. No sale ninguna mesa.

## Decisiones tomadas (Gerson revisa después)

1. Los motores A, B y C piden 85, 90 y 95 octanos. Son un modelo: ningún auto real se nombra.
2. El último círculo de la mezcla patrón se llena en parte, para que la animación diga siempre lo mismo que el surtidor.
3. Salieron los datos sin fuente: Camisea, Lima e Ica, y «mayor productor».
4. El CO se trata como química: qué se forma y por qué. El único aviso es que es tóxico, en el glosario.
5. El reparto del oxígeno (primero el agua, después el carbono) se presenta como balance global, no como el orden real de la
   llama. El papel p4 de `quimica-ambiente` se reescribió igual.
6. «Más de 99,9 %» para el cobre refinado viene de la unidad anterior. El auditor abrió su fuente primaria el 23 dic:
   Southern Copper Corporation, Form 10-K de 2025 (https://southerncoppercorp.com/wp-content/uploads/2026/02/10k2025.pdf):
   «…to produce copper cathodes containing approximately 99.99% copper» y «The refinery produces grade A copper cathode of
   99.998% purity» (refinería de Ilo). La cifra se queda.
7. La mezcla de gasolinas se promedia por litros y la regla avisa que es un modelo.
8. La unidad pide ahora también `quimica.estequiometria`, porque usa masas molares.
9. Los objetos (torre, surtidor, motor, hornilla, vela, íconos de la ruta) son SVG de prueba, en
   `nucleo/kit/piezas/quim-recursos.js`.
