# Auditoría de las mesas 3D · razonamiento matemático (6) y razonamiento verbal (1) · 22 dic 2026

Capturas en `/tmp/claude-0/s/505738692566/scratchpad/aud/` (abreviado `$A`): certezas en `$A/certezas` y `$A/razon/certezas2`, juegos en `$A/juegos`, el resto en `$A/razon/<carpeta>`. Las `x-*.png` son de interacciones propias (pausar, mover deslizadores, valores extremos).

Pieza de cada unidad (confirmado con grep): certezas → `rm-certeza-3d`; juegos-recreativos → `rm-recreativos-3d`; **maximos-y-minimos → `rm-despliegue-3d`** (motor `nucleo/caminos3d.js`; no usa pieza de otro curso); ordenamiento-de-informacion → `rm-orden-3d`; razonamiento-inductivo → `rm-patrones-3d`; traslados-y-puntos-cardinales → `rm-rutas-3d`; textos-discontinuos → `rv-mapa-3d`.

## razonamiento-matematico.certezas · «Sacar a ciegas» (id `sacar-a-ciegas`, pieza `rm-certeza-3d`)
- Veredicto: 2D — la idea es una cuenta en fila (lo que sale sin cumplir y la que obliga); desde una vista fija solo se pierde ver el dorso de las fichas y el fondo de la urna, que un 2D resuelve volteándolas. Los objetos reales (medias, guantes, casilleros) sí ayudan a reconocer la situación, pero no necesitan profundidad.
- Casos vistos: Urna, Medias, Guantes, Llaves, Dominó, Suerte «Peor caso» y «Con suerte», más dominó y guantes con 5 · capturas abiertas: 16 · tema oscuro: sí (llaves, dominó) · giro: sí (los cinco)
- Recalculado aparte:
  - Urna, 4 de cada color, meta 3 iguales: 2 + 2 + 2 = 6 sin cumplir, 7 aseguran; la mesa dice 6 y 7 · coincide sí. Con 3 y con 5 bolas también 7 (reto 2) · sí.
  - Medias, 4 y 4, meta 2 blancas: 4 azules + 1 blanca = 5, aseguran 6; con 5 y 5 aseguran 7 (reto 3) · sí.
  - Guantes, 4 pares: 4 de una mano, el 5.º obliga · sí.
  - Dominó del 0 al 4: 15 fichas, 5 dobles, 10 simples, asegura 11; del 0 al 5: 15 simples, asegura 16 · sí.
  - Llaves: 4 llaves 3 + 2 + 1 = 6; 5 llaves 4 + 3 + 2 + 1 = 10 · sí.
- Regla 3: no adelanta. Las Predice de las ideas 1, 3, 4 y 6 usan tómbola 5-4-3, guantes de dos colores, bingo de primos y 10 llaves; la mesa no arma ninguno (n va de 3 a 5).
- Problemas:
  - [alta] El reto 4 de los guantes decía lo contrario de lo que se ve: en el peor caso el motor saca primero **todos los derechos** y deja los izquierdos (lo confirma el orden del motor y el toque «Un guante derecho»), pero el reto, su «bien» y su pista hablaban de izquierdos fuera y derechos en la caja (`contenido/teoria/razonamiento-matematico/certezas.js`, invitación 4) — corregido: sí (reto, «bien» y pista ahora dicen «salieron todos los derechos y falta el izquierdo… solo quedan izquierdos»).
  - [media] A 360 px casi no se distingue un guante izquierdo de uno derecho (solo cambia el lado del pulgar y la mitad sale de espaldas); el alumno depende de tocar cada guante o del color del disco — corregido: no (es dibujo de la pieza; propuesta: una marca «I»/«D» en el puño o dos tonos).
  - [baja] El reto 6 (dominó, 11 fichas) se cumple con solo elegir «Dominó»: el valor inicial n = 4 ya da 11 — corregido: no (pedirlo con 16 obliga a n = 5, donde las 16 fichas se enciman, `$A/certezas/x-domino5.png`; propuesta: cambiar el reto a «más de 11» después de espaciar las fichas).
  - [baja] Con el dominó del 0 al 5 las fichas sacadas se tapan entre sí y cuesta contarlas (`x-domino5.png`) — corregido: no (posiciones de la pieza).
  - [baja] Los retos de «pausa cuando…» no exigen pausar: `logrado` solo mira el número, así que se cumplen al pasar la animación — corregido: no (lo decide `app/teoria.js`, que evalúa el reto en cada cuadro o no; no lo comprobé).
- Lista para aprobar tal cual: sí, con la corrección del reto 4 (los demás son pulido). Queda la decisión de dimensión.
- Mejor captura para mostrar el problema: `$A/certezas/x-guantes5.png` (cinco discos naranjas y el turquesa: no se sabe qué mano es cada uno) y `$A/razon/certezas2/x-guantes-reto.png` (reto ya corregido).
- No miré: los casos guardados ni los retos 1 y 2 (piden guardar); «Con suerte» en medias, guantes, llaves y dominó (solo en la urna); el tema oscuro de urna, medias y guantes; el toque sobre cada objeto; si los retos de pausa se dan por logrados sin pausar.

## razonamiento-matematico.juegos-recreativos · «Dados y cerillas en el espacio» (id `dados-y-cerillas-3d`, pieza `rm-recreativos-3d`)
- Veredicto: 3D — las caras tapadas de la torre y del rincón, el dado que rueda y el tetraedro de 6 cerillas solo se entienden viendo el cuerpo por varios lados; desde una vista fija se pierden justo las caras que hay que deducir.
- Casos vistos: Torre de dados, Dado en el rincón, Dado que rueda, Cerillas; torre con a = 3 abierta, rincón con a = 6, rueda en 4 y 12 vuelcos, cerillas en 0 % · capturas abiertas: 14 · tema oscuro: sí (torre, rincón) · giro: sí (los cuatro)
- Recalculado aparte:
  - Torre de 4 con el 5 arriba: 3 × 7 + 2 = 23; con el 3 arriba, 21 + 4 = 25 (reto 1). La mesa muestra T = 23 y T = 25, y los rótulos «4», «5 y 2», «1 y 6», «4 y 3» suman 25 · coincide sí.
  - Rincón con el 5 arriba (1 arriba, 2 al frente, 4 a la derecha, girado): tapa 2 (mesa), 6 y 3 (paredes) = 11, a la vista 21 − 11 = 10; con el 6 arriba tapa 1, 2 y 3 y se ven 15 (reto 3, solo con a = 6) · sí.
  - Dado que rueda, empieza con 5 arriba, vuelcos derecha-fondo-izquierda-frente: llevé las seis caras a mano; tras 7 vuelcos arriba está el 3 y tras 8, el 1; con 6 arriba, tras 4 vuelcos el 3 y tras 12 el 6 · sí (capturas `02-dado-que-rueda.png`, `-giro.png`, `x-rueda-t12.png`).
  - Cerillas: triángulo de lado 2 partido en 4 = 9 cerillas; tetraedro = 6 · sí.
- Regla 3: no adelanta. Predice 3 es una pila de tres con el 2 arriba (19); la mesa es de cuatro (con el 2 daría 26). Predice 4 (fila de tres), 5 (nueve vuelcos en línea) y 6 (cuadrícula 2 × 2) no se pueden armar aquí.
- Problemas:
  - [media] En «Cerillas» el control «Arriba» no cambia nada (ni figura ni lectura) — corregido: no (la mesa no puede esconder un control por caso: depende de `app/teoria.js`; propuesta: que en cerillas el control elija otra figura o se oculte).
  - [media] El caso «Cerillas» está asignado a la idea 6 («Cerillas y cuadrados de todo tamaño»), que enseña a contar y romper cuadrados de una cuadrícula; el tetraedro es otro acertijo y no aparece en la idea (solo en el glosario) — corregido: no (es contenido; propuesta: una cuadrícula 2 × 2 de cerillas en el piso, o quitar la idea 6 de `laboratorioIdeas` de esta mesa).
  - [baja] Al girar unos 130° la torre abierta, los rótulos de caras tapadas («5 y 2», «1 y 6», «4 y 3») quedan encima de los dados y se leen a medias (`$A/juegos/x-torre3-giro.png`) — corregido: no (posición fija a la derecha en el motor; propuesta: rótulo que siga a la cámara).
  - [baja] Al girar, el vaso de utilería tapa el dado de abajo de la torre y parte del dado que rueda (`00-torre-de-dados-giro.png`, `02-dado-que-rueda-giro.png`) — corregido: no (decorado de la pieza).
  - [baja] Mientras el dado vuelca, el rótulo «arriba: n» se oculta y vuelve; la lectura sí lo dice siempre — sin cambio, solo aviso.
- Lista para aprobar tal cual: sí (los dos de gravedad media no enseñan nada falso; conviene decidir el caso «Cerillas»).
- Mejor captura para mostrar el problema: `$A/juegos/x-torre3-giro.png` (rótulos sobre los dados) y `$A/juegos/x-cerillas-t0.png` (cerillas sin cuadrados).
- No miré: el reto 2 (guardar dos torres opuestas); las caras de arriba 1, 2 y 4 en la torre y en el rincón; el tema oscuro de rueda y cerillas; el toque sobre los dados.

## razonamiento-matematico.maximos-y-minimos · «El camino que se despliega» (id `despliegue-3d`, pieza `rm-despliegue-3d`)
- Veredicto: 3D — la idea es que el camino quebrado sobre dos superficies (piso y pared, etiqueta curva, caja doblada) se vuelve una recta o un cartón plano al desplegar; con una vista fija se pierde el paso de armado a desplegado, que es toda la lección.
- Casos vistos: Araña y mosca, Hormiga en la lata, Caja sin tapa; cada uno armado y desplegado, en el óptimo y en extremos (x = 0,5 y x = 8) · capturas abiertas: 13 · tema oscuro: sí (araña, caja) · giro: sí (los tres)
- Recalculado aparte:
  - Araña (2,25 m del zócalo, mosca a 3,75 m, 8 m a lo largo), x = 6: √(36 + 5,0625) + √(4 + 14,0625) = 6,408 + 4,25 = 10,66 m; óptimo en x = 8 · 2,25/6 = 3 con √(64 + 36) = 10 m; x = 0,5 da 10,69 · la mesa muestra 10,66, 10 y 10,69 · coincide sí.
  - Hormiga (vuelta 24 cm, sube 9 cm), x = 6: √72 + √45 = 15,19 cm; óptimo x = 4,5 con 2 · 7,5 = 15 cm · sí.
  - Caja (cartón 18 × 18), x = 6: 6 × 6 × 6 = 216; x = 3: 12 × 12 × 3 = 432 (máximo); x = 2,5 da 422,5 y x = 3,5 da 423,5 (reto 5); x = 8: 32; x = 0,5: 144,5 · sí.
- Regla 3: no adelanta. Predice 3 es el biohuerto de 24 m de malla (72 m²) y Predice 6, la casa a 20 m y la chacra a 60 m (tocar a 20 m); la mesa usa otros números y otro problema (despliegue, no reflejo).
- Problemas:
  - [baja] La lectura decía «L ≈ 10 m» y «L ≈ 15 cm» en los óptimos, donde el valor es exacto (`maximos-y-minimos.js`, lectura de la mesa) — corregido: sí (ahora pone «=» cuando el valor es exacto a dos decimales y «≈» en los demás; comprobado en `x-cuarto-igual.png`, `x-cuarto-aprox.png`, `x-lata-igual.png`).
  - [baja] El control «x» no lleva unidad y cambia de sentido por caso (metros en el cuarto, centímetros en la lata y en la caja); el rótulo de la figura sí la dice — corregido: no (un control no cambia de unidad por caso; aviso).
  - [baja] Visto desde atrás, la pared tapa el camino y el rótulo «x» queda atenuado (`00-aran-a-y-mosca-giro.png`) — corregido: no (es lo esperable al girar 130°; «Vista inicial» lo arregla).
  - [baja] La caja queda en la idea 3 («Suma fija, producto mayor») sin que la mesa diga por qué: el máximo sale de 4x + (18 − 2x) + (18 − 2x) = 36 fijo, que no está en ningún texto — corregido: no (contenido; propuesta: decirlo en el «bien» del reto 4).
- Lista para aprobar tal cual: sí.
- Mejor captura para mostrar el problema (si hay): `$A/razon/maximos/x-cuarto-x3-u1.png` (antes del cambio: «≈ 10 m»).
- No miré: el reto 3 (guardar dos caminos de la hormiga iguales); el tema oscuro de la lata; valores de x intermedios fuera de los citados; el toque sobre los objetos.

## razonamiento-matematico.ordenamiento-de-informacion · «Cuatro lugares, cuatro personas» (id `lugares-3d`, pieza `rm-orden-3d`)
- Veredicto: 3D — el edificio tiene dos caras (calle y patio) que no entran en una vista, y en la mesa y en la calle «a la derecha de» cambia según dónde se pare uno: girar hasta ponerse detrás de la persona es el gesto que enseña. (El cine, solo, sería 2D.)
- Casos vistos: Edificio, Cine, Mesa redonda, Calle; cada uno en el estado inicial y resuelto, y un choque de puestos · capturas abiertas: 13 · tema oscuro: sí (cine, calle) · giro: sí (los cuatro)
- Recalculado aparte (a mano, sin el motor):
  - Edificio: Ana arriba y Beto abajo; Ciro con Ana; Beto a la calle → Beto 1, Dina 2, Ana y Ciro en 3 y 4: 2 órdenes. Inicial (1, 2, 3, 4): 0 de 3 · la mesa dice «0 de 3» y «2 órdenes posibles» · coincide sí.
  - Cine: Beto a la derecha de Ana, Dina en un extremo, Ciro no junto a Dina → Ana 2, Beto 3 y Dina/Ciro en 1 y 4: 2 órdenes; inicial 2 de 3 · sí.
  - Mesa redonda: Beto = Ana + 1 (contra el reloj), Ciro frente a Beto → Dina frente a Ana; un orden en 4 giros; inicial 1 de 2 · sí.
  - Calle: Ana frente a Beto, Ciro a la derecha de Ana al salir, Dina impar → solo Ana 4, Beto 3, Ciro 2, Dina 1; sin la pista de Dina, dos; inicial 2 de 3 · sí.
- Regla 3: no adelanta ninguna respuesta literal. Roza la Predice de la idea 5 (mesa de seis, «¿de qué lado del dibujo queda Eva?»): la mano turquesa de quien está de cara al alumno muestra que su derecha cae a la izquierda del dibujo. Es el mismo recurso de la mesa 2D «mesa-redonda» que ya estaba en la unidad.
- Problemas:
  - [media] En el cine, los cuatro rótulos («1 · Ana»…) se enciman y tapan las cabezas y la mano turquesa, que es lo que la consigna pide mirar (`$A/razon/orden/01-cine.png`; de costado quedan apilados y tapan todo, `01-cine-giro.png`) — corregido: no (posición de rótulos de la pieza; propuesta: subirlos sobre el respaldo o dejar solo el número).
  - [baja] La lectura de la mesa resuelta, «Cumple todas las pistas. 1 orden, en 4 giros», es la única sin verbo en su segunda parte — corregido: no (se entiende; propuesta: «Es 1 orden, visto en 4 giros»).
  - [baja] Para intercambiar dos personas con los − y + siempre se pasa por un choque («Beto espera: ese puesto está ocupado»); está bien resuelto, solo aviso.
- Lista para aprobar tal cual: sí.
- Mejor captura para mostrar el problema (si hay): `$A/razon/orden/01-cine.png`.
- No miré: los retos 2 y 4 (guardar dos órdenes); el tema oscuro de edificio y mesa; qué pasa con tres personas pidiendo el mismo puesto; el toque sobre las personas.

## razonamiento-matematico.razonamiento-inductivo · «Cinco patrones que crecen» (id `cubo-que-crece`, pieza `rm-patrones-3d`)
- Veredicto: 3D — cada patrón esconde piezas (naranjas y cubos interiores, tubos compartidos) que el dibujo plano no deja contar; girar y desarmar es lo que muestra por qué «contar lo que se ve» falla. Desde una vista fija se pierde justo lo escondido.
- Casos vistos: Naranjas, Andenes, Andamio, Cubo pintado, Torre con n = 3; los seis «Mostrar»; cubo con n = 1, 4 y 6; naranjas, andamio y andenes con n = 6; torre con n = 6 · capturas abiertas: 24 · tema oscuro: sí (cubo, andamio) · giro: sí (los cinco)
- Recalculado aparte:
  - Naranjas: 1 + 4 + 9 = 14 (antes 5, +9); n = 5 → 55 (30 + 25); n = 6 → 91, interiores 1 + 4 + 9 + 16 = 30 · la mesa dice lo mismo · coincide sí.
  - Andenes n = 3: 3 × (1 + 2 + 3) = 18 (antes 9, +9); n = 6: 3 × 21 = 63; escondido 1 con n = 3 · sí.
  - Andamio: 12 + 8(n − 1): 28 con n = 3, 52 con n = 6; tubos de dos pisos 4(n − 1): 8 y 20 · sí.
  - Cubo: n = 3 → 8, 12, 6, 1; n = 4 → 8, 24, 24, 8; n = 6 → 96 de una cara; una cara supera a dos desde n = 5 · sí.
  - Torre: n + 4 · n(n − 1)/2 = 15 con n = 3 y 66 con n = 6; escondidos n − 1 (2 y, con n = 5, 4); con n = 3 hay 4 cubos de 2 caras al aire y ninguno de 1 ni de 3 · sí.
  - Reto 3 (mismo total con la misma n): naranjas y andenes dan 30 con n = 4; andenes y torre dan 45 con n = 5 · sí.
- Regla 3: no adelanta. Las Predice 1, 2 y 3 son fósforos (61), velitas (31) y chapitas (110); ningún patrón de la mesa las reproduce.
- Problemas:
  - [media] La torre rotulaba la columna y solo tres de sus cuatro brazos, mientras la lectura dice «3 + 4 × 3»: quien suma los rótulos obtiene 12, no 15 (`nucleo/patrones3d.js`, etiquetas de «torre») — corregido: sí (se agregó el rótulo del cuarto brazo; comprobado con n = 3 y n = 6, armado y desarmado: `x-torre-4rot.png`, `x-torre6.png`, `x-torre6-sep.png`).
  - [media] «3 caras», «2 caras» y «1 cara» no hacen nada en Naranjas ni en Andamio (la lectura avisa: «Las caras se cuentan en los patrones de cubos») y en la Torre de n = 3 dos de las tres dan 0 — corregido: no (no se puede esconder un control por caso: depende de `app/teoria.js`).
  - [baja] En el cubo de lado 4 armado, el rótulo «1 cara» queda atenuado detrás del tablero (`x-cubo4-partes.png`); desarmado se lee bien — corregido: no (posición del rótulo en el motor; propuesta: subirlo 0,5).
  - [baja] En andenes con n = 6, la llama de utilería queda detrás del tercer rótulo «21» y lo atenúa (`x-andenes6-partes.png`) — corregido: no (decorado de la pieza).
  - [baja] La pirámide de 6 pisos casi toca el toldo del puesto (`x-naranjas6-2caras.png`); se ve, pero justo — sin cambio.
- Lista para aprobar tal cual: sí en contenido; **falta la decisión de Gerson sobre los retos heredados** (ver «Preguntas abiertas»).
- Mejor captura para mostrar el problema (si hay): `$A/razon/inductivo/05-torre.png` (antes: cuatro rótulos «3» para 15 cubos) y `$A/razon/inductivo/x-naranjas6-2caras.png` (control sin efecto).
- No miré: los retos 2 y 3 en la app (piden guardar; los comprobé con cuentas, no con clics); abrir un caso guardado con la mesa vieja; n = 1 y 2 en naranjas, andenes, andamio y torre; el tema oscuro de los otros tres patrones.

## razonamiento-matematico.traslados-y-puntos-cardinales · «La ruta en la maqueta» (id `ruta-en-la-maqueta`, pieza `rm-rutas-3d`)
- Veredicto: las dos — mototaxi y lancha viven en un plano (la vista «Mapa» de la propia mesa es la que mejor enseña camino contra distancia, y la maqueta solo agrega edificios que tapan); el dron (tercer tramo hacia arriba, √(4² + 2² + 1²)) y la sombra (el Sol en el cielo) sí necesitan profundidad.
- Casos vistos: Mototaxi, Lancha, Dron, Sombra; vistas Maqueta, Mapa y «Del que viaja»; ruta completa y sombra a las 8:00, 12:00, 13:36 y 16:00 · capturas abiertas: 18 · tema oscuro: sí (sombra, mototaxi) · giro: sí (los cuatro)
- Recalculado aparte:
  - Mototaxi 4 E, 2 N, 1 O: camino 7, neto (3, 2), d = √13 · la mesa dice 7 y √13 · coincide sí. Lancha 4 E, 2 S, 1 O: √13 km · sí. Lancha a 5 km: neto 4 E y 3 S (e = 4, n = 3, k = 0) · sí.
  - Dron 4 E, 2 N, 1 arriba: √21; reto 3: 2² + 2² + 1² = 9 · sí.
  - Sombra (poste 1,2 m, equinoccio, 15,5° sur): mediodía 1,2 · tan 15,5° = 0,333 m al sur; 15:16 → H = 49°, punta (1,43 E; 0,33 S), largo 1,47 m; 16:00 → 2,18 m · la mesa dice 0,3, 1,5 y 2,2 · sí.
- Regla 3: no adelanta. La Predice de la idea 1 es 3 E, 4 N, 3 O (termina a 4); el segundo tramo de la mesa llega solo a 3.
- Problemas:
  - [media] El rumbo de la sombra salía como «suroeste» o «sureste» todo el día salvo al mediodía: a las 8:00 y a las 16:00 la sombra se aparta 81° del sur (apunta casi al oeste y al este) y la lectura decía «suroeste» y «sureste», en una unidad de puntos cardinales (`nucleo/rutas3d.js`, `hacia`) — corregido: sí (ahora es «oeste»/«este» cuando se aparta más de 67,5° del sur, «suroeste»/«sureste» entre medio y «sur» al mediodía; ajusté la prueba `nucleo/rutas3d.test.js` con los rumbos nuevos).
  - [media] El «bien» del reto de la sombra decía, sin condición, «Es mediodía. El lado contrario de la sombra señala el norte»: a 15,5° sur eso falla de noviembre a enero, cuando el Sol del mediodía pasa por el sur; la mesa es un equinoccio y no lo decía (`traslados-y-puntos-cardinales.js`, invitación 4) — corregido: sí («Es mediodía. En marzo, en el sur del Perú, el Sol pasa por el norte y la sombra apunta al sur.»). Queda sin decir en la consigna qué día es; solo lo dice el toque sobre el Sol.
  - [baja] El texto alternativo decía «a las 15 horas» cuando la lectura marcaba 15:16 (truncaba la hora y daba el largo de las 15:16) — corregido: sí (ahora dice la misma hora que la lectura, «a las 15:16»; ajusté la expresión de `nucleo/kit/piezas/rm-rutas-3d.test.js`).
  - [media] En la maqueta del mototaxi la ruta ocupa un rincón chico entre edificios y, con la ruta completa, el rótulo del tercer tramo («1 O») no se ve; en «Mapa» sí (`$A/razon/traslados/x-moto-fin.png` contra `x-moto-mapa.png`) — corregido: no (cámara y rótulos de la pieza; propuesta: acercar la cámara a la ruta o bajar los edificios vecinos).
  - [baja] La lancha arranca con la maqueta girada 128°: el norte queda abajo a la izquierda y el este arriba (`01-lancha.png`); obliga a leer la rosa, pero choca con «el norte va arriba» — corregido: no (vista inicial del motor; decisión de diseño, propuesta: arrancar con el norte arriba como los otros casos).
  - [baja] En «Sombra» los tres controles de tramo no hacen nada (la consigna lo avisa) y la vista «Del que viaja» solo baja la cámara — corregido: no (depende de `app/teoria.js`).
  - [baja] Etiquetas de control largas y con paréntesis: «2.º tramo: norte (lancha: sur)», «3.º tramo: oeste (dron: arriba)»; y la lectura «camino = 7» va sin unidad — corregido: no (una etiqueta no cambia por caso).
  - [baja] La sombra no pertenece a ninguna idea de la unidad (la mesa está en la idea 1, «Lo caminado y dónde terminas») — sin cambio; aviso.
- Lista para aprobar tal cual: sí, con las tres correcciones hechas; conviene que Gerson vea la maqueta del mototaxi.
- Mejor captura para mostrar el problema (si hay): `$A/razon/traslados/x-moto-fin.png` (ruta chica, falta «1 O») y `$A/razon/traslados/03-sombra-giro.png` (antes del cambio: 16:00, «hacia el sureste»).
- No miré: el reto 5 (guardar dos viajes); tramos en 0 (n = 0 o k = 0) en la figura; «Del que viaja» en dron; el tema oscuro de lancha y dron; el toque sobre el Sol y el poste.

## razonamiento-verbal.textos-discontinuos · «Del mapa al terreno» (id `mapa-3d`, pieza `rv-mapa-3d`)
- Veredicto: 3D — la mesa contrasta el mapa plano (el texto discontinuo) con el terreno que representa: al levantarlo se ve qué dice una curva de nivel y qué no. En una vista fija se pierde la comparación entre hoja y relieve; el mapa solo, sin levantar, ya es el 2D.
- Casos vistos: Cerro, Quebrada, Dos cumbres, Casa, Corte A–B; frases A, B, C y D del cerro · capturas abiertas: 13 · tema oscuro: sí (dos cumbres, casa) · giro: sí (los cinco)
- Recalculado aparte:
  - Cerro: cumbre 3800 + 375 = 4175 m → pasa la curva de 4150 y no llega a 4200: «mide 4170» no lo dice el mapa y «pasa de 4200» choca; persona en 30 %: 3800 + 375 · e^(−(368/430)²) = 3980 m → «3950 a 4000 m» · coincide sí.
  - Dos cumbres: las dos 3800 + 320 = 4120 m; pueblo a 411 m de la oeste y 922 m de la este; desde 30 %: suelo 3873 m, ángulos atan(247/270) = 42° y atan(247/674) = 20° · la mesa dice «oeste 42° · este 20°» · sí. El reto 3 (verlas iguales) solo se cumple en 68 % (32,8° y 32,8°).
  - Casa: sala 5,5 × 3,5 = 19,25 m², cocina 4,5 × 3,5 = 15,75 m² · sí.
  - Quebrada: persona en 30 %: 3605 + 102 + 82 = 3789 m → «3750 a 3800 m»; el río baja de 3809 m (este) a 3605 m (oeste) · sí.
  - Corte: con la línea en 30 % (z = −96 m) no toca la laguna (el agua empieza hacia z ≈ −46 m): «choca»; desde 42 % la cruza · sí (el motor da «dice» en 60 %).
- Regla 3: no adelanta. La Predice de la idea 4 es el mural de una cooperativa; la mesa trabaja con otros soportes.
- Regla 5: cumplida. Los cinco lugares son inventados y lo dice la consigna; no hay texto de lectura ni figura de examen.
- Problemas:
  - [baja] Al girar, dos rótulos se pisan: en el cerro «3850» queda debajo de «3950 a 4000 m» (`$A/razon/textos/00-cerro-giro.png`) y en dos cumbres una cota «4120 m» queda detrás de «oeste 42° · este 20°» (`02-dos-cumbres-giro.png`); en la casa girada «Cocina: 15,75 m²» queda detrás de una pared — corregido: no (posición de rótulos de la pieza).
  - [baja] El reto 3 solo se cumple en un valor del recorrido (68 %); con pasos de 2 % se encuentra, pero es fino — corregido: no (propuesta: aceptar diferencia menor que 2°).
  - [baja] «Curva de nivel» y «cota» solo viven en esta mesa y en el glosario; el examen de RV usa tablas, gráficos e infografías, no mapas topográficos — sin cambio; es la apuesta de la mesa y el contraste «lo dice / choca / no lo dice» sí es de la idea 4.
- Lista para aprobar tal cual: sí (ver «Preguntas abiertas» por la mesa que salió).
- Mejor captura para mostrar el problema (si hay): `$A/razon/textos/02-dos-cumbres-giro.png`.
- No miré: las frases B, C y D de quebrada, dos cumbres, casa y corte en pantalla (sus veredictos los revisé con el motor y con mis cuentas, no con captura); el reto 6 (guardar); el recorrido en la casa; el tema oscuro de cerro, quebrada y corte; «Levantar» en 0 % y en 100 % pausado.

## Preguntas abiertas

### razonamiento-inductivo: la mesa nueva absorbió «El cubo que crece»
Qué encontré (con `git diff origin/main...HEAD` sobre la unidad; la rama `origin/mesa7/razonamiento-inductivo` no existe en este clon):
- **El id se conserva** (`cubo-que-crece`), cambian título y pieza (`rm-cubitos-3d` → `rm-patrones-3d`). Un caso guardado antes, sin `caso`, se abre como cubo; los valores viejos de «Resaltar» (0 y −1) se traducen; «Separar» viejo (0 a 4) se recorta a 1.
- **Los retos no conservan posición.** La app guarda los retos logrados por número dentro del id de la mesa (`st.lab.logradas[id]`, `app/teoria.js:1109`). Antes eran 5 y ahora 6, en otro orden: quien logró el reto 1 viejo (cubo de lado 4 sin pintar) verá marcado «Arma la pirámide de 55 naranjas»; el 2 viejo (36 cubitos de dos caras) marca «patrón que agrega siempre lo mismo», y así. Dos retos sobreviven con otro número (el viejo 1 es el nuevo 4; el viejo 4 es el nuevo 5).
- **Se perdió:** tres retos del cubo (36 cubitos con dos caras = 12 · (n − 2); el cubo de lado 2 sin cubitos de dos caras; guardar lados 3 y 4 para ver que las esquinas siguen en 8 y las caras saltan de 6 a 24); la lectura que mostraba siempre los cuatro grupos (ahora solo en «Por partes»); el cubo como caso inicial (ahora es el cuarto patrón y se entra por «Naranjas» en modo «Lo nuevo»); el rótulo «n = …» junto al cubo; el separar manual por pasos (ahora se desarma solo, con pausa).
- **Se ganó:** cuatro patrones más, tres ideas en vez de una (1, 2 y 3), y el reto «mismo total con la misma n» que sí es de la idea 2 (tres casos no prueban).

Recomendación: mantener la mesa nueva y el id, y **reordenar los retos** para que el viejo 1 y el viejo 4 queden en sus números (cubo sin pintar primero; «más de una cara que de dos» cuarto), y recuperar como reto 2 el de «36 cubitos con dos caras», que era el único que pedía la regla de las aristas y cabe en la mesa nueva. Así el avance guardado de quien ya jugó sigue teniendo sentido en tres de cinco retos. Si en la app todavía no hay alumnos con avance guardado en esta mesa (piloto sin empezar), el orden actual no hace daño y solo recomendaría recuperar el reto de las aristas. No lo cambié: el encargo pide no tocar el orden de los retos.

### textos-discontinuos: salió «El gráfico de la cooperativa» para dar sitio a la nueva
Qué encontré:
- La mesa que salió (`id: 'clave'`, idea 2 «La clave del gráfico») sigue definida en el archivo (`mesaClave`) y solo se quitó de la lista. Enseñaba que **cortar el eje exagera**: quinua vendida, Puno 82 t y Juliaca 88 t, con el eje desde 0, 60 u 80 t (tres opciones, tres retos: verla cuatro veces más larga, exagerar menos, guardar dos ejes).
- Es el mismo juego del momento «Juega» de la idea 2 (`JUEGO_2` sin misión), que sigue en la teoría.
- La mesa nueva (idea 4) **no** lo cubre: trata de qué dice y qué no dice un mapa. Quien lo cubre es **«El eje libre»** (`eje-libre`, también idea 2, sigue en el laboratorio): mismo gráfico y mismos números, eje continuo de 0 a 80 t de 2 en 2 (incluye 60 y 80), más la venta de Juliaca movible y la comparación «se ve / es». Todo lo que hacía «clave» se puede hacer ahí.
- Lo que se pierde de verdad: los tres retos de «clave» y, si alguien los tenía, sus retos logrados y casos guardados con ese id (quedan huérfanos, no se borran).
- El tope de 5 mesas es una regla del validador (`nucleo/teoria.js:402`); no cabe una sexta.
- Regla 5: ni la mesa que salió ni la nueva usan textos de lectura de examen. La cooperativa es «un caso ficticio» y los mapas son «lugares inventados»; las dos lo dicen en pantalla.

Recomendación: está bien como quedó; no la recuperaría. Era la mesa más prescindible de las cinco (duplicaba el «Juega» de su idea y quedaba contenida en «El eje libre»), mientras que las otras cuatro son la única mesa de su idea o aportan un gesto propio. Si Gerson quiere conservar algo, lo más barato es pasar a «El eje libre» el reto «deja el eje a medio camino: que exagere, pero menos», que es el único matiz que esa mesa no pide hoy.
