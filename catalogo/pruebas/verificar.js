// Verificadores del banco de pruebas de entrada y salida (catalogo/pruebas/<curso>.json).
// Regla 1: la respuesta de cada ítem la calcula el motor de su plantilla, nunca se escribe a mano
// sin comprobar. Cada verificador recibe los motores y los datos del ítem (el campo "datos" de
// cada forma, los mismos números del enunciado) y devuelve:
//   { correcta, errores: { <código de error>: valor } }
// donde un valor numérico se compara con el "valor" de la opción y un texto, con su "clave"
// (o su "texto", si no tiene clave). Lo prueba catalogo/pruebas/pruebas.test.js.
// Aritmética no tiene motor propio (porcentajes-sucesivos es un generador que no expone sus
// cuentas): sus ítems se recalculan aquí con factores exactos, otro camino que el del generador.
'use strict';
const path = require('node:path');

const cache = {};
const motor = id => (cache[id] = cache[id] || require(path.join(__dirname, '..', '..', 'plantillas', id, 'motor.js')));
const PI = Math.PI;
// Número como lo escribe la app y el enunciado: coma decimal, signo menos tipográfico.
const num = x => { const r = Math.round(x * 1e6) / 1e6; return (r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ','); };
const menosGramos = g => Object.entries(g).sort((a, b) => a[1] - b[1])[0][0];
const punto = (x, y) => `(${num(x)}; ${num(y)})`;

const V = {
  // ---------------- Física ----------------
  'fis-01': d => {
    const M = motor('mruv');
    return { correcta: M.pendiente(d.t1, d.x1, d.t2, d.x2),
      errores: { 'G2-altura-entre-tiempo': d.x2 / d.t2, 'G2-pendiente-es-altura': d.x2, 'G2-lee-el-eje': d.x1 } };
  },
  'fis-02': d => {
    // Velocidad en un instante después de la cima: v = v0 − g·t (el motor no deja que se quede arriba).
    const M = motor('mruv'), lv = M.lanzamientoVertical({ v0: d.v0 }), v = M.movil(lv.movil).v(d.t);
    if (!(d.t > lv.tSubida)) throw new Error('el instante debe ser después de la cima');
    const k = x => `${x < 0 ? 'abajo' : x > 0 ? 'arriba' : 'quieta'}-${num(Math.abs(x))}`;
    return { correcta: k(v), errores: { 'K3-aceleracion-en-sentido-del-movimiento': k(d.v0 + 10 * d.t),
      'C1-aceleracion-cero-en-la-cima': 'quieta-0', 'signo-de-la-velocidad': k(-v) } };
  },
  'fis-03': d => {
    const r = motor('dinamica').plano({ m: d.m, angulo: d.angulo, mus: 0, v0: 1 });
    return { correcta: r.N, errores: { 'N-igual-mg': r.errores.normalIgualPeso, 'sen-cos-cambiados': r.errores.senCosCambiados, 'normal-cero-si-se-mueve': r.errores.normalCero } };
  },
  'fis-04': d => {
    const r = motor('dinamica').empujon({ m: d.m, F: d.F, dur: d.dur, muk: 0 });
    const igual = [2, 5, 20].every(k => Math.abs(r.v(d.dur * k) - r.v(d.dur)) < 1e-9 && r.a(d.dur * k) === 0) && r.v(d.dur) > 0;
    return { correcta: igual ? 'misma' : 'cambia', errores: { 'D2-la-fuerza-se-gasta': 'frena', 'D1-movimiento-necesita-fuerza': 'para', 'sigue-acelerando': 'acelera' } };
  },
  'fis-05': d => {
    const r = motor('energia').potencia({ m: d.m, h: d.h, t: d.t, eficiencia: d.eficiencia / 100 });
    return { correcta: r.Pconsumida, errores: { 'ignora-eficiencia': r.Putil, 'multiplica-eficiencia': r.Putil * r.eficiencia, 'W15-energia-por-potencia': r.W } };
  },
  'fis-06': d => {
    const C = motor('calorimetria');
    const r = C.equilibrio([{ id: 'h', sustancia: 'agua', m: d.mHielo, T: 0, fase: 'hielo' }, { id: 'a', sustancia: 'agua', m: d.mAgua, T: d.TAgua }]);
    if (!(r.hielo > 0)) throw new Error('el ítem supone que queda hielo sin derretir');
    const Lf = C.CONSTANTES.Lf, Q = d.mAgua * d.TAgua;
    return { correcta: r.T, errores: {
      'Q7-olvida-calor-latente': Q / (d.mAgua + d.mHielo),               // mezcla como si fuera agua a 0 °C
      'Q4-promedio-simple': d.TAgua / 2,
      'Q8-no-revisa-si-alcanza': (Q - d.mHielo * Lf) / (d.mAgua + d.mHielo), // la ecuación de siempre, sin ver si alcanza
    } };
  },
  'fis-07': d => {
    // B1 en serie con un grupo en paralelo; se agrega una bombilla más al grupo.
    const M = motor('circuitos-cc');
    const c = cuarta => ({ tierra: 'n', ramas: [{ id: 'pila', tipo: 'pila', a: 'n', b: 'p', fem: d.fem, r: 0 },
      { id: 'B1', tipo: 'resistencia', a: 'p', b: 'y', R: d.R }, { id: 'B2', tipo: 'resistencia', a: 'y', b: 'n', R: d.R },
      { id: 'B3', tipo: 'resistencia', a: 'y', b: 'n', R: d.R }, { id: 'B4', tipo: 'resistencia', a: 'y', b: 'n', R: d.R, abierta: !cuarta }] });
    const antes = M.resolver(c(false)), despues = M.resolver(c(true));
    const cmp = (a, b) => (b > a + 1e-9 ? 'mas' : b < a - 1e-9 ? 'menos' : 'igual');
    return { correcta: `serie-${cmp(antes.ramas.B1.P, despues.ramas.B1.P)}|paralelo-${cmp(antes.ramas.B2.P, despues.ramas.B2.P)}`,
      errores: { 'C5-toda-la-corriente-a-B2': 'serie-igual|paralelo-menos', 'C5-bombilla-independiente': 'serie-igual|paralelo-igual', 'C1-pila-corriente-constante': 'serie-menos|paralelo-menos' } };
  },
  'fis-08': d => {
    const im = motor('optica-lente-delgada').imagen(d.o, d.f, 1);
    return { correcta: im.i, errores: { 'lente-suma-inversas': 1 / (1 / d.f + 1 / d.o), 'objeto-lejano-en-el-foco': d.f, 'imagen-espejo': d.o } };
  },
  'fis-10': d => {
    // Baja h sin roce desde el reposo (tobogán o columpio): la rapidez abajo solo depende de h.
    const E = motor('energia'), g = E.G, v = E.rapidez(d.h, 0, 0, g);
    return { correcta: v, errores: { 'energia-sin-raiz': 2 * g * d.h, 'energia-sin-mitad': Math.sqrt(g * d.h), 'energia-v-igual-gh': g * d.h } };
  },
  'fis-09': d => {
    const E = motor('optica-espejo-esferico'), im = E.imagen(d.o, d.f, 1), ds = E.describir(im);
    const lugar = !im.real ? 'detras' : im.i > 2 * d.f ? 'mas-alla-de-C' : im.i > d.f ? 'entre-F-y-C' : 'otra';
    return { correcta: `${lugar}|${ds.derecha ? 'derecha' : 'invertida'}|${ds.tamano}`,
      errores: { 'S1-en-la-superficie': 'superficie', 'S6-detras-como-lente': 'detras', 'S5-zona': 'entre-F-y-C|invertida|menor' } };
  },

  // fis-11 a fis-15: escenas de electricidad, magnetismo y física moderna (en "reserva": las formas tienen un tope de 10).
  'fis-11': d => {
    // Dos esferas que se tocan: la carga se reparte hasta igualar el potencial (motor contacto). Se pide la de la chica (1).
    // Las cargas van en nC: el reparto es proporcional, así que el motor (en µC) da la misma cuenta con los números en nC.
    const r = motor('electrostatica').contacto(d.Q1, d.R1cm / 100, d.Q2, d.R2cm / 100);
    if (!(d.R1cm < d.R2cm)) throw new Error('la esfera 1 debe ser la chica');
    return { correcta: r.Q1f, errores: { 'EL8-se-reparte-por-igual': r.errores.mitades, 'EL8-la-chica-se-queda-con-mas': r.errores.alReves.Q1f,
      'EL8-toda-pasa-a-la-grande': r.errores.todaPasa.Q1f } };
  },
  'fis-12': d => {
    // Punto medio entre dos cables con corrientes opuestas e iguales (ida y vuelta), separados d cm; en µT.
    const r = motor('magnetismo').puntoMedio(d.I, -d.I, d.dcm / 100), uT = x => x * 1e6;
    if (!r.seSuman) throw new Error('las corrientes deben ser opuestas');
    return { correcta: uT(r.B), errores: { 'MG5-opuestas-se-anulan': uT(r.errores.seAnulan),
      'MG-usa-la-distancia-entre-cables': uT(r.errores.distanciaEntreCables), 'MG-hilo-uno-sobre-d2': uT(r.errores.unoSobreD2) } };
  },
  'fis-13': d => {
    // Electroimán que se apaga: el flujo va de B·A a 0 (cara N: Φ > 0; cara S: Φ < 0) y Lenz da el sentido visto desde
    // él y el campo inducido. El enunciado pide el sentido visto desde detrás de la espira: el del motor, al revés.
    // La mano derecha invertida deja el sentido y da vuelta el campo (como en el paso 5 de la escena).
    const I = motor('induccion'), s = d.cara === 'N' ? 1 : -1, r = I.lenz(s * I.flujo(d.B0, d.A).Phi, 0);
    if (!r.refuerza) throw new Error('el flujo debe disminuir en valor absoluto (el campo inducido refuerza al del electroimán)');
    const atras = s => ({ horario: 'antihorario', antihorario: 'horario' }[s] || s), k = x => `${atras(x.sentido)}|${x.campoInducido}`;
    return { correcta: k(r), errores: { 'MG8-MG9-contra-el-campo': k(r.errores.contraElCampo),
      'MG-mano-derecha-invertida': `${atras(r.sentido)}|${r.errores.alReves.campoInducido}`, 'MG8-sin-corriente-al-alejar': k(r.errores.sinCorriente) } };
  },
  'fis-14': d => {
    // Dos luces sobre el mismo metal: la intensa bajo el umbral y la tenue sobre él (motor fotoelectrico, juego eV).
    const F = motor('fisica-moderna'), intensa = F.fotoelectrico(d.lIntensa, d.phi), tenue = F.fotoelectrico(d.lTenue, d.phi);
    if (intensa.emite || !tenue.emite || !(d.PIntensa > d.PTenue)) throw new Error('la luz intensa no debe arrancar electrones y la tenue sí');
    return { correcta: `solo-${F.region(d.lTenue).color}`, errores: { 'FM2-basta-subir-la-intensidad': `solo-${F.region(d.lIntensa).color}`,
      'FM2-intensidad-compensa-frecuencia': 'las-dos', 'FM-intensidad-minima': 'ninguna' } };
  },
  'fis-15': d => {
    // Luz de frecuencia f (en 10¹⁴ Hz) que entra a un medio de índice n: clave «rapidez|λ en nm redondeada|color» (la
    // región si λ/n cae fuera de lo visible; «cambia» si el error cambia la frecuencia y con ella el color).
    const O = motor('ondas-electromagneticas'), l0 = O.onda(d.f14 * 1e14, 'Hz').lambdaNm, r = O.medio(l0, d.n), e = r.errores;
    const v = x => `v${num(x / 1e8)}e8`, l = x => `l${Math.round(x)}`;
    const colorF = f => O.region(O.C / f).color;
    return { correcta: `${v(r.v)}|${l(r.lambdaNm)}|${r.color}`, errores: {
      'OE12-color-por-lambda-en-el-medio': `${v(e.cambiaColor.v)}|${l(e.cambiaColor.lambdaNm)}|${e.cambiaColor.color || O.region(e.cambiaColor.lambdaNm * 1e-9).region}`,
      'OE12-cambia-la-frecuencia': `${v(e.cambiaF.v)}|${l(e.cambiaF.lambdaNm)}|${colorF(e.cambiaF.f) === r.color ? r.color : 'cambia'}`,
      'OE-la-luz-siempre-va-a-c': `${v(e.nadaCambia.v)}|${l(e.nadaCambia.lambdaNm)}|${colorF(e.nadaCambia.f)}` } };
  },

  // fm-01 (tanda B2, Física moderna): la dilatación del tiempo, calculada aquí.
  'fm-01': d => {
    const g = 1 / Math.sqrt(1 - d.b * d.b);
    return { correcta: g * d.t0, errores: { 'RE-INVERSO': d.t0 / g, 'RE-CUADRADO': g * g * d.t0, 'RE-OPINION': d.t0 } };
  },

  // fis-16 a fis-22: escenas de mecánica, ondas y calor que no tenían ítems (en "reserva": las formas tienen un tope de 10).
  'fis-16': d => {
    // Nudo con dos cuerdas (a1 la de la izquierda, a2 la de la derecha, con el techo): la más tensa sale del motor.
    // E8 al revés: la que sería la más tensa si las tensiones se intercambiaran (la más tendida).
    const r = motor('estatica').nudo({ m: d.m, a1: d.a1, a2: d.a2 }), inv = r.errores.invertidas;
    if (r.masTensa === 'iguales') throw new Error('el ítem supone cuerdas con tensiones distintas');
    return { correcta: r.masTensa, errores: { 'E8-cuerda-mas-vertical-menos-tensa': inv.T1 > inv.T2 ? 'cuerda 1' : 'cuerda 2',
      'E8-tensiones-como-numeros': 'iguales', 'E7-tension-depende-del-largo': 'no-se-sabe' } };
  },
  'fis-17': d => {
    // Choque plástico en una recta: el 2 está quieto (v2 = 0).
    const r = motor('choques').choque({ m1: d.m1, v1: d.v1, m2: d.m2, v2: 0, e: 0 });
    if (!r.juntos) throw new Error('el ítem supone que quedan juntos');
    return { correcta: r.v1f, errores: { 'M1-sigue-igual': r.errores.sigueIgual, 'promedio-sin-masas': r.errores.promedioSinMasas,
      'M5-conserva-ec-plastico': r.errores.conservaEc } };
  },
  'fis-18': d => {
    // Recipiente de dos tramos: el de abajo, ancho, con techo a la altura d.techo; encima, un tubo angosto lleno hasta H.
    // El sensor está en la pared del tramo ancho (x en el modelo), bajo el techo, a d.y del fondo.
    const r = motor('fluidos').recipiente({ secciones: [{ alto: d.techo, ancho: d.ancho }, { alto: d.altoTubo, ancho: d.anchoTubo }], H: d.H });
    const p = r.presionEn(d.x, d.y);
    if (!p.bajoTecho) throw new Error('el sensor debe estar bajo el techo');
    return { correcta: p.P, errores: { 'F4-h-hasta-el-techo': p.errores.hHastaTecho, 'h-desde-el-fondo': p.errores.hDesdeFondo,
      'F7-igual-en-todo': p.errores.igualEnTodo } };
  },
  'fis-19': d => {
    // Péndulo con π² = 10 (convención de examen, pi2); se cambia la esfera por otra más pesada con el mismo largo.
    const M = motor('mas'), m1 = d.m1g / 1000, m2 = d.m2kg !== undefined ? d.m2kg : d.m2g / 1000;
    const a = { L: d.L, m: m1, pi2: true }, b = { L: d.L, m: m2, pi2: true };
    const T1 = M.pendulo(a).T, c = M.comparar('pendulo', a, b), e = c.errores;
    return { correcta: M.pendulo(b).T, errores: { 'O3-pendulo-pesada-mas-lenta': T1 * e.pesadaMasLenta,
      'O3-pendulo-pesada-mas-rapida': T1 * e.pesadaMasRapida, 'pendulo-T-raiz-m-como-resorte': T1 * e.formulaResorte } };
  },
  'fis-20': d => {
    // Carrera de pulsos (motor carrera): la mano más rápida (pulso más angosto), un pulso más alto, el doble de tensión y
    // el doble de masa por metro. Llega antes el que da el motor; se comprueba que los cambios de la mano no adelantan nada.
    const r = motor('ondas').carrera({ L: d.L, base: { T: d.T, mu: d.mu, A: d.A, ancho: d.ancho }, cambios: [
      { nombre: 'mano-rapida', cambio: { ancho: d.ancho / 2 } }, { nombre: 'mano-alta', cambio: { A: 2 * d.A } },
      { nombre: 'tensar', cambio: { T: 2 * d.T } }, { nombre: 'mas-pesada', cambio: { mu: 2 * d.mu } }] });
    if (!['mano-rapida', 'mano-alta'].every(n => r.igualQueBase.includes(n)) || !(r.llegada['mas-pesada'] > r.llegada.base)) throw new Error('la carrera no da lo que supone el ítem');
    return { correcta: r.primero, errores: { 'ON1-ON2-mano-mas-rapida': 'mano-rapida', 'ON1-ON3-mano-mas-alta': 'mano-alta', 'ON4-cuerda-mas-pesada': 'mas-pesada' } };
  },
  'fis-21': d => {
    // Peso en otro planeta (kM masas y kR radios de la Tierra; el triple se escribe en palabras, por eso van en el modelo);
    // el peso en la Tierra del enunciado es m·g₀. olvida-la-masa: el mismo cálculo con la masa de la Tierra (kM = 1).
    const G = motor('gravitacion'), r = G.planeta({ kM: d.kM, kR: d.kR }), e = r.errores, g0 = G.planeta({}).g;
    if (Math.abs(d.m * g0 - d.P) > 1e-9) throw new Error('el peso en la Tierra no es m·g₀');
    return { correcta: d.m * r.g, errores: { 'G4-olvida-el-radio': d.m * e.soloMasa, 'G3-radio-sin-cuadrado': d.m * e.radioLineal,
      'olvida-la-masa': d.P * G.planeta({ kM: 1, kR: d.kR }).g / g0 } };
  },
  'fis-22': d => {
    // Primera ley con Q y W del enunciado. Se comprueba que son los de un isobárico de helio (monoatómico) a la presión y
    // el volumen del modelo (kPa y L): el calor dado produce justo ese trabajo.
    const T = motor('termodinamica'), r = T.primeraLey({ Q: d.Q, W: d.W });
    const pr = T.proceso({ tipo: 'isobarico', P1: d.P, V1: d.V1, T1: d.T1, Q: d.Q });
    if (Math.abs(pr.W - d.W) > 1e-6 || Math.abs(pr.dU - r.dU) > 1e-6) throw new Error('Q y W no son los de un isobárico monoatómico');
    if (!(pr.final.T > 273 && pr.final.T < 400)) throw new Error('la temperatura final no es realista');
    return { correcta: r.dU, errores: { 'T8-todo-el-calor-a-energia-interna': r.errores.olvidaTrabajo, 'T9-suma-el-trabajo': r.errores.signoCambiado,
      'dU-cero-a-presion-constante': 0 } };
  },

  // ---------------- Química ----------------
  'qui-01': d => {
    const L = motor('limitante-particulas'), r = L.reaccion(d.reaccion);
    const lim = L.porParticulas(r, d.moleculas).limitantes;
    return { correcta: lim.join('+'), errores: { 'ES20-menor-cantidad': `${d.otro}-cantidad`, 'ES21-menor-coeficiente': `${d.otro}-coeficiente`, 'ES22-se-acaban-los-dos': 'los-dos' } };
  },
  'qui-02': d => {
    const L = motor('limitante-particulas'), r = L.reaccion(d.reaccion), res = L.porMasas(r, d.gramos);
    const [P] = r.productos, [cP, fP] = P;
    const [lim] = res.limitantes;
    if (menosGramos(d.gramos) === lim) throw new Error('el ítem debe tener el limitante con más gramos (así ES20 se distingue)');
    // ES20: se toma como limitante al reactivo con menos gramos.
    const menos = menosGramos(d.gramos), cMenos = r.reactivos.find(x => x[1] === menos)[0];
    return { correcta: res.forman[fP], errores: {
      'ES20-menor-cantidad': d.gramos[menos] / r.M[menos] / cMenos * cP * r.M[fP],
      'ES15-suma-de-masas': res.antes,
      'sin-coef-producto': d.gramos[lim] / r.M[lim] * r.M[fP],          // pasa a moles, pero usa 1 a 1 con el producto
    } };
  },
  'qui-03': d => {
    // 3 dic (etapa 12): el tanque se enfría; ningún ítem invita a calentar un recipiente cerrado (seguridad).
    if (!(d.T2C < d.T1C)) throw new Error('qui-03: el tanque rígido tiene que enfriarse, no calentarse');
    const t = motor('gases').tanque({ Pman1: d.Pman1, T1C: d.T1C, T2C: d.T2C });
    return { correcta: t.Pman2, errores: { 'usa-presion-manometrica': t.conManometrica, 'rigido-presion-fija': d.Pman1, 'usa-celsius': t.conCelsiusAbs - 1 } };
  },
  'qui-04': d => {
    const r = motor('soluciones').mezclar(d.soluciones.map(s => [s.M, s.mL]));
    return { correcta: r.M, errores: { 'mezcla-promedio-simple': r.errores.promedioSimple, 'SO7-suma-concentraciones': r.errores.sumaConcentraciones, 'SO7-moles-como-concentracion': r.errores.moles } };
  },
  'qui-05': d => {
    const r = motor('soluciones').solucion({ soluto: d.soluto, g: d.g, gSolvente: d.gAgua });
    return { correcta: r.pctMasa, errores: { 'pct-sobre-solvente': r.errores.pctSobreSolvente, 'confunde-soluto-solvente': 100 * d.gAgua / r.gSolucion } };
  },
  'qui-06': d => {
    const r = motor('equilibrio-quimico').perturbar('A(g) ⇌ B(g)', { moles: { A: d.A, B: d.B }, V: 1, K: d.K }, { agregar: { A: d.agregaA } });
    const k = (a, b) => `${num(a)}-${num(b)}`, total = d.A + d.B + d.agregaA;
    if (Math.abs(d.B / d.A - d.K) > 1e-9) throw new Error('el estado inicial no está en equilibrio');
    return { correcta: k(r.final.moles.A, r.final.moles.B), errores: {
      EQ3: k(r.instante.moles.A, r.instante.moles.B), EQ6: k(d.A, d.B + d.agregaA), EQ1: k(total / 2, total / 2) } };
  },
  'qui-07': d => {
    const r = motor('acidos-bases').razonH(d.pH1, d.pH2);
    return { correcta: r.veces, errores: { 'AB4-escala-lineal': r.errores.resta, 'AB4-razon-de-pH': r.errores.razonPH, 'AB5-mas-pH-mas-H': 1 / r.veces } };
  },
  'qui-09': d => {
    const K = motor('cinetica'), r = K.factor(d.ordenes, d.factores);
    const coef = K.factor(d.coeficientes, d.factores).valor; // CI9: los coeficientes de la ecuación como órdenes
    return { correcta: r.valor, errores: { 'orden-uno': r.sinExponentes, 'suma-factores': Object.values(d.factores).reduce((a, b) => a + b, 0), CI9: coef } };
  },
  'qui-10': d => {
    const n = d.tiempo / d.vidaMedia, r = motor('cinetica').fraccionQueda(n);
    if (!Number.isInteger(n)) throw new Error('el tiempo debe ser un número entero de vidas medias');
    return { correcta: 100 * r.valor, errores: { 'vidas-medias-restando': 100 * r.restando, 'vidas-medias-dividiendo': 100 * r.dividiendo, 'una-vida-media': 50 } };
  },
  'qui-08': d => {
    const C = motor('celda-galvanica'), p = C.pila(d.metal, 'Ag');
    if (Math.abs(p.Eanodo - d.Eanodo) > 1e-9 || Math.abs(p.Ecatodo - d.Ecatodo) > 1e-9) throw new Error('los potenciales del enunciado no son los del motor');
    return { correcta: p.E, errores: { 'fem-multiplica-coeficientes': p.errores.multiplicaCoeficientes, 'fem-suma-sin-cambiar-signo': p.errores.sumaSinCambiarSigno, 'fem-resta-al-reves': p.errores.restaAlReves } };
  },
  // qui-11 a qui-17: escenas de química que no tenían ítems (en "reserva" del banco: las formas tienen un tope de 10).
  'qui-11': d => {
    // Al revés: de los electrones de un ion a su elemento. Se busca con el motor el Z cuyo ion da esos electrones
    // y esos neutrones; cada error es el Z cuyo error del motor da los mismos electrones. La clave es el símbolo.
    const T = motor('atomo-y-tabla'), m = d.ion.match(/^X\^(\d?)([+-])$/), carga = (m[1] ? Number(m[1]) : 1) * (m[2] === '+' ? 1 : -1);
    const buscar = (que) => {
      for (let Z = 1; Z <= 36; Z++) {
        let r; try { r = T.particulas({ Z, A: Z + d.neutrones, carga }); } catch { continue; }
        if (que(r)) return T.SIMBOLOS[Z];
      }
      throw new Error('ningún ion da esas partículas');
    };
    return { correcta: buscar(r => r.electrones === d.electrones), errores: {
      'carga-al-reves': buscar(r => r.errores['suma-carga-a-electrones'] === d.electrones),
      'ignora-la-carga': buscar(r => r.errores['ignora-la-carga'] === d.electrones) } };
  },
  'qui-12': d => {
    // Al revés: de los electrones de valencia de un ion XOₙ^q al aporte de X. La cuenta usa la valencia del O del
    // motor, y se comprueba que un elemento del motor con esa valencia da, en el Lewis, los electrones del enunciado.
    const E = motor('enlace'), m = d.formula.match(/^XO(\d)\^(\d?)([+-])$/), n = Number(m[1]), q = (m[2] ? Number(m[2]) : 1) * (m[3] === '+' ? 1 : -1);
    const vO = E.elemento('O').valencia;
    const vX = d.V - n * vO + q;
    const ok = Object.keys(E.DATOS).some(s => { if (E.elemento(s).valencia !== vX) return false;
      try { return E.lewis({ central: s, ligandos: Array(n).fill('O'), carga: q }).electrones === d.V; } catch { return false; } });
    if (!ok) throw new Error('ningún elemento del motor da ese ion');
    return { correcta: vX, errores: { 'ignora-la-carga': d.V - n * vO, 'carga-al-reves': d.V - n * vO - q } };
  },
  'qui-13': d => {
    // Combustión de un alcohol: O₂ por cada molécula de combustible (coeficientes del motor). Los errores salen del
    // motor por otros caminos: balancear el combustible sin su O, contar solo los O del CO₂ y dar átomos de O.
    const B = motor('balance-reacciones'), r = B.balancear(d.ecuacion), ec = B.ecuacion(d.ecuacion);
    const fs = [...ec.reactivos, ...ec.productos].map(t => t.f), k = f => r.coefs[fs.indexOf(f)];
    const comb = fs[0], at = B.especie(comb).atomos, oO2 = B.especie('O2').atomos.O;
    if (!at.O) throw new Error('el combustible debe tener oxígeno');
    const sinO = Object.entries(at).filter(([e]) => e !== 'O').map(([e, n]) => e + (n === 1 ? '' : n)).join('');
    const r2 = B.balancear(d.ecuacion.replace(comb, sinO));
    const porComb = k('O2') / k(comb);
    return { correcta: porComb, errores: {
      'olvida-el-O-del-combustible': r2.coefs[1] / r2.coefs[0],
      'solo-el-O-del-CO2': k('CO2') / k(comb) * B.especie('CO2').atomos.O / oO2,
      'cuenta-atomos-no-moleculas': porComb * oO2 } };
  },
  'qui-14': d => {
    // Gas recogido sobre agua: moléculas de vapor por cada 100 del gas seco = 100·Pv/(P − Pv) (Dalton). La Pv del
    // enunciado es la del motor (Antoine) redondeada a 0,1 mmHg; la cuenta usa la del enunciado.
    const r = motor('liquidos-y-solidos').gasSobreAgua(d.Ptotal, d.T);
    if (Math.abs(r.Pv - d.Pv) > 0.05) throw new Error(`la presión de vapor del enunciado (${d.Pv}) no es la del motor (${r.Pv})`);
    const seco = d.Ptotal - d.Pv, mitad = r.errores['reparte-a-medias'];
    return { correcta: 100 * d.Pv / seco, errores: { 'fraccion-sobre-la-total': 100 * d.Pv / d.Ptotal,
      'da-la-fraccion-del-otro-gas': 100 * seco / d.Ptotal, 'gas-agua-reparte-a-medias': 100 * mitad / (d.Ptotal - mitad) } };
  },
  'qui-15': d => {
    // Rendimiento con muestra impura. El teórico sale de la parte pura, con los coeficientes del motor de balance y
    // las masas molares del motor de rendimiento; se comprueba con R.pureza que la parte pura es la del motor.
    const R = motor('rendimiento-pureza'), Bm = motor('balance-reacciones'), b = Bm.balancear(d.ecuacion), ec = Bm.ecuacion(d.ecuacion);
    for (const [f, M] of Object.entries(d.masas)) if (R.masaMolar(f) !== M) throw new Error(`la masa molar de ${f} del enunciado no es la del motor`);
    const fs = [...ec.reactivos, ...ec.productos].map(t => t.f), reactivo = fs[0], kP = fs.indexOf(d.producto);
    const teo = m => m / R.masaMolar(reactivo) * b.coefs[kP] / b.coefs[0] * R.masaMolar(d.producto);
    const pura = R.pureza(d.muestra, d.pureza).pura, p = d.pureza / 100;
    const eta = 100 * d.real / teo(pura), sinP = 100 * d.real / teo(d.muestra);
    return { correcta: eta, errores: { 'olvida-pureza': sinP, 'multiplica-pureza': sinP * p, 'suma-porcentajes': sinP + 100 - d.pureza } };
  },
  'qui-16': d => {
    // Hidrólisis de un péptido cíclico: n uniones (las n − 1 de la cadena del motor más la que cierra el anillo),
    // un agua por unión, con la masa del agua del motor. El error de cadena lineal sale de hidrolisis del motor.
    const B = motor('biomoleculas'), agua = B.masa('H2O'), piezas = Array(d.n).fill('Gly');
    const lineal = B.hidrolisis(piezas, d.mol * B.peptido(piezas).M).gramosAgua;
    const uniones = B.enlacesCadena(d.n).enlaces + 1;
    return { correcta: d.mol * uniones * agua, errores: { 'cuenta-como-cadena-lineal': lineal, 'BMH7-un-agua': d.mol * agua, 'BM9-hidrolisis-sin-agua': 0 } };
  },
  'qui-17': d => {
    // Combustión completa con O₂ de sobra: los productos pesan el combustible más el O₂ que se gasta, no todo el O₂.
    const Q = motor('quimica-ambiente'), r = Q.balanzaCombustion(d.hc, d.masaComb, d.masaO2, 0, true);
    if (r.reparto.comb !== 0 || r.reparto.CO !== 0 || r.reparto.C !== 0 || !(r.reparto.O2 > 0)) throw new Error('la combustión debe ser completa y con O₂ de sobra');
    return { correcta: r.gases, errores: { 'ES15-suma-de-masas': d.masaComb + d.masaO2, 'productos-pesan-lo-del-combustible': d.masaComb,
      'olvida-el-agua': r.reparto.CO2 * Q.masaMolar({ C: 1, O: 2 }) } };
  },

  // ---------------- Geometría ----------------
  'geo-01': d => { const r = motor('ampliadora').segunMagnitud(d.area, d.k, 'area');
    return { correcta: r.resultado, errores: { 'GE1-area-como-lado': r.errores.lineal, 'GE2-cubo-en-area': r.errores.cubo } }; },
  'geo-02': d => { const r = motor('ampliadora').segunMagnitud(d.volumen, d.k, 'volumen');
    return { correcta: r.resultado, errores: { 'GE2-volumen-como-arista': r.errores.lineal, 'GE2-volumen-como-area': r.errores.cuadrado } }; },
  'geo-03': d => { const r = motor('ampliadora').conosParaLlenar(1, 1);
    // Del cono al cilindro: hacen falta r.conos conos para llenarlo.
    return { correcta: d.cono * r.conos, errores: { 'GE20-sin-tercio': d.cono * r.errores.sinTercio, 'cono-mitad': d.cono * r.errores.mitad, 'invierte-tercio': d.cono / r.conos } }; },
  'geo-04': d => {
    // B en el origen, C en el eje x, A sobre la prolongación de CB: la altura cae fuera.
    const pie = Math.sqrt(d.AB * d.AB - d.h * d.h), t = motor('triangulo-estira').triangulo({ x: -pie, y: d.h }, { x: 0, y: 0 }, { x: d.BC, y: 0 });
    if (t.tipoAngulo !== 'obtusángulo' || t.verticeObtuso !== 'B') throw new Error('el triángulo del ítem no es obtuso en B');
    return { correcta: t.area, errores: { 'area-sin-dividir-entre-2': t.errores.areaSinMitad, 'GE7-lado-como-altura': t.errores.areaConAB, 'base-prolongacion': pie * d.h / 2 } };
  },
  'geo-05': d => {
    // Triángulo rectángulo en B: la altura desde B cae sobre la hipotenusa AC.
    const T = motor('triangulo-estira'), A = { x: 0, y: d.c1 }, B = { x: 0, y: 0 }, C = { x: d.c2, y: 0 };
    if (T.triangulo(A, B, C).verticeRecto !== 'B') throw new Error('no es rectángulo en B');
    const h = T.altura(B, A, C), hip = Math.hypot(d.c1, d.c2), m = d.c1 * d.c1 / hip;
    return { correcta: h.longitud, errores: { 'GE18-promedio-catetos': (d.c1 + d.c2) / 2, 'GE8-altura-como-mediana': h.errores.hastaPuntoMedio, 'proyeccion-como-altura': m } };
  },
  'geo-06': () => {
    const T = motor('triangulo-estira'), A = { x: 1, y: 3 }, B = { x: 0, y: 0 }, C = { x: 5, y: 0 };
    const areas = [-4, 1.5, 3, 8, 20].map(dd => T.moverEnParalela(A, B, C, dd).area), a0 = T.triangulo(A, B, C).area;
    return { correcta: areas.every(a => Math.abs(a - a0) < 1e-9) ? 'igual' : 'cambia',
      errores: { 'GE6-acostado-mas-area': 'crece', 'GE6-acostado-menos-area': 'baja', 'GE6-isosceles-mas-area': 'maximo-isosceles' } };
  },
  'geo-07': d => { const r = motor('angulo-inscrito').inscrito(0, 2 * d.inscrito, d.inscrito + 180, 5);
    if (r.pEnArco !== 'mayor' || Math.abs(r.angulo - d.inscrito) > 1e-9) throw new Error('el inscrito del motor no es el del enunciado');
    return { correcta: r.central, errores: { 'GE15-inscrito-igual-central': r.angulo, 'GE15-inscrito-doble': r.angulo / 2 } }; },
  'geo-08': d => { const r = motor('angulo-inscrito').exterior(d.lejano, d.cercano);
    return { correcta: r.angulo, errores: { 'GE16-exterior-suma': r.errores.suma, 'GE16-exterior-sin-dividir': r.errores.sinDividir, 'exterior-mitad-del-cercano': d.cercano / 2 } }; },
  'geo-09': d => { const r = motor('angulo-inscrito').longitudArco(d.arco, d.r);
    return { correcta: r.longitud, errores: { 'GE19-diametro-como-radio': r.errores.conDiametro * PI, 'GE19-area-por-longitud': r.errores.areaSector * PI, 'GE19-pi-r': r.errores.mitadDelRadio * PI } }; },

  'geo-10': d => { const r = motor('poligonos').poligono(d.n), e = r.errores.diagonales;
    return { correcta: r.diagonales, errores: { 'GE23-diagonales-con-lados': e.conLados, 'diagonales-contadas-dos-veces': e.sinDividir, 'diagonales-de-un-vertice': e.soloDesdeUnVertice } }; },
  'geo-11': d => { const r = motor('poligonos').poligono(d.n), e = r.errores.sumaInteriores;
    return { correcta: r.sumaInteriores, errores: { 'GE23-suma-180n': e.con180n, 'suma-siempre-360': e.siempre360, 'suma-n-menos-1-triangulos': e.conNmenos1 } }; },
  // geo-12 a geo-14 (18 nov, Triángulos): geo-triangulos es un generador sin motor; geo-12 y geo-13 se recalculan aquí
  // probando cada x (y cada ángulo) hasta que se cumpla la regla, otro camino que el del generador. geo-14 (desde las
  // correcciones del 18 nov, de geo-triangulos: Triángulos ya no lista geo-triangulos-notables) usa calc de geo-triangulos,
  // el cálculo de la desigualdad que usa su práctica, y lo comprueba contando los enteros uno por uno. geo-13 pasó a la
  // reserva: la prueba admite dos ítems por plantilla.
  'geo-12': d => {
    const sol = f => { for (let x = 1; x <= 200; x++) if (f(x)) return x; return NaN; };
    const ext = x => d.aE * x + d.bE, lejanos = x => d.aP * x + d.bP + d.aQ * x + d.bQ, x = sol(x => ext(x) === lejanos(x));
    if (180 - ext(x) <= 0 || d.aP * x + d.bP <= 0 || d.aQ * x + d.bQ <= 0) throw new Error('el triángulo no existe');
    return { correcta: x, errores: { 'GE-EXT8': sol(x => ext(x) + lejanos(x) === 180), 'GE-TRI15': sol(x => d.aE * x - d.bE === lejanos(x)), 'GE-TRI13': ext(x) } };
  },
  'geo-13': d => {
    let base = NaN; for (let b = 1; b < 90; b++) if (b + b + d.cumbrera === 180) base = b;
    return { correcta: base, errores: { 'GE-ISO4': 180 - d.cumbrera, 'GE-ISO5': d.cumbrera, 'GE-ISO6': 90 - d.cumbrera } };
  },
  'geo-14': d => {
    const r = require(path.join(__dirname, '..', '..', 'plantillas', 'geo-triangulos', 'generador.js')).calc.tercerLado(d.brazo1, d.brazo2);
    let n = 0; for (let x = 1; x < 500; x++) if (x < d.brazo1 + d.brazo2 && x > Math.abs(d.brazo1 - d.brazo2)) n++;
    if (n !== r.cuantos) throw new Error('calc y el conteo no coinciden');
    return { correcta: r.cuantos, errores: { 'GE-DT3': r.cuantos + 2, 'GE-DT4': r.cuantos + 1, 'GE-DT2': d.brazo1 + d.brazo2 - 1, 'GE-DT14': r.min } };
  },

  // ---------------- Trigonometría ----------------
  'tri-01': d => { const r = motor('cinta-radio').convertir({ R: d.R });
    return { correcta: r.S, errores: { 'TR1-lee-2-como-2pi': r.errores.leePiEnR, 'TR3-radian-como-grado': r.errores.radianComoGrado, 'factor-invertido': r.errores.factorInvertido } }; },
  'tri-03': d => { const r = motor('cinta-radio').sector({ r: d.r, theta: d.theta, unidad: 'sex' });
    return { correcta: r.L, errores: { 'TR4-arco-con-grados': r.errores.arcoConGrados, 'TR2-arco-igual-radio': r.errores.arcoIgualRadio, 'arco-sin-radio': r.errores.arcoSinRadio } }; },
  'tri-04': d => { const r = motor('cinta-radio').convertir({ S: d.S });
    return { correcta: r.C, errores: { 'centesimal-igual': r.errores.centesimalIgual, 'factor-centesimal-invertido': d.S * 9 / 10 } }; },
  'tri-05': d => { const r = motor('cinta-radio').escalarRadio({ r: d.r, theta: d.theta, unidad: 'sex' }, d.k);
    const c = (L, A) => `${num(L)}|${num(A)}`;
    return { correcta: c(r.razonL, r.razonA), errores: { 'GE1-area-como-lado': c(d.k, d.k), 'arco-depende-solo-del-angulo': c(1, 1), 'arco-igual-area-doble': c(1, d.k) } }; },
  'tri-06': d => { const r = motor('cinta-radio').vueltas({ r: d.r, d: d.dPi * PI });
    return { correcta: r.n, errores: { 'vueltas-sin-2pi': r.errores.sinDosPi, 'vueltas-perimetro-pi-r': r.errores.conPiR, 'vueltas-con-diametro': r.errores.conDiametro } }; },
  'tri-08': d => { const r = motor('cinta-radio').bicicleta({ plato: d.plato, pinon: d.pinon, rueda: d.rueda, vueltasPedal: d.pedal });
    return { correcta: r.vueltasRueda, errores: { 'bici-mismas-vueltas': r.errores.mismasVueltas, 'bici-invertido': r.errores.invertido, 'bici-faja-en-el-eje': r.errores.ejeComoFaja } }; },

  // ---------------- Álgebra ----------------
  'alg-01': d => { const r = motor('grafica-perillas').vertice({ base: 'cuadratica', a: 1, b: 1, h: d.h, k: d.k }), e = r.errores;
    return { correcta: punto(r.x, r.y), errores: { 'AL28-h-al-reves': punto(e.hAlReves.x, e.hAlReves.y), 'h-como-vertical': punto(e.hComoVertical.x, e.hComoVertical.y), 'h-k-cruzados': punto(e.hkCruzados.x, e.hkCruzados.y) } }; },
  'alg-02': d => { const r = motor('grafica-perillas').evaluarSuma({ base: 'cuadratica', a: 1, b: 1, h: 0, k: d.k }, d.x0, d.suma);
    if (d.fx0 !== d.x0 * d.x0 + d.k) throw new Error('el dato f(x0) del enunciado está mal');
    return { correcta: r.valor, errores: { 'AL27-suma-fuera': r.errores.sumaFuera, 'AL27-suma-de-partes': r.errores.sumaDePartes, 'AL8-cuadrado-por-partes': r.errores.cuadradoPorPartes } }; },
  'alg-03': d => { const r = motor('grafica-perillas').inversaEn({ base: 'lineal', a: d.m, b: 1, h: 0, k: d.n }, d.y);
    return { correcta: r.valor, errores: { 'AL29-inversa-como-reciproco': r.errores.reciproco, 'inversa-calcula-f': r.errores.directo, 'inversa-despeje-al-reves': r.errores.despejeAlReves } }; },
  'alg-04': d => { const r = motor('grafica-perillas').inversa({ base: 'lineal', a: d.m, b: 1, h: 0, k: d.n });
    return { correcta: r.texto, errores: { 'AL29-inversa-como-reciproco': r.errores.reciproco.texto, 'inversa-orden-sin-invertir': r.errores.ordenSinInvertir.texto, 'AL16-signo-mal': r.errores.signoMal.texto } }; },
  'alg-05': d => { const r = motor('grafica-perillas').inecuacionLineal(d.m, d.n, d.op, d.c);
    return { correcta: r.textoX, errores: { 'AL20-no-invierte': r.errores.sinInvertir.textoX, 'AL16-transpone-mal': r.errores.transponeMal.textoX, 'AL19-como-ecuacion': r.errores.comoEcuacion.textoX } }; },
  'alg-06': d => { const r = motor('grafica-perillas').inecuacionCuadratica(1, 0, -d.c, '<');
    return { correcta: r.texto, errores: { 'AL19-como-ecuacion': r.errores.comoEcuacion.texto, 'cuadratica-adentro-afuera': r.errores.alReves.texto } }; },
  'alg-07': d => { const r = motor('grafica-perillas').valorAbsoluto(d.c, d.r, '<');
    return { correcta: r.texto, errores: { 'AL22-quita-barras': r.errores.quitaBarras.texto, 'AL22-separa-barras': r.errores.separaBarras.texto, 'abs-adentro-afuera': r.errores.alReves.texto } }; },
  'alg-08': d => { const r = motor('grafica-perillas').compararRectas(d.L1, d.L2, d.x);
    const nombre = k => ({ A: 'L1', B: 'L2' }[k] || k);
    if (r.cruce.x !== d.cruce) throw new Error(`las rectas se cruzan en x = ${r.cruce.x}, no en ${d.cruce}`);
    return { correcta: nombre(r.masRapida), errores: { 'AL25-altura-como-pendiente': nombre(r.errores.alturaComoPendiente), 'intervalo-punto-cruce': 'iguales' } }; },

  // ---------------- Trigonometría en reserva (circunferencia-trig, todavía fuera del catálogo) ----------------
  'ct-01': d => { const r = motor('circunferencia-trig').reducir('cos', d.angulo);
    return { correcta: r.valor, errores: { 'TR11-TR12-abscisa-sin-signo': r.errores.sinSigno, 'TR14-cambia-de-razon': r.errores.cambiaRazon180, 'TR11-cruza-seno-coseno': r.errores.otraCoordenada } }; },
  'ct-02': d => { const r = motor('circunferencia-trig').senoidal({ fn: d.fn, A: d.A, B: d.B, unidad: 'sex' });
    return { correcta: r.periodo, errores: { 'TR18-periodo-por-B': r.errores.periodoPorB, 'TR18-periodo-igual-B': r.errores.periodoIgualB, 'periodo-con-amplitud': r.errores.periodoConAmplitud } }; },

  // ---------------- Aritmética: regla de tres, conteo y probabilidad, sucesiones ----------------
  'ari-09': d => { const r = motor('regla-de-tres').reglaDeTres({ tipo: 'inversa', a1: d.a1, b1: d.b1, a2: d.a2 });
    return { correcta: r.b2, errores: { 'AR8-inversa-como-directa': r.errores.comoDirecta, 'AR6-resta-lo-que-aumenta': r.errores.aditiva, 'no-cambia': r.errores.sinCambio } }; },
  'ari-10': d => { const r = motor('regla-de-tres').trabajo({ obreros: d.o1, horas: d.h1, dias: d.d1 }, { obreros: d.o2, horas: d.h2, dias: null });
    return { correcta: r.valor, errores: { 'AR9-olvida-horas': r.errores.olvidaHoras, 'AR9-horas-como-directa': r.errores.horasDirectas, 'AR8-todo-directo': r.errores.todoDirecta } }; },
  'ari-11': d => { const r = motor('probabilidad-dados').probabilidad({ dados: 2 }, { tipo: 'suma', valor: d.suma });
    return { correcta: r.valor, errores: { 'AR20-sumas-equiprobables': r.errores.sumasEquiprobables.valor, 'AR17-sin-orden': r.errores.sinOrden.valor, 'sin-orden-sobre-36': r.errores.sinOrdenSobreTotal.valor } }; },
  'ari-12': d => { const r = motor('probabilidad-dados').comite({ n: d.n, k: d.k });
    return { correcta: r.valor, errores: { 'AR17-variacion-en-vez-de-combinacion': r.errores.variacion, 'AR19-con-repeticion': r.errores.conRepeticion, 'producto-n-por-k': r.errores.producto } }; },
  'ari-13': d => { const r = motor('sucesiones').aritmetica({ a1: d.a1, r: d.a2 - d.a1, n: d.n });
    return { correcta: r.an, errores: { 'n-en-vez-de-n-menos-1': r.errores.nEnVezDeNmenos1, 'diferencia-como-termino': r.errores.diferenciaComoTermino, 'objeto-entero-desde-t1': r.errores.objetoEntero } }; },
  'ari-14': d => { const r = motor('sucesiones').sumaAritmetica({ a1: d.a1, r: d.a2 - d.a1, n: d.n });
    return { correcta: r.S, errores: { 'gauss-sin-dividir': r.errores.sinDividir, 'ultimo-por-n': r.errores.ultimoPorN, 'n-en-vez-de-n-menos-1': r.errores.nEnVezDeNmenos1 } }; },

  // ---------------- Álgebra: traductor de enunciados (y cuadrado-crece en reserva) ----------------
  'alg-09': d => { const r = motor('traductor-enunciados').porCada({ n: d.n, m: d.m, valorM: d.valorM, letraN: 'N', letraM: 'M' });
    return { correcta: r.N, errores: { 'AL1-invertida': r.errores.invertida.valor, 'AL3-por-cada-como-suma': r.errores.suma.valor, 'AR6-diferencia': r.errores.diferencia.valor, 'por-cada-sin-dividir': d.n * d.valorM } }; },
  'alg-10': d => {
    // «El k-ple de un número, disminuido en c, es r»: primero k·x, después − c.
    const T = motor('traductor-enunciados'), sol = ec => T.resolver(ec, 'x').soluciones[0];
    return { correcta: sol(`${d.k}x − ${d.c} = ${d.r}`), errores: { 'disminuido-agrupado': sol(`${d.k}(x − ${d.c}) = ${d.r}`), 'disminuido-al-reves': sol(`${d.c} − ${d.k}x = ${d.r}`), 'disminuido-como-suma': sol(`${d.k}x + ${d.c} = ${d.r}`) } };
  },
  'alg-11': d => { const r = motor('sucesiones').geometrica({ a1: d.a1, q: d.a2 / d.a1, n: d.n });
    return { correcta: r.an, errores: { 'n-en-vez-de-n-menos-1': r.errores.nEnVezDeNmenos1, 'razon-por-diferencia': r.errores.comoAritmetica, 'RM2-objeto-entero': r.errores.objetoEntero } }; },
  'alg-12': d => { const r = motor('sucesiones').sumaGeometrica({ a1: d.a1, q: d.a2 / d.a1, n: d.n });
    return { correcta: r.S, errores: { 'suma-geometrica-ultimo-termino': r.errores.ultimoTermino, 'suma-geometrica-sin-restar-uno': r.errores.sinRestarUno, 'suma-geometrica-como-aritmetica': r.errores.comoAritmetica } }; },
  'cc-01': d => { const r = motor('cuadrado-crece').binomioCuadradoX({ b: d.b });
    return { correcta: r.texto, errores: { 'AL8-cuadrado-sin-doble-producto': r.errores.sinDoble.texto, 'cuadrado-un-solo-rectangulo': r.errores.unSoloAB.texto, 'cuadrado-olvida-la-esquina': r.errores.sinB2.texto } }; },
  'cc-02': d => { const r = motor('cuadrado-crece').raizDeSuma({ p: d.p, q: d.q });
    return { correcta: r.valor, errores: { 'AL9-raiz-de-suma-como-suma-de-raices': r.errores.sumaDeRaices.valor, 'raiz-olvidada': r.errores.sinRaiz.valor, 'raiz-mezcla-con-producto': r.errores.productoDeRaices.valor } }; },

  // ---------------- Trigonometría: caso ambiguo y leyes de senos y cosenos ----------------
  'tri-09': d => { const r = motor('caso-ambiguo').casoAmbiguo({ A: d.A, a: d.a, b: d.b }), B = r.soluciones.map(x => Math.round(x.B));
    if (r.n !== 2) throw new Error('el ítem supone dos triángulos');
    return { correcta: B.join('|'), errores: { 'TR23-solo-calculadora': String(B[0]), 'a-menor-que-b-no-alcanza': 'ninguno' } }; },
  'tri-10': d => { const r = motor('caso-ambiguo').leyCosenos({ b: d.b, c: d.c, A: d.A });
    return { correcta: r.a, errores: { 'TR24-signo': r.errores.signoCambiado.a, 'TR24-sin-termino': r.errores.sinTermino.a, 'suma-de-lados': r.errores.sumaLados.a } }; },

  // ---------------- Razonamiento matemático ----------------
  'rm-01': d => { const r = motor('traductor-enunciados').moviles({ distancia: d.distancia, v1: d.v1, v2: d.v2, sentido: 'opuesto' });
    return { correcta: r.tiempo, errores: { 'RM4-resta-en-encuentro': r.errores.restaRapideces, 'promedio-rapideces': r.errores.promedio, 'solo-un-movil': r.errores.soloRapido } }; },
  'rm-02': d => { const r = motor('traductor-enunciados').edades({ valor: d.valor, tiempo: d.signo * d.anos, k: d.k });
    return { correcta: r.B, errores: { 'RM3-sin-tiempo': r.errores.sinTiempo, 'RM1-tiempo-a-uno': r.errores.soloConocida, 'RM1-tiempo-solo-incognita': r.errores.soloIncognita } }; },
  'rm-03': d => {
    const M = motor('probabilidad-dados'), r = M.siguiente({ caras: d.caras, historia: Array(d.racha).fill(1), valor: 1 });
    // Pregunta por la misma cara de la racha («misma») o por la otra («otra»): la falacia del jugador apunta al revés en cada caso.
    const negativa = d.pregunta === 'misma' ? 'menor' : 'mayor', positiva = negativa === 'menor' ? 'mayor' : 'menor';
    return { correcta: r.texto, errores: { 'AR22-recencia-negativa': negativa, 'recencia-positiva': positiva, 'racha-completa': r.errores.rachaCompleta.texto } };
  },
  'rm-04': d => { const r = motor('probabilidad-dados').circular(d.n);
    return { correcta: r.valor, errores: { 'circular-como-lineal': r.errores.lineal, 'circular-mitad': r.valor / 2 } }; },
  'rm-05': d => { const r = motor('regla-de-tres').engranajes({ dientes: d.dientes, vueltas1: d.vueltas });
    return { correcta: r.vueltas[r.vueltas.length - 1], errores: { 'RM5-mas-dientes-mas-vueltas': r.errores.directa, aditiva: r.errores.aditiva, 'mismas-vueltas': r.errores.iguales } }; },
  'rm-06': d => { const r = motor('regla-de-tres').engranajes({ dientes: d.dientes, vueltas1: d.vueltas });
    return { correcta: r.vueltas[r.vueltas.length - 1], errores: { 'solo-la-del-medio': r.errores.soloElAnterior, 'RM5-mas-dientes-mas-vueltas': r.errores.directa, 'mismas-vueltas': r.errores.iguales, 'da-la-del-medio': r.vueltas[1] } }; },
  'rm-07': d => { const S = motor('sucesiones'), r = S.desdeOtroTermino({ a1: d.t1, r: d.t2 - d.t1, m: d.m, n: d.n });
    if (Math.abs(r.am - d.tm) > 1e-9) throw new Error('el dato de la figura m no cuadra con la sucesión');
    return { correcta: r.an, errores: { 'RM2-objeto-entero': r.errores.objetoEntero, 'diferencia-como-termino': r.errores.diferenciaComoTermino, aditiva: r.errores.aditiva } }; },
  'rm-08': d => { const r = motor('sucesiones').segundoOrden({ terminos: d.terminos, k: d.k });
    return { correcta: r.ak, errores: { 'lineal-en-cuadratica': r.errores.comoLineal, 'repite-la-ultima-diferencia': r.errores.comoLinealUltima, 'RM2-objeto-entero': r.errores.objetoEntero } }; },

  // ---------------- Plantillas nuevas (7 nov 2026) ----------------
  'id-01': d => { const r = motor('identidades-trig').doble({ sen: d.sen, cuadrante: 1 }).cosDoble, e = r.errores;
    return { correcta: r.valor, errores: { 'ID8-olvida-el-dos': e.sinDos.valor, 'ID15-olvida-el-cuadrado': e.sinCuadrado.valor, 'ID7-cos-doble-como-pitagorica': e.pitagorica.valor } }; },
  'id-02': d => { const r = motor('identidades-trig').sumaTan({ ta: d.ta, tb: d.tb }), e = r.errores;
    return { correcta: r.valor, errores: { 'TR16-tangente-de-la-suma-lineal': e.lineal.valor, 'ID11-signo-del-denominador': e.signo.valor, 'ID6-producto-de-tangentes': e.producto.valor } }; },
  'el-01': d => { const r = motor('exponenciales-logaritmos').logProducto({ base: d.base, a: d.a, b: d.b }), e = r.errores;
    return { correcta: r.valor, errores: { 'AL10-log-producto-de-logs': e.productoDeLogs.valor, 'EL2-log-solo-del-primer-factor': e.precedencia.valor, 'EL1-log-da-el-numero': e.numero.valor } }; },
  'el-02': d => { const r = motor('exponenciales-logaritmos').ecuacionBases({ b1: d.b1, e1: d.e1, b2: d.b2, e2: d.e2 }), e = r.errores;
    if (r.soluciones.length !== 1) throw new Error('el ítem supone una sola solución');
    return { correcta: r.valor, errores: { 'AL32-iguala-exponentes-con-bases-distintas': e.igualaExponentes.valor, 'EL7-potencia-de-potencia-suma': e.potenciaComoSuma.valor } }; },
  'sol-01': d => { const r = motor('solidos').piramide({ base: { tipo: 'cuadrado', lado: d.lado }, h: d.h }), e = r.errores.volumen;
    return { correcta: r.volumen, errores: { 'GE20-sin-tercio': e.sinTercio, 'piramide-mitad-del-prisma': e.mitad, 'GE14-volumen-como-area-total': e.comoArea } }; },
  'sol-02': d => { const r = motor('solidos').esfera({ r: d.r }), e = r.errores.area;
    return { correcta: r.area, errores: { 'esfera-area-como-circulo': e.comoCirculo * PI, 'esfera-area-dos-circulos': e.dosCirculos * PI, 'GE19-diametro-como-radio': e.conDiametro * PI } }; },
  'ga-01': d => { const r = motor('geometria-analitica').distancia({ A: d.A, B: d.B }), e = r.errores;
    return { correcta: r.valor, errores: { 'distancia-sin-raiz': e.sinRaiz.valor, 'distancia-suma-catetos': e.sumaCatetos.valor, 'GE11-resta-cuadrados': e.restaCuadrados.valor } }; },
  'ga-02': d => { const r = motor('geometria-analitica').distanciaPuntoRecta({ P: d.P, L: d.L }), e = r.errores;
    return { correcta: r.valor, errores: { 'distancia-recta-sin-raiz': e.sinRaiz.valor, 'distancia-recta-sin-dividir': e.sinDenominador.valor, 'distancia-recta-sin-c': e.sinC.valor } }; },
  'fr-01': d => { const F = motor('fracciones'), r = F.sumar(d.f, d.g), v = x => x.n / x.d, e = r.errores;
    return { correcta: v(r.resultado), errores: { 'AR12-suma-numeradores-y-denominadores': v(e.sumaTodo), 'suma-numeradores-multiplica-denominadores': v(e.sumaNumMultDen), 'multiplica-en-vez-de-sumar': v(e.multiplica) } }; },
  'fr-02': d => { const r = motor('fracciones').coinciden(d.a, d.b);
    return { correcta: r.minutos, errores: { 'AR13-mcd-en-vez-de-mcm': r.errores.mcd, 'AR13-producto': r.errores.producto, suma: r.errores.suma } }; },

  'inv-01': d => { const r = motor('funciones-trig-inversas').arcoDe({ fn: 'sen', grados: d.grados }), e = r.errores;
    return { correcta: r.valor, errores: { 'IN3-se-cancelan-siempre': e.siempre.grados, 'TR14-cambia-de-funcion': e.complemento.grados, 'IN24-signo-al-reducir': e.signo.grados } }; },
  'inv-02': d => { const r = motor('funciones-trig-inversas').compuesta({ ext: 'sen', inv: 'tan', k: `${d.num}/${d.den}` }), e = r.errores;
    return { correcta: r.valor, errores: { 'IN8-cancela-funciones-distintas': e.cancela.valor, 'IN9-olvida-la-raiz': e.sinRaiz.valor, 'IN10-usa-la-reciproca': e.reciproca.valor } }; },
  'rm-09': d => { const r = motor('relojes-calendarios').angulo({ H: d.H, M: d.M }), e = r.errores;
    // Mesa (1 dic, delegado): recodificado AR7-horario-quieto → RMT-REL-1 (el horario quieto no es AR7; ficha BM09).
    return { correcta: r.menor, errores: { 'RMT-REL-1': e.horarioQuieto, 'formula-signo-cambiado': e.signoCambiado, 'no-toma-el-menor-angulo': e.noMenor } }; },
  'rm-10': d => { const r = motor('relojes-calendarios').vuelveHoraCorrecta({ a: d.a, cada: d.cada }), e = r.erroresDias;
    return { correcta: r.dias, errores: { 'adelanto-hasta-24-horas': e.dia24, 'adelanto-por-hora-sin-el-cada': e.sinCada, 'adelanto-hasta-una-hora': e.unaHora } }; },

  // rm-11 a rm-19: escenas de razonamiento matemático que no tenían ítems (en "reserva": las formas tienen un tope de 10).
  'rm-11': d => {
    // Cerco con dos precios: 2·reja·x + 2·malla·y = presupuesto; el motor da el mayor producto x·y y el cuadrado que
    // reparte los metros por igual. Los otros dos errores salen del mismo motor con otros datos: un solo lado de cada
    // precio (reja·x + malla·y) y todo el cerco al precio caro (el cuadrado de ese perímetro).
    const M = motor('maximos-minimos'), r = M.productoMaximo({ a: 2 * d.reja, b: 2 * d.malla, total: d.presupuesto });
    const P = d.presupuesto / d.reja;
    return { correcta: r.producto, errores: { 'cuadrado-con-costos-distintos': r.errores.factoresIguales.producto,
      'costo-un-lado-de-cada-par': M.productoMaximo({ a: d.reja, b: d.malla, total: d.presupuesto }).producto,
      'costo-todo-al-precio-mayor': M.rectangulo({ perimetro: P, ancho: P / 4 }).area } };
  },
  'rm-12': d => {
    // Eje que no empieza en 0: el porcentaje sale de los valores; los errores, de las alturas dibujadas, de la base
    // equivocada (el mayor) y de tomar la diferencia como porcentaje.
    const r = motor('tablas-graficos').razonBarras({ a: d.a, b: d.b, inicio: d.inicio });
    return { correcta: r.porcentajeMas, errores: { 'eje-truncado-sobrante-dibujado': 100 * r.errores.sobranteDibujado,
      'AR3-porcentaje-sobre-el-mayor': 100 * (1 - r.errores.invertida), 'variacion-absoluta-por-porcentual': r.diferencia } };
  },
  'rm-13': d => {
    // Masas que se pesan con pesas en los dos platillos (el motor recorre los 3ⁿ acomodos).
    const r = motor('cortes-pesadas').masasMedibles({ pesas: [d.p1, d.p2, d.p3] });
    if (r.completo) throw new Error('el ítem supone pesas que dejan huecos');
    return { correcta: r.cuantas, errores: { 'balanza-sin-huecos': r.suma, 'balanza-un-solo-platillo': r.errores.unPlatillo, 'balanza-cuenta-acomodos': r.errores.cadaAcomodo } };
  },
  'rm-14': d => {
    // Rectángulo con dos entrantes: el perímetro del motor sale de los vértices; se comprueba que esos vértices son la
    // figura del enunciado (caja y área). Un solo entrante (el de arriba) sale de motor.muesca.
    const M = motor('trazos-rutas'), P = M.perimetro({ vertices: d.vertices });
    if (P.ancho !== d.ancho || P.alto !== d.alto || Math.abs(P.area - (d.ancho * d.alto - d.a1 * d.h1 - d.a2 * d.h2)) > 1e-9) throw new Error('los vértices no son la figura del enunciado');
    const una = M.perimetro(M.muesca({ ancho: d.ancho, alto: d.alto, desde: d.desde, hasta: d.desde + d.a1, profundidad: d.h1 }));
    return { correcta: P.perimetro, errores: { 'perimetro-entrante-como-rectangulo': P.errores.comoRectangulo, 'perimetro-un-solo-entrante': una.perimetro, 'GE4-area-por-perimetro': P.errores.area } };
  },
  'rm-15': d => {
    // Pasar por una esquina obligada: caminos hasta ella por caminos desde ella (porElCruce del motor).
    const r = motor('trazos-rutas').cerrarCruce({ m: d.m, n: d.n, x: d.x, y: d.y });
    return { correcta: r.porElCruce, errores: { 'parada-ignorada': r.total, 'parada-suma-los-tramos': r.hasta + r.desde, 'parada-como-cruce-cerrado': r.quedan } };
  },
  'rm-16': d => {
    // Pentágono con un número en cada vértice y en el medio de cada lado: el motor prueba todas las distribuciones.
    // La menor suma por borde; los números no empiezan en 1 (de paso en paso, desde..hasta).
    const numeros = []; for (let x = d.desde; x <= d.hasta; x += d.paso) numeros.push(x);
    const r = motor('arreglos-giros').sumaLado({ lados: d.lados, porLado: 3, numeros, extremo: 'minimo' });
    return { correcta: r.respuesta, errores: { 'arreglo-vertices-una-vez': r.errores.unaVez, 'arreglo-grandes-en-vertices': r.errores.alReves, 'arreglo-suma-de-vertices': r.errores.sumaVertices } };
  },
  'rm-17': d => {
    // Al revés: de las vueltas por dentro al radio del aro. Se busca con el motor el radio R (en pasos de r) que da esas
    // vueltas; cada error es el R cuyo error del motor da las mismas vueltas, y el diámetro del aro correcto.
    const A = motor('arreglos-giros');
    const buscar = que => {
      for (let k = 2; k <= 60; k++) { const R = k * d.r, x = A.rodarCirculo({ R, r: d.r, lado: 'dentro' }); if (Math.abs(que(x) - d.vueltas) < 1e-9) return R; }
      throw new Error('ningún aro da esas vueltas');
    };
    const R = buscar(x => x.vueltas);
    return { correcta: R, errores: { 'rueda-solo-el-borde-que-toca': buscar(x => x.contacto), 'rueda-por-dentro-como-por-fuera': buscar(x => x.errores.otroLado), 'GE19-diametro-como-radio': 2 * R } };
  },
  'rm-18': d => {
    // Regreso en línea recta: el motor sigue los giros; el regreso es el recorrido con cada tramo al revés.
    const T = motor('traslados-sucesos');
    const pasos = [['avanza', d.d1], [d.g1], ['avanza', d.d2], [d.g2], ['avanza', d.d3], [d.g3], ['avanza', d.d4]];
    const ida = T.caminarConGiros({ inicio: d.inicio, pasos }), vuelta = T.recorrido(ida.tramos.map(([r, c]) => [T.girar(r, 'D', 180), c]));
    const txt = (n, dir) => `${n} m hacia el ${dir}`, catetos = Math.abs(vuelta.x) + Math.abs(vuelta.y);
    return { correcta: txt(vuelta.exacto, vuelta.direccion), errores: { 'vuelta-da-la-ida': txt(ida.exacto, ida.direccion),
      'cardinal-suma-los-catetos': txt(catetos, vuelta.direccion), 'catetos-y-vuelta-da-la-ida': txt(catetos, ida.direccion) } };
  },
  'rm-19': d => {
    // Tres sucesos en un lapso: coinciden cada MCM; el motor lo comprueba minuto a minuto (comprobado). El error de
    // usar solo dos de los tres sale del mismo motor con dos intervalos.
    const T = motor('traslados-sucesos'), I = [d.a, d.b, d.c], fin = 60 * d.minutos;
    const r = T.vecesCoinciden({ intervalos: I, inicio: 0, fin });
    if (!r.comprobado || fin % r.mcm !== 0) throw new Error('el lapso debe terminar en una coincidencia');
    return { correcta: r.veces, errores: { 'coincidencias-sin-la-primera': r.errores.sinLaPrimera,
      'coincidencia-mcm-de-dos': T.vecesCoinciden({ intervalos: I.slice(0, 2), inicio: 0, fin }).veces, 'coincidencia-suma-de-intervalos': r.errores.conSuma } };
  },

  // rm-20 y rm-21 (reserva, 19 nov, etapa 5: «Ordenamiento de información»; las formas ya tienen 10 pares). Los resuelve
  // el motor de orden-informacion: los pisos como butacas de una fila con lugares vacíos («dos pisos más arriba» =
  // antes en la fila y con una butaca en medio) y la mesa en modo circular. Los errores salen del mismo motor: el bloque
  // con dos pisos en medio (RMP1), el piso del otro del bloque, y el otro vecino o el de dos sillas más allá en la mesa.
  'rm-20': d => {
    const M = motor('orden-informacion'), uno = ps => { const r = M.resolver({ forma: 'lineal', personas: d.personas, asientos: 5, pistas: ps }); if (!r.unica) throw new Error('rm-20: no queda un solo arreglo'); return r.soluciones[0]; };
    const sol = uno(d.pistas), piso = (o, x) => `Piso ${o.indexOf(x) + 1}`, bl = d.pistas.find(q => q.tipo === 'separados'), otro = bl.a === d.x ? bl.b : bl.a;
    const hueco = uno(d.pistas.map(q => (q.tipo === 'separados' ? Object.assign({}, q, { k: q.k + 1 }) : q)));
    return { correcta: piso(sol, d.x), errores: { 'RMP1-salto': piso(hueco, d.x), 'RMP64-el-otro': piso(sol, otro) } };
  },
  'rm-21': d => {
    const r = motor('orden-informacion').resolver({ forma: 'circular', personas: d.personas, pistas: d.pistas });
    if (!r.unica) throw new Error('rm-21: no queda una sola mesa');
    const o = r.soluciones[0], n = o.length, i = o.indexOf(d.x), paso = d.lado === 'derecha' ? 1 : n - 1;
    return { correcta: o[(i + paso) % n], errores: { 'RMP140-lado': o[(i + n - paso) % n], 'RMP1-salto': o[(i + 2 * paso) % n] } };
  },

  // rm-22 y rm-23 (reserva, 19 nov, etapa 6: «Verdades y mentiras»; las formas ya tienen 10 pares). Los resuelve el motor
  // de orden-informacion (verdades: prueba todos los culpables y todos los grupos de mentirosos); la mochila es el
  // «culpable». Los errores salen del mismo motor: creerle a quien miente, el mentiroso tomado por culpable y creerle a
  // quien está fuera del par.
  'rm-22': d => {
    const r = motor('orden-informacion').verdades(d);
    if (!r.unica || r.pares.length < 1) throw new Error('rm-22: debe quedar un solo caso, con un par que se contradice');
    return { correcta: r.culpable, errores: { 'RMP49-cree': r.erroresCulpable.creeAlMentiroso, 'RMP148-par': r.erroresCulpable.mentirosoEsCulpable } };
  },
  'rm-23': d => {
    const r = motor('orden-informacion').verdades(d), e = r.erroresCulpable, en = x => `En la de ${x}`;
    if (!r.unica || r.pares.length !== 1) throw new Error('rm-23: debe quedar un solo caso, con un solo par que se contradice');
    return { correcta: en(r.culpable), errores: { 'RMP49-cree': en(e.creeAlMentiroso), 'RMP149-fuera': en(e.creeAlQueConfiesa) } };
  },

  // rm-24 y rm-25 (reserva, 19 nov, etapa 7: «Certezas»; las formas ya tienen 10 pares). Los resuelve el cálculo de
  // rm-certezas (calc.colores y calc.parejaSuma); los errores salen de su peor caso: con buena suerte, agotar solo la clase
  // más grande, olvidar las que no tienen pareja y olvidar la extracción que obliga.
  'rm-24': d => {
    const C = require(path.join(__dirname, '..', '..', 'plantillas', 'rm-certezas', 'generador.js')).calc;
    const urna = { a: d.a, b: d.b, c: d.c }, r = C.colores({ urna, pide: 'uno-de-cada' }).respuesta;
    return { correcta: r, errores: { 'RM6-favorable': 3, 'RMP31-solo-el-mayor': Math.max(d.a, d.b, d.c) + 1, 'RMP34-sin-mas-uno': r - 1 } };
  },
  'rm-25': d => {
    const C = require(path.join(__dirname, '..', '..', 'plantillas', 'rm-certezas', 'generador.js')).calc;
    const R = C.parejaSuma({ N: d.N, copias: 1, S: d.S });
    return { correcta: R.respuesta, errores: { 'RM6-favorable': 2, 'RMP30-sin-pareja': R.parejas.length + (R.mitad ? 1 : 0) + 1, 'RMP34-sin-mas-uno': R.respuesta - 1 } };
  },

  // rm-26 y rm-27 (reserva, 19 nov, etapa 8: «Razonamiento inductivo»; las formas ya tienen 10 pares). Los resuelve el
  // conteo de filas por columnas y el cálculo de rm-induccion (calc.toca recorre el ciclo); los errores salen de las
  // mismas cuentas: sumar siempre lo del primer paso, el lugar por sí mismo, la figura siguiente, el cociente, una de más
  // y la última del ciclo.
  'rm-26': d => {
    // El rectángulo n tiene (n + a) filas de (n + b) baldosas: se cuentan casilla por casilla.
    const f = k => { let c = 0; for (let i = 0; i < k + d.a; i++) for (let j = 0; j < k + d.b; j++) c++; return c; };
    if (f(1) !== d.f1 || f(2) !== d.f2 || f(3) !== d.f3) throw new Error('rm-26: los rectángulos 1 a 3 del enunciado no son los del modelo');
    return { correcta: f(d.k), errores: { 'RMP86-lineal': d.f1 + (d.f2 - d.f1) * (d.k - 1), 'RMP166-lugar-al-cuadrado': d.k * d.k, 'RMP161-figura-siguiente': f(d.k + 1) } };
  },
  // rm-28 y rm-29 (reserva, 26 nov, etapa 9: «Arreglos numéricos»; las formas ya tienen 10 pares). La cruz se resuelve con
  // el cálculo de rm-arreglos-ideas (calc.cruz prueba las parejas de la fila); el centro del multiplicativo, probando
  // enteros uno por uno. Los errores salen de las mismas cuentas.
  'rm-28': d => {
    const nums = []; for (let x = d.desde; x <= d.hasta; x += d.paso) nums.push(x);
    const C = require(path.join(__dirname, '..', '..', 'plantillas', 'rm-arreglos-ideas', 'generador.js')).calc, T = nums.reduce((a, b) => a + b, 0);
    const S = C.cruz(nums, d.c);
    if (S === null) throw new Error('rm-28: con ese centro no se arma la cruz');
    return { correcta: S, errores: { 'RMP1-sin-centro': T / 2, 'RMP183-el-centro': d.c, 'RMP61-las-dos': T + d.c } };
  },
  'rm-29': d => {
    let c = 0; for (let k = 1; k <= 100; k++) if (k * k * k === d.P) c = k;
    if (!c) throw new Error('rm-29: el producto no es un número por sí mismo tres veces');
    return { correcta: c, errores: { 'RMP188-entre-cuatro': d.P / 4, 'RMP194-dos-veces': c * c, 'RMP65-suma': 3 * c } };
  },
  // rm-30 y rm-31 (reserva, 1 dic, etapa 10: «Planteo de ecuaciones»; las formas ya tienen 10 pares). Se resuelven
  // buscando el valor entero o de medio en medio que cumple el enunciado; los errores salen de las mismas cuentas mal
  // hechas: las dos fracciones del total, deshacer un solo día, sumar o promediar los tiempos, el más rápido solo.
  'rm-30': d => {
    const queda = x => x * (d.f1[1] - d.f1[0]) / d.f1[1] * (d.f2[1] - d.f2[0]) / d.f2[1];
    let x = 0; for (let k = 1; k <= 5000; k++) if (Math.abs(queda(k) - d.R) < 1e-9) x = k;
    if (!x) throw new Error('rm-30: ningún entero deja eso al final');
    const fT = 1 - d.f1[0] / d.f1[1] - d.f2[0] / d.f2[1];
    return { correcta: x, errores: { 'RMP200-del-total': d.R / fT, 'RMP201-solo-martes': d.R / (1 - d.f2[0] / d.f2[1]), 'RMP201-solo-lunes': d.R / (1 - d.f1[0] / d.f1[1]) } };
  },
  'rm-31': d => {
    let x = 0; for (let k = 1; k <= 400; k++) if (Math.abs(1 / d.a + 1 / d.b - 2 / k) < 1e-12) x = k / 2;
    if (!x) throw new Error('rm-31: el tiempo juntas no es entero ni de medio en medio');
    return { correcta: x, errores: { 'RMP207-suma-horas': d.a + d.b, 'RMP208-promedio': (d.a + d.b) / 2, 'RMP209-la-rapida': Math.min(d.a, d.b) } };
  },
  // rm-32 y rm-33 (etapa 11, 2 dic): Máximos y mínimos, a la reserva. Se resuelven buscando valor por valor y con un
  // emparejamiento propio de casillas vecinas (no usan el generador rm-extremos).
  'rm-32': d => {
    let g = 1; while (d.V - g > (d.k - 1) * (g - 1)) g++;
    return { correcta: g, errores: { 'RMP53-parejo': Math.ceil(d.V / d.k), 'RMP219-mitad': Math.floor(d.V / 2) + 1, 'RMP220-otras': Math.ceil(d.V / (d.k - 1)) } };
  },
  'rm-33': d => {
    const tap = new Set(['0,0', `${d.f - 1},${d.c - 1}`]), libre = (i, j) => i >= 0 && j >= 0 && i < d.f && j < d.c && !tap.has(`${i},${j}`), par = {};
    const aum = (i, j, vis) => { for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const k = `${a},${b}`; if (!libre(a, b) || vis.has(k)) continue; vis.add(k); if (!par[k] || aum(...par[k], vis)) { par[k] = [i, j]; return true; } } return false; };
    let n = 0, libres = 0;
    for (let i = 0; i < d.f; i++) for (let j = 0; j < d.c; j++) if (libre(i, j)) { libres++; if ((i + j) % 2 === 0 && aum(i, j, new Set())) n++; }
    return { correcta: n, errores: { 'RMP218-cota': Math.floor(libres / 2), 'RMP51-sin-tapas': d.f * d.c / 2, 'RMP226-casillas': libres } };
  },
  // rm-34 y rm-35 (etapa 12, 3 dic): Cortes, pesadas y balanzas, a la reserva. Se resuelven contando potencias de 2 y con
  // una búsqueda propia de pesadas en cuartos de kilo (no usan el generador rm-cortes-ideas).
  'rm-34': d => {
    const lg = x => { let k = 0; while (2 ** k < x) k++; return k; };
    return { correcta: lg(d.f) + lg(d.c), errores: { 'RMP36-total': lg(d.f * d.c), 'RMP35-lineas': d.f - 1 + d.c - 1, 'RMP35-pieza': d.f * d.c - 1 } };
  },
  'rm-35': d => {
    const E = 4, t = d.T * E, ps = [d.p * E];
    const sumas = xs => xs.reduce((s, x) => s.concat(s.map(y => y + x)), [0]);
    const sig = xs => xs.reduce((s, x) => s.flatMap(y => [y, y + x, y - x]), [0]);
    const busca = (st, k) => sumas(st).includes(t) || (k > 0 && st.some((M, i) => {
      const otros = st.filter((_, j) => j !== i);
      for (const a of sig(ps)) for (const b of sig(otros)) {
        const D = a + b;
        if ((M + D) % 2 === 0 && M + D > 0 && M + D < 2 * M && busca(otros.concat([(M + D) / 2, (M - D) / 2]), k - 1)) return true;
        if (D > 0 && D < M && busca(otros.concat([D, M - D]), k - 1)) return true;
      }
      return false;
    }));
    let k = 0; while (!busca([d.N * E], k)) k++;
    return { correcta: k, errores: { 'RMP235-de-a-pesa': Math.ceil(d.T / d.p), 'RMP245-una-menos': k - 1, 'RMP239-dos-mas': k + 2 } };
  },
  // rm-36 y rm-37 (etapa 13, 3 dic): Elementos recreativos, a la reserva. Se resuelven recorriendo las fichas una por una
  // y con un dado común (opuestas 1–6, 2–5, 3–4) tapada por tapada (no usan el generador rm-recreativos-ideas).
  'rm-36': d => {
    let t = 0, una = 0; for (let i = 0; i <= d.n; i++) { una += i; for (let j = i; j <= d.n; j++) t += i + j; }
    return { correcta: t, errores: { 'RMP255-n-mas-uno': (d.n + 1) * una, 'RMP256-una-vez': una, 'RMP255-sin-dobles': d.n * una } };
  },
  'rm-37': d => {
    const op = c => ({ 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3 })[c];
    let t = op(d.a); for (let i = 1; i < d.k; i++) { const c = 1 + (i % 6); t += c + op(c); }
    return { correcta: t, errores: { 'RMP260-cara-vista': t + d.a, 'RMP261-sin-la-de-arriba': t - op(d.a), 'RMP262-la-cara': t - op(d.a) + d.a } };
  },
  // df-01 y df-02 (etapa 17, 10 dic): Diagramas de flujo y operadores, a la reserva. Se resuelven recorriendo el bucle
  // vuelta por vuelta y con la regla a ∗ b = a + 2b escrita aquí (no usan el generador rm-flujo-ideas).
  'df-01': d => {
    let x = d.x0, antes = x; while (x < d.L) { antes = x; x *= d.k; }
    return { correcta: x, errores: { 'DF-07-una-vuelta-menos': antes, 'DF-07-una-vuelta-mas': x * d.k, 'DF-06-el-limite': d.L } };
  },
  'df-02': d => {
    const f = (a, b) => a + 2 * b, dentro = f(d.q, d.s);
    return { correcta: f(d.p, dentro), errores: { 'DF-10-cambia-el-orden': f(dentro, d.p), 'DF-12-agrupa-distinto': f(f(d.p, d.q), d.s), 'DF-08-como-suma': d.p + d.q + d.s } };
  },
  // tp-01 y tp-02 (etapa 18, 22 dic): Trazos de figuras y perímetros, a la reserva. tp-01 rearma la ventana con su cruz
  // como rejilla de 3 × 3 y empareja los impares por fuerza bruta (Floyd); tp-02 cuenta los bordes de cuadrito sueltos.
  'tp-01': d => {
    // La ventana a × b con su cruz: nueve soldaduras en una rejilla de 3 × 3 (fila, columna) y doce tramos.
    const P = [], T = [];
    for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) P.push([f, c]);
    const id = (f, c) => f * 3 + c;
    for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) T.push([id(f, c), id(f, c + 1), d.a / 2]);
    for (let f = 0; f < 2; f++) for (let c = 0; c < 3; c++) T.push([id(f, c), id(f + 1, c), d.b / 2]);
    const L = T.reduce((s, t) => s + t[2], 0), g = P.map(() => 0), D = P.map((_, i) => P.map((_, j) => (i === j ? 0 : Infinity)));
    for (const [i, j, l] of T) { g[i]++; g[j]++; D[i][j] = D[j][i] = Math.min(D[i][j], l); }
    for (let k = 0; k < 9; k++) for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]);
    const par = S => { if (!S.length) return 0; let m = Infinity; for (let k = 1; k < S.length; k++) m = Math.min(m, D[S[0]][S[k]] + par(S.filter((_, x) => x !== 0 && x !== k))); return m; };
    const imp = g.map((x, i) => (x % 2 ? i : -1)).filter(i => i >= 0), ini = id(0, 0), fin = id(2, 2);
    const fijos = imp.concat([ini, fin].filter(x => !imp.includes(x))).filter(x => !(imp.includes(x) && (x === ini || x === fin)));
    let libre = Infinity; for (let i = 0; i < imp.length; i++) for (let j = i + 1; j < imp.length; j++) libre = Math.min(libre, par(imp.filter((_, k) => k !== i && k !== j)));
    return { correcta: L + par(fijos), errores: { 'TP-17-sin-repetir': L, 'TP-16-extremos-libres': L + libre, 'TP-18-repite-todo': 2 * L } };
  },
  'tp-02': d => {
    // n fichas de a × b (a el lado largo) pegadas en fila por sus lados de b: se cuentan los bordes de cuadrito sueltos.
    const vistos = new Map();
    for (let k = 0; k < d.n; k++) for (let i = 0; i < d.a; i++) for (let j = 0; j < d.b; j++) for (const e of [`h${k * d.a + i},${j}`, `h${k * d.a + i},${j + 1}`, `v${k * d.a + i},${j}`, `v${k * d.a + i + 1},${j}`]) vistos.set(e, (vistos.get(e) || 0) + 1);
    const P = [...vistos.values()].filter(x => x === 1).length, suelto = d.n * 2 * (d.a + d.b);
    return { correcta: P, errores: { 'TP-04-sin-restar': suelto, 'TP-04-resta-una-vez': suelto - (d.n - 1) * d.b, 'TP-01-area': d.n * d.a * d.b } };
  },
  // tf-01 y tf-02 (reserva, 23 dic, etapa 20: «Movimiento y comparación de figuras»). Sin motor: tf-01 hace rodar la
  // rueda en mil pasos y suma lo que gira (lo que avanza su centro entre su radio); tf-02 busca k probando enteros.
  'tf-01': d => {
    let giro = 0;
    for (let k = 0; k < 1000; k++) giro += (2 * Math.PI * (d.R + d.r) / 1000) / d.r;
    return { correcta: Math.round(giro / (2 * Math.PI) * 1e6) / 1e6, errores: { 'TF-25-solo-radios': d.R / d.r, 'TF-25-dos-veces': 2 * d.R / d.r, 'TF-25-dos-de-mas': d.R / d.r + 2 } };
  },
  'tf-02': d => {
    let k = 1; while (k * k * d.S1 < d.S2) k++;
    if (k * k * d.S1 !== d.S2) throw new Error('tf-02: la razón de áreas no es un cuadrado');
    return { correcta: d.P1 * k, errores: { 'TF-19-perimetro-por-k2': d.P1 * k * k, 'TF-17-mitad': d.P1 * k * k / 2, 'TF-19-da-razon': k * k } };
  },
  // ru-01 y ru-02 (etapa 20, 23 dic): Ruedas, poleas y engranajes, a la reserva. Sin el generador rm-ruedas-ideas:
  // ru-01 pasa el borde por la faja (radio por vueltas), copia las vueltas por el eje y los dientes por el contacto;
  // ru-02 busca de uno en uno el primer número de dientes que es múltiplo de los dos.
  'ru-01': d => {
    const nB = d.ra * d.na / d.rb, dientes = d.zc * nB;
    return { correcta: dientes / d.zd, errores: { 'RU-vueltas-del-eje': nB, 'RU-faja-iguala-vueltas': d.zc * d.na / d.zd, 'RU-dientes-que-pasan': dientes } };
  },
  'ru-02': d => {
    let m = Math.max(d.za, d.zb); while (m % d.za || m % d.zb) m++;
    return { correcta: m / d.za, errores: { 'RU-producto': d.zb, 'RU-vueltas-de-la-otra': m / d.zb, 'RU-dientes-que-pasan': m } };
  },
  // rv-01 y rv-02 (etapa 20, 23 dic): Rutas y visualización espacial, a la reserva. Sin el generador rm-rutas-ideas ni
  // el de la unidad: rv-01 recorre cada lectura del cartel de letras, camino a camino; rv-02 prueba las 262 144 pilas de
  // 3 × 3 con torres de 0 a 3 y se queda con las que dan las dos vistas.
  // rv-01 (segunda auditoría, 24 dic): los rombos de cinco y de siete filas eran la Predice de la idea 4 (RADAR, 6) y
  // los ejemplos y el «Ahora tú» de la unidad (siempre 20). Ahora el cartel llega a su fila más ancha y se angosta sin
  // cerrarse en una letra: `anchos` da las letras de cada renglón (cambian de a una) y la lectura acaba en cualquier
  // letra del último.
  'rv-01': d => {
    const anchos = d.anchos, k = anchos.length, x = (r, c) => 2 * c - (anchos[r] - 1);
    if (anchos[0] !== 1 || anchos.some((a, r) => r && Math.abs(a - anchos[r - 1]) !== 1)) throw new Error('rv-01: los renglones cambian de a una letra y arriba hay una sola');
    let n = 0;
    const ir = (r, c) => { if (r === k - 1) { n++; return; } for (let e = 0; e < anchos[r + 1]; e++) if (Math.abs(x(r + 1, e) - x(r, c)) === 1) ir(r + 1, e); };
    ir(0, 0);
    return { correcta: n, errores: { 'RV-dos-por-fila': 2 ** (k - 1), 'RV-cuenta-letras': anchos.reduce((s, a) => s + a, 0), 'RV-letras-palabra': k } };
  },
  'rv-02': d => {
    const sumas = [];
    for (let k = 0; k < 4 ** 9; k++) {
      const t = Array.from({ length: 9 }, (_, i) => Math.floor(k / 4 ** i) % 4), M = [t.slice(0, 3), t.slice(3, 6), t.slice(6, 9)];
      const fr = [0, 1, 2].map(c => Math.max(M[0][c], M[1][c], M[2][c])), la = [2, 1, 0].map(r => Math.max(...M[r]));
      if (fr.join() === d.fr.join() && la.join() === d.la.join()) sumas.push(t.reduce((s, x) => s + x, 0));
    }
    const suma = xs => xs.reduce((s, x) => s + x, 0);
    return { correcta: Math.max(...sumas), errores: { 'RV-suma-vistas': suma(d.fr) + suma(d.la), 'RV-minimo': Math.min(...sumas), 'RV-repite-frente': 3 * suma(d.fr) } };
  },
  // tg-01 y tg-02 (reserva, 10 dic, etapa 16: «Tablas, gráficos y suficiencia de datos»). Sin motor: los aprobados se
  // cuentan alumno por alumno y los empates se buscan probando cuántos partidos, de todas las parejas, repartieron 2 puntos.
  'tg-01': d => {
    let parte = 0; for (let k = 0; k < d.n1; k++) parte += d.p1 / 100; for (let k = 0; k < d.n2; k++) parte += d.p2 / 100;
    return { correcta: Math.round(parte) / (d.n1 + d.n2) * 100, errores: { 'T09-promedia-porcentajes': (d.p1 + d.p2) / 2, 'T27-suma-porcentajes': d.p1 + d.p2, 'T01-un-solo-grupo': d.n1 > d.n2 ? d.p1 : d.p2 } };
  },
  'tg-02': d => {
    let G = 0; for (let i = 0; i < d.n; i++) for (let j = i + 1; j < d.n; j++) G++;
    let E = 0; while (3 * (G - E) + 2 * E !== d.S) E++;
    return { correcta: E, errores: { 'T01-partidos-con-ganador': G - E, 'T23-empate-quita-dos': E / 2, 'T22-partidos-dobles': 6 * G - d.S } };
  },
  'rm-27': d => {
    const C = require(path.join(__dirname, '..', '..', 'plantillas', 'rm-induccion', 'generador.js')).calc, L = d.ciclo.length, q = Math.floor(d.k / L);
    return { correcta: C.toca(d.ciclo, d.k), errores: { 'RMP171-cociente': C.toca(d.ciclo, q === 0 ? L : q), 'RMP27-una-de-mas': C.toca(d.ciclo, d.k + 1), 'RMP27-ultima': d.ciclo[L - 1] } };
  },

  // ari-15 a ari-26: plantillas de aritmética sin ítems en las formas (en "reserva": las formas tienen un tope de 10).
  'ari-15': d => { const r = motor('numeracion').aDecimal(d.numeral, d.b), e = r.errores;
    return { correcta: r.valor, errores: { 'potencias-corridas': e.potenciasCorridas, 'suma-cifras-por-la-base': e.sumaCifrasPorBase, 'lee-como-decimal': e.comoDecimal } }; },
  'ari-16': d => { const r = motor('numeracion').baseDesconocida(d.numeral, d.v), e = r.errores;
    if (!r.existe) throw new Error('el numeral no vale eso en ninguna base');
    return { correcta: r.base, errores: { 'base-minima-como-respuesta': e.baseMinima, 'resta-los-numerales': e.restaNumerales, 'resta-las-unidades-y-no-divide': e.sinDividir } }; },
  'ari-17': d => { const r = motor('cuatro-operaciones').restaColumnas(String(d.minuendo), String(d.sustraendo), 10), e = r.errores;
    return { correcta: Number(r.texto), errores: { 'resta-el-menor-del-mayor': Number(e.menorDelMayor), 'presta-sin-descontar': Number(e.sinDescontar), 'ceros-que-prestan-quedan-en-10': Number(e.cerosComoB) } }; },
  'ari-18': d => { const r = motor('cuatro-operaciones').division(d.D, d.d), e = r.errores;
    if (r.exacta) throw new Error('la división debe ser inexacta');
    return { correcta: r.rExceso, errores: { 'residuo-por-exceso-igual-al-por-defecto': e.igualAlDefecto, 'resta-desde-el-residuo-maximo': e.divisorMenosUnoMenosR, 'suma-el-divisor-al-residuo': e.sumaElDivisor } }; },
  // ari-29 y ari-30 (18 nov): ítems de la práctica operaciones-cifras, verificados con el motor de la escena (otro camino).
  'ari-29': d => { const r = motor('cuatro-operaciones').complemento(String(d.N), 10), e = r.errores;
    return { correcta: r.valor, errores: { 'complemento-de-9-todas': Number(e.todasANueve), 'deja-el-cero-de-adentro': Number(e.dejaElCero), 'complemento-con-una-potencia-de-mas': Number(e.potenciaDeMas) } }; },
  'ari-30': d => {
    // M − S = D se reconstruye como la suma S + D = M; la cifra pedida es la de las centenas de S. La llevada que entra
    // a las centenas es el préstamo que dieron: quien no lo descuenta la ve 1 más grande, y quien lo descuenta dos veces, 1 menos.
    const r = motor('cuatro-operaciones').cifrasFaltantes([d.sustraendo, String(d.diferencia)], d.minuendo, 10);
    if (!r.unica || r.huecos[0].fila !== 0 || r.huecos[0].orden !== 2) throw new Error('la cifra pedida debe ser la única de las centenas del sustraendo');
    const presto = r.columnas[2].llevadaEntra, c = r.faltan[0];
    if (!presto) throw new Error('las centenas deben haber prestado');
    return { correcta: c, errores: { 'presta-sin-descontar': c + presto, 'descuenta-dos-veces': c - presto } };
  },
  // ari-31 y ari-32 (19 nov): ítems de la práctica divisibilidad-restos (sin motor), verificados aquí por fuerza bruta.
  'ari-31': d => {
    const en = (lo, hi) => { let c = 0; for (let x = lo; x <= hi; x++) if (x % d.d === 0) c++; return c; };
    return { correcta: en(d.a, d.b), errores: { 'multiplos-desde-1': en(1, d.b), 'resta-extremos-sin-sumar-uno': Math.floor((d.b - d.a) / d.d),
      'redondea-el-cociente-hacia-arriba': Math.ceil(d.b / d.d) - Math.floor(d.a / d.d) } };
  },
  'ari-32': d => {
    const sirve = []; for (let a = 0; a <= 9; a++) if (Number(d.patron.replace('a', a)) % d.d === 0) sirve.push(a);
    if (sirve.length !== 1) throw new Error('la cifra oculta debe ser única');
    const S = [...d.patron.replace('a', '')].reduce((x, c) => x + Number(c), 0), a = sirve[0];
    const tres = [a + 3, a - 3].find(t => t >= 0 && t <= 9 && (S + t) % 3 === 0 && t !== S % 9);
    return { correcta: a, errores: { 'responde-lo-que-sobra': S % 9, 'multiplo-de-3-no-de-9': tres, 'completa-la-decena': 10 * (Math.floor(S / 10) + 1) - S } };
  },
  // ari-33 y ari-34 (19 nov): ítems de la práctica primos-divisores (sin motor), verificados aquí por fuerza bruta.
  'ari-33': d => {
    const divs = n => { let c = 0; for (let k = 1; k <= n; k++) if (n % k === 0) c++; return c; };
    const fs = []; for (let n = d.N, p = 2; n > 1; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) fs.push(e); }
    const uno = fs.slice(0, -1).reduce((x, e) => x * (e + 1), 1);   // sin el último primo (el 11 de 132 y de 792)
    return { correcta: divs(d.N), errores: { 'olvida-un-primo': uno, 'duplica-por-las-parejas': 2 * divs(d.N), 'multiplica-los-exponentes': fs.reduce((x, e) => x * e, 1) } };
  },
  'ari-34': d => {
    const g = (a, b) => (b ? g(b, a % b) : a);
    let c = 0, m = 0; for (let k = 1; k < d.N; k++) if (g(k, d.N) === 1) { c++; if (2 * k > d.N) m++; }
    return { correcta: c, errores: { 'cuenta-todas-las-propias': d.N - 1, 'solo-las-mayores-que-un-medio': m, 'cuenta-las-que-se-simplifican': d.N - 1 - c } };
  },
  // ari-35 y ari-36 (19 nov, etapa 7: «MCD y MCM»; reserva: las formas ya tienen 10 pares). Ítems de la práctica mcd-mcm
  // (sin motor), verificados aquí por fuerza bruta: el menor número que deja el mismo resto, y contar uno por uno.
  'ari-35': d => {
    let n = d.desde + 1; while (!d.ds.every(x => n % x === d.r)) n++;
    let M = Math.max(...d.ds); while (!d.ds.every(x => M % x === 0)) M++;
    return { correcta: n, errores: { 'resto-con-el-producto': d.ds[0] * d.ds[1] + d.r, 'olvida-sumar-el-resto': M, 'resta-el-resto': M - d.r } };
  },
  'ari-36': d => {
    let c = 0, a = 0, b = 0, ab = 0;
    for (let x = 1; x <= d.L; x++) { const ea = x % d.a === 0, eb = x % d.b === 0; if (ea || eb) c++; if (ea) a++; if (eb) b++; if (ea && eb) ab++; }
    return { correcta: c, errores: { 'no-quita-los-repetidos': a + b, 'quita-dos-veces-los-repetidos': a + b - 2 * ab, 'solo-los-de-los-dos': ab } };
  },
  // ari-37 y ari-38 (19 nov, etapa 8: «Números racionales»; reserva: las formas ya tienen 10 pares). Ítems de la práctica
  // racionales (sin motor), verificados aquí: lo que queda contando kilo por kilo, y la generatriz buscando la fracción
  // cuya división larga da ese decimal.
  'ari-37': d => {
    const queda1 = d.N - d.N * d.f1[0] / d.f1[1], vendeTarde = queda1 * d.f2[0] / d.f2[1];
    return { correcta: queda1 - vendeTarde, errores: { 'segunda-fraccion-del-total': d.N - d.N * d.f1[0] / d.f1[1] - d.N * d.f2[0] / d.f2[1],
      'olvida-la-segunda-venta': queda1, 'da-lo-vendido-despues': vendeTarde } };
  },
  'ari-38': d => {
    const g = (a, b) => (b ? g(b, a % b) : a), fr = (n, m) => { const k = g(n, m); return m / k === 1 ? String(n / k) : `${n / k}/${m / k}`; };
    const cifras = (n, m, k) => { let r = n % m, s = ''; for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / m); r %= m; } return s; };
    const meta = (d.ante + d.per.repeat(8)).slice(0, 8);
    let res = null; for (let m = 2; m <= 1000 && !res; m++) for (let n = 1; n < m && !res; n++) if (g(n, m) === 1 && cifras(n, m, 8) === meta) res = fr(n, m);
    const todo = Number(d.ante + d.per);
    return { correcta: res, errores: { 'mixto-como-puro': fr(todo, 99), 'corta-el-decimal': fr(todo, 100), 'olvida-el-cero': fr(todo - Number(d.ante), 9) } };
  },
  // ari-39 y ari-40 (26 nov, etapa 9: «Potenciación y radicación»; reserva: las formas ya tienen 10 pares). Ítems de la
  // práctica potencias-raices (sin motor), verificados aquí por fuerza bruta: la raíz entera, número por número.
  'ari-39': d => {
    const raiz = N => { let k = 0; while ((k + 1) * (k + 1) <= N) k++; return k; };
    let N = d.k * d.k; while (raiz(N + 1) === d.k) N++;
    return { correcta: N, errores: { 'suma-2k-mas-1': N + 1, 'suma-una-fila': d.k * d.k + d.k, 'olvida-el-residuo': d.k * d.k } };
  },
  'ari-40': d => {
    const raiz = N => { let k = 0; while ((k + 1) * (k + 1) <= N) k++; return k; };
    let N = 1; for (;; N++) { const k = raiz(N); if (N - k * k === d.r && (k + 1) * (k + 1) - N === d.re) break; }
    const k = raiz(N);
    return { correcta: N, errores: { 'suma-los-residuos': d.r + d.re, 'da-la-raiz': k, 'residuo-sobre-el-siguiente': (k + 1) * (k + 1) + d.r } };
  },
  // ari-41 y ari-42 (1 dic, etapa 10: «Sucesiones y series»; reserva: las formas ya tienen 10 pares). Ítems de la práctica
  // sucesiones-series (sin motor), verificados aquí recorriendo la sucesión término a término.
  'ari-41': d => {
    const r = d.a2 / d.a1, xs = []; for (let x = d.a1; x <= d.ultimo; x *= r) xs.push(x);
    const S = xs.reduce((u, x) => u + x, 0);
    return { correcta: S, errores: { 'pg-sin-dividir': S * (r - 1), 'pg-solo-ultimo': d.ultimo, 'pg-un-termino-mas': S + d.ultimo * r } };
  },
  'ari-42': d => {
    const t = d.terminos.slice(), dd = (t[2] - t[1]) - (t[1] - t[0]); let dif = t[t.length - 1] - t[t.length - 2];
    while (t.length < d.n + 1) { dif += dd; t.push(t[t.length - 1] + dif); }
    const d1 = t[1] - t[0], ult = t[3] - t[2];
    return { correcta: t[d.n - 1], errores: { 'segundo-orden-como-pa': t[0] + (d.n - 1) * d1, 'segundo-orden-lineal': t[3] + (d.n - 4) * ult,
      'segundo-orden-n-en-vez-de-n-menos-1': t[0] + d.n * d1 + dd * d.n * (d.n - 1) / 2 } };
  },
  // ari-43 y ari-44 (1 dic, etapa 11: «Razonamiento numérico»; reserva: las formas ya tienen 10 pares). Ítems de la
  // práctica razonamiento-numerico-ideas, verificados aquí probando todo valor posible.
  'ari-43': d => {
    const xs = []; for (let x = 0; x <= d.n; x++) if (d.p * (d.n - x) - d.q * x === d.P) xs.push(x);
    if (xs.length !== 1) return null;
    const falta = d.p * d.n - d.P;
    return { correcta: xs[0], errores: { 'puntaje-solo-lo-que-da': falta / d.p, 'puntaje-resta-lo-que-quita': falta / (d.p - d.q), 'da-las-correctas': d.n - xs[0] } };
  },
  'ari-44': d => {
    const s = new Set(); for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (11 * (a + b) === d.S) s.add(a + b);
    if (s.size !== 1) return null;
    return { correcta: [...s][0], errores: { 'olvida-la-llevada': d.S % 10, 'reparte-en-iguales': d.S / 2, 'suma-las-cifras': String(d.S).split('').reduce((u, c) => u + +c, 0) } };
  },
  // ari-45 (3 dic, etapa 12: «Razones y proporciones»; reserva: las formas ya tienen 10 pares). Ítem de la práctica razones-proporciones,
  // verificados aquí probando todo valor posible.
  'ari-45': d => {
    const xs = []; for (let b = 1; b < 1000; b++) { const a = b * d.p / d.q, c = b * d.t / d.s; if (Number.isInteger(a) && Number.isInteger(c) && c - a === d.D) xs.push(b); }
    if (xs.length !== 1) return null;
    const b = xs[0], kk = b / (d.q * d.s / [1, 2, 3, 4, 5, 6, 7].filter(g => d.q % g === 0 && d.s % g === 0).pop());
    return { correcta: b, errores: { 'junta-sin-igualar': d.D / (d.t - d.p) * d.q, 'da-k': kk, 'da-otro-numero': b * d.t / d.s } };
  },
  // ari-46 y ari-47 (3 dic, etapa 13: «Magnitudes proporcionales y reparto»; reserva: las formas ya tienen 10 pares).
  // Ítems de la práctica magnitudes-proporcionales, verificados aquí: la obra se cuenta en días-obrero día a día, y el
  // reparto se prueba en céntimos.
  'ari-46': d => {
    const obra = d.n * d.D, quedan = d.n - d.m;
    let hecho = 0, dia = 0;
    while (hecho < obra - 1e-9) { dia++; hecho += dia <= d.t ? d.n : quedan; }
    const total = dia - (hecho - obra) / quedan;
    return { correcta: total, errores: { 'da-los-dias-que-faltan': total - d.t, 'no-resta-lo-hecho': obra / quedan, 'obreros-como-directa': d.t + quedan * (d.D - d.t) / d.n } };
  },
  'ari-47': d => {
    const xs = []; for (let c = 0; c <= d.G * 100; c++) { const A = c / 100, B = d.G - A; if (Math.abs(A * d.e1 / d.a1 - B * d.e2 / d.a2) < 1e-9) xs.push(A); }
    if (xs.length !== 1) return null;
    return { correcta: xs[0], errores: { 'solo-el-criterio-directo': d.G * d.a1 / (d.a1 + d.a2), 'solo-el-criterio-inverso': d.G * d.e2 / (d.e1 + d.e2), 'reparte-en-partes-iguales': d.G / 2 } };
  },
  // ari-48 y ari-49 (3 dic, etapa 14: «Tanto por ciento»; reserva: las formas ya tienen 10 pares). Ítems de la práctica
  // porcentajes, verificados aquí en céntimos (lo que queda, gasto por gasto) y contando personas (los dos grupos).
  'ari-48': d => {
    let c = d.B * 100; c -= c * d.p1 / 100; c -= c * d.p2 / 100;
    const queda = c / 100;
    return { correcta: queda, errores: { 'segundo-porcentaje-del-total': d.B - d.B * d.p1 / 100 - d.B * d.p2 / 100, 'olvida-el-segundo-gasto': d.B - d.B * d.p1 / 100, 'da-lo-gastado': d.B - queda } };
  },
  'ari-49': d => {
    const si = d.n1 * d.p1 / 100 + d.n2 * d.p2 / 100, todos = d.n1 + d.n2;
    return { correcta: si / todos * 100, errores: { 'AR15-promedio-simple': (d.p1 + d.p2) / 2, 'suma-los-porcentajes-de-los-grupos': d.p1 + d.p2, 'solo-el-grupo-grande': d.n1 > d.n2 ? d.p1 : d.p2 } };
  },
  // mz-01 y mz-02 (10 dic, etapa 16: «Mezclas y aleaciones»; reserva: las formas ya tienen 10 pares). Verificados aquí sin
  // el generador: el azúcar en gramos antes y después de hervir, y los kilos del aspa por fuerza bruta sobre el balance.
  'mz-01': d => {
    const puro = d.T0 * 1000 * d.p0 / 100, perdido = (d.T0 - d.T1) / d.T0 * 100;
    return { correcta: puro / (d.T1 * 1000) * 100, errores: { 'concentracion-no-cambia': d.p0, 'baja-como-el-peso': d.p0 * d.T1 / d.T0, 'suma-el-porcentaje-perdido': d.p0 + perdido } };
  },
  'mz-02': d => {
    const xs = []; for (let c = 0; c <= d.T; c++) if (c * d.p1 + (d.T - c) * d.p2 === d.m * d.T) xs.push(c);
    if (xs.length !== 1) return null;
    return { correcta: xs[0], errores: { 'aspa-al-reves': d.T - xs[0], 'AR15-mitad-y-mitad': d.T / 2, 'distancia-como-kilos': d.m - d.p1 } };
  },
  'ari-19': d => { const r = motor('potenciacion').menorMultiplicador(d.N, 3), e = r.errores;
    return { correcta: r.m, errores: { 'lo-hace-cuadrado-no-cubo': e.loHaceCuadrado, 'multiplica-por-lo-que-sobra': e.copiaExponente, 'multiplica-por-todos-los-primos': e.todosLosPrimos } }; },
  'ari-20': d => { const r = motor('potenciacion').cuadradosEntre(d.a, d.b), e = r.errores;
    return { correcta: r.cantidad, errores: { 'olvida-el-mas-uno': e.sinMasUno, 'cuenta-desde-1': e.desdeUno, 'raiz-de-la-diferencia': e.raizDiferencia } }; },
  'ari-21': d => { const r = motor('mezclas').precioMedio([{ cantidad: d.q1, precio: d.p1 }, { cantidad: d.q2, precio: d.p2 }]), e = r.errores;
    return { correcta: r.precioMedio, errores: { 'AR15-promedio-simple': e.promedioSimple, 'cruza-las-cantidades': e.cantidadesCruzadas, 'suma-los-precios': e.sumaValores } }; },
  'ari-22': d => { const r = motor('mezclas').aguaPara(d.V, d.g0, d.gf), e = r.errores;
    if (!r.posible) throw new Error(r.razon);
    return { correcta: r.agua, errores: { 'aspa-al-reves': e.aspaAlReves, 'resta-grados-como-litros': e.restaGrados, 'da-el-volumen-final': e.volumenFinal } }; },
  'ari-23': d => { const r = motor('conjuntos').interseccionPorComplemento(d.U, d.nA, d.nB, d.ninguno), e = r.errores;
    return { correcta: r.respuesta, errores: { 'olvida-a-los-que-no-estan-en-ninguno': e.olvidaLosDeFuera, 'da-los-que-estan-en-al-menos-uno': e.daLaUnion, 'da-los-que-estan-solo-en-el-otro': e.daSoloElOtro } }; },
  'ari-24': d => { const S = motor('conjuntos'), n = S.conjunto(d.elementos).length, r = S.cuantosSubconjuntos(n), e = r.errores;
    if (n !== d.elementos.length) throw new Error('el conjunto tiene elementos repetidos');
    return { correcta: r.subconjuntos, errores: { 'dos-por-cada-elemento': e.dosPorElemento[0], 'olvida-el-vacio': e.sinElVacio[0], 'cuenta-ordenamientos': e.permutaciones[0] } }; },
  'ari-25': d => { const r = motor('logica').negar(d.formula), e = r.errores;
    return { correcta: r.texto, errores: { 'niega-las-partes-sin-cambiar-el-conectivo': e.negaPartes, 'niega-solo-la-primera-y-cambia': e.niegaSoloPrimera, 'niega-solo-la-primera': e.niegaPrimeraSinCambiar } }; },
  'ari-26': d => {
    // Las filas en que el condicional es falso, como «V F» (p, q) y separadas por «|»; cada error, las filas que da su lectura errada.
    const r = motor('logica').filasFalsas(d.formula), e = r.errores, k = x => x.join('|');
    return { correcta: k(r.falsas), errores: { 'condicional-al-reves': k(e.alReves), 'antecedente-falso-hace-falsa-la-promesa': k(e.ambasFalsas), 'condicional-como-bicondicional': k(e.comoBicondicional) } };
  },

  // ari-27 y ari-28: razonamiento-numerico (en "reserva" mientras la plantilla no entre al catálogo).
  'ari-27': d => { const r = motor('razonamiento-numerico').corral(d.total, d.patas), e = r.errores;
    if (!r.posible) throw new Error(r.razon);
    return { correcta: r.respuesta, errores: { 'da-los-del-tipo-supuesto': e.daLosSupuestos, 'da-lo-que-falta-sin-dividir': e.faltanSinDividir, 'divide-entre-el-valor-del-otro-tipo': e.divideEntreElOtro } }; },
  'ari-28': d => {
    // Dos etapas de «la mitad y k más»; la vuelta y cada error salen del motor (mercado).
    const r = motor('razonamiento-numerico').mercado([{ op: 'gasta', parte: [1, 2], mas: d.k1 }, { op: 'gasta', parte: [1, 2], mas: d.k2 }], d.final), e = r.errores;
    return { correcta: r.respuesta, errores: { 'dobla-y-despues-devuelve': e.devuelveDespues, 'olvida-lo-que-gasto-de-mas': e.olvidaElExtra, 'resta-lo-que-gasto-de-mas': e.restaElExtra } };
  },

  // ---------------- Reserva de álgebra (rutina de matemática C) ----------------
  // cx-01 a pl-02: numeros-complejos, numeros-reales, polinomios y programacion-lineal (en "reserva": las formas de álgebra ya tienen 10 pares).
  'cx-01': d => { const r = motor('numeros-complejos').modulo({ z: { re: d.re, im: d.im } }), e = r.errores;
    return { correcta: r.valor, errores: { 'AL9-modulo-suma-partes': e.sumaPartes.num.re, 'CX10-raiz-de-la-suma': e.raizDeSuma.num.re, 'CX11-sin-raiz': e.sinRaiz.num.re } }; },
  'cx-02': d => { const r = motor('numeros-complejos').potenciaI({ n: d.n }), e = r.errores;
    return { correcta: r.texto, errores: { 'CX2-i-cubo-es-i': e.cicloTres.texto, 'CX3-usa-el-cociente': e.cociente.texto, 'CX4-ciclo-corrido': e.corrido.texto } }; },
  're-01': d => { const r = motor('numeros-reales').operar({ A: d.A, B: d.B, op: 'diferencia' }), e = r.errores;
    return { correcta: r.texto, errores: { 'NR3-diferencia-como-interseccion': e.comoInterseccion.texto, 'NR4-deja-el-extremo-que-b-quita': e.corchetes.texto, 'NR3-diferencia-al-reves': e.alReves.texto } }; },
  're-02': d => { const r = motor('numeros-reales').imagen({ A: d.A, f: { tipo: 'afin', k: d.k, t: d.t } }), e = r.errores;
    return { correcta: r.texto, errores: { 'AL20-no-invertir-con-negativo': e.sinVoltear.texto, 'NR20-ordena-sin-voltear-corchetes': e.corchetesSinVoltear.texto, 'NR22-olvida-sumar': e.sinSumar.texto } }; },
  'po-01': d => { const r = motor('polinomios').teoremaResto({ coefs: d.coefs, divisor: d.divisor }), e = r.errores;
    return { correcta: r.valor, errores: { 'PO8-resto-con-el-signo-del-divisor': e.signo.valor, 'PO15-potencia-par-de-negativo': e.parNegativo.valor, 'PO27-resto-es-el-independiente': e.independiente.valor } }; },
  'po-02': d => { const r = motor('polinomios').factorK({ coefs: d.coefs, raiz: d.raiz }), e = r.errores;
    return { correcta: r.valor, errores: { 'PO17-factor-con-el-signo-cambiado': e.signo.valor, 'PO33-factor-con-suma-de-coeficientes': e.sumaCoef.valor, 'AL16-despeje-con-signo-cambiado': e.despeje.valor } }; },
  'pl-01': d => { const r = motor('programacion-lineal').traducir({ porUnidad: [d.p, d.q], total: d.total, frase: d.frase }), e = r.errores;
    return { correcta: r.texto, errores: { 'PL14-coeficientes-cruzados': e.cruzada.texto, 'PL15-a-lo-mas-como-al-menos': e.sentido.texto, 'PL12-inecuacion-como-ecuacion': e.igualdad.texto } }; },
  'pl-02': d => { const r = motor('programacion-lineal').optimizar({ restricciones: d.restricciones, noNegativas: true, objetivo: d.objetivo, sentido: 'max' }), e = r.errores;
    if (r.tipo !== 'unico') throw new Error('el ítem supone un óptimo único');
    return { correcta: r.optimoTexto, errores: { 'PL5-vertice-de-mayor-x': e.mayorX.texto, 'PL4-vertice-mas-lejano': e.masLejano.texto, 'PL7-solo-vertices-de-los-ejes': e.soloEjes.texto } }; },

  // pp-01 y pp-02 (reserva, 19 nov, etapa 5 de álgebra: «Polinomios»; las formas ya tienen 10 pares). La plantilla
  // polinomios-practica no tiene motor: se evalúa aquí, P(1) con la suma de los coeficientes por Horner y P(0) con el
  // último; el grado absoluto, buscando el n que hace al mayor de los grados igual al dado.
  'pp-01': d => { const P = x => d.coefs.reduce((a, c) => a * x + c, 0), p1 = P(1), p0 = P(0);
    return { correcta: p1 + p0, errores: { 'PO-solo-suma-de-coeficientes': p1, 'PO12-p1-como-independiente': 2 * p0, 'PO21-coeficientes-sin-signo': d.coefs.reduce((a, c) => a + Math.abs(c), 0) + p0 } }; },
  'pp-02': d => { const g = n => d.terminos.map(([p, q]) => n + p + q), cual = n => Math.max(...g(n));
    let n = 0; while (cual(n) < d.G) n++;
    if (cual(n) !== d.G) throw new Error('pp-02: ningún n da ese grado');
    const s = g(0), orden = [...s].sort((a, b) => b - a);
    return { correcta: n, errores: { 'PO9-grado-del-primer-termino': d.G - s[0], 'PO-grado-de-otro-termino': d.G - orden[1], 'PO11-suma-los-grados': (d.G - s.reduce((a, b) => a + b, 0)) / s.length } }; },

  // dp-01 y dp-02 (reserva, 19 nov, etapa 6 de álgebra: «División de polinomios»; las formas ya tienen 10 pares). La
  // plantilla division-practica no tiene motor: se rehace aquí. dp-01: el término de lugar k de (x^(pN) − y^(sN)) ÷
  // (x^p − y^s) es x^(p(N − k)) y^(s(k − 1)). dp-02: Ruffini con x = −b/c y el cociente entre c (fracciones exactas
  // con números: los coeficientes salen enteros en los dos ítems).
  'dp-01': d => { const g = k => d.p * (d.N - k) + d.s * (k - 1);
    return { correcta: g(d.k), errores: { 'TAL-TK-EXP-segunda-base-con-k': d.p * (d.N - d.k) + d.s * d.k, 'TAL-CONTEO-termino-siguiente': g(d.k + 1), 'TAL-GRADO-D-grado-del-dividendo': (d.p + d.s) * d.N } }; },
  'dp-02': d => { const [c, b] = d.divisor, fila = x0 => d.coefs.reduce((acc, co, i) => [...acc, i ? co + x0 * acc[i - 1] : co], []);
    const bien = fila(-b / c), mal = fila(b / c), suma = l => l.slice(0, -1).reduce((u, w) => u + w, 0);
    return { correcta: suma(bien) / c, errores: { 'PO3-cociente-falso-sin-dividir': suma(bien), 'PO2-numero-con-el-signo-cambiado': suma(mal) / c, 'TAL-RESTO-EN-Q-suma-el-resto': suma(bien) / c + bien[bien.length - 1] } }; },

  // fz-01 y fz-02 (reserva, 19 nov, etapa 7 de álgebra: «Factorización»; las formas ya tienen 10 pares). La plantilla
  // factorizacion-practica no tiene motor: se rehace aquí. fz-01: g·x(x² − k²) = g·x(x + k)(x − k), tres factores primos
  // (x, x + k, x − k). fz-02: el número que anula a los dos trinomios se busca por fuerza bruta; M = x − a.
  'fz-01': d => { const primos = [0, d.k, -d.k].length;
    return { correcta: primos, errores: { 'TAL-PRIMO-CONST-cuenta-la-constante': primos + (d.g > 1 ? 1 : 0), 'TAL-INCOMPLETA-se-para-antes': 2, 'TAL-NO-FACTORIZA-cree-que-es-primo': 1 } }; },
  'fz-02': d => { const ev = (cs, x) => cs.reduce((a, c) => a * x + c, 0), comunes = [];
    for (let a = -30; a <= 30; a++) if (ev(d.P, a) === 0 && ev(d.Q, a) === 0) comunes.push(a);
    if (comunes.length !== 1) throw new Error('fz-02: el MCD debe ser un solo binomio');
    const a = comunes[0];
    return { correcta: d.k - a, errores: { 'TAL-FACTOR-SIGNO-cambia-el-signo': d.k + a, 'TAL-MCD-SINFACTOR-toma-un-polinomio-entero': ev(d.P, d.k), 'TAL-MCD-MAX-toma-el-otro-polinomio': ev(d.Q, d.k), 'TAL-MCD-PRIMOS-cree-que-no-hay-comun': 1 } }; },

  // ep-01 y ep-02 (reserva, 19 nov, etapa 8 de álgebra: «Ecuaciones polinomiales»; las formas ya tienen 10 pares). La
  // plantilla ecuaciones-polinomiales-practica no tiene motor: se rehace aquí. ep-01: la tercera raíz sale de la suma S y
  // se comprueba con el producto V; k es la suma de los productos de a dos. ep-02: u = x² cumple u² + bu + c = 0; cada u
  // positivo da dos raíces reales.
  'ep-01': d => { const r3 = d.S - d.r1 - d.r2;
    if (d.r1 * d.r2 * r3 !== d.V) throw new Error('ep-01: las raíces no dan el término independiente');
    const k = d.r1 * d.r2 + d.r1 * r3 + d.r2 * r3;
    return { correcta: k, errores: { 'TAL-PIDE-da-la-tercera-raiz': r3, 'TAL-SIGNO-VIETE-cambia-el-signo': -k, 'TAL-VIETE-UNA-una-sola-pareja': d.r1 * d.r2 } }; },
  'ep-02': d => { const D = d.b * d.b - 4 * d.c, us = D < 0 ? [] : [(-d.b + Math.sqrt(D)) / 2, (-d.b - Math.sqrt(D)) / 2];
    const pos = us.filter(u => u > 0).length;
    return { correcta: 2 * pos, errores: { 'TAL-BICUAD-TODAS-cada-u-da-dos-reales': 2 * us.length, 'TAL-BICUAD-POSITIVA-solo-la-positiva': pos, 'TAL-BICUAD-NINGUNA-descarta-todo': us.some(u => u < 0) ? 0 : 2 * pos } }; },

  // bn-01 y bn-02 (reserva, 26 nov, etapa 9 de álgebra: «Binomio de Newton»; las formas ya tienen 10 pares). La plantilla
  // binomio-practica no tiene motor: se rehace aquí, desarrollando el binomio término a término. bn-01: el coeficiente de
  // xᵐ en (x − q)ⁿ. bn-02: el término independiente de (xᵖ + c/x^q)ⁿ, buscando el k cuyo exponente de x es 0.
  'bn-01': d => { const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
    const t = k => comb(d.n, k) * (-d.q) ** k, k = d.n - d.m;
    return { correcta: t(k), errores: { 'SIG-pierde-el-signo': -t(k), 'BLO-no-eleva-el-numero': comb(d.n, k) * -d.q, 'IDX-usa-k-mas-uno': t(k + 1) } }; },
  'bn-02': d => { const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
    const ks = []; for (let k = 0; k <= d.n; k++) if (d.p * (d.n - k) - d.q * k === 0) ks.push(k);
    if (ks.length !== 1) throw new Error('bn-02: el binomio debe tener un solo término sin x');
    const k = ks[0];
    return { correcta: comb(d.n, k) * d.c ** k, errores: { 'TAL-BN-SINC-olvida-el-numero-de-b': comb(d.n, k), 'BLO-no-eleva-el-numero': comb(d.n, k) * d.c, 'IDX-usa-k-menos-uno': comb(d.n, k - 1) * d.c ** (k - 1) } }; },

  // lc-01 y lc-02 (reserva, 1 dic, etapa 10 de álgebra: «Ecuaciones de primer y segundo grado»; las formas ya tienen 10
  // pares). La plantilla ecuaciones-cuadraticas-practica no tiene motor: se rehace aquí. lc-01: cada unidad deja pv − cu y
  // se paga el fijo F: (pv − cu)n − F = G. lc-02: el largo y el ancho suman P/2 y multiplican A; se buscan por fuerza
  // bruta (enteros) y se arma x² − (suma)x + producto = 0.
  'lc-01': d => { const mg = d.pv - d.cu;
    return { correcta: (d.G + d.F) / mg, errores: { 'TAL-COSTO-FIJO-olvida-el-fijo': d.G / mg, 'TAL-COSTO-FIJO-resta-el-fijo': (d.G - d.F) / mg, 'TAL-PIDE-divide-entre-el-precio': (d.G + d.F) / d.pv } }; },
  'lc-02': d => { const lados = []; for (let w = 1; w <= d.P; w++) for (let l = w; l <= d.P; l++) if (2 * (l + w) === d.P && l * w === d.A) lados.push([l, w]);
    if (lados.length !== 1) throw new Error('lc-02: el terreno debe ser uno solo');
    const [l, w] = lados[0], ec = (s, p, signo = '−') => `x² ${signo} ${s}x + ${p} = 0`;
    return { correcta: ec(l + w, l * w), errores: { 'TAL-PERIMETRO-usa-el-perimetro': ec(d.P, d.A), 'TAL-SIGNO-SUMA-signo-de-la-suma': ec(l + w, l * w, '+'), 'TAL-PRODUCTO-cruza-suma-y-producto': ec(l * w, l + w) } }; },

  // in-01 e in-02 (reserva, 1 dic, etapa 11 de álgebra: «Inecuaciones»; las formas ya tienen 10 pares). La plantilla
  // inecuaciones-practica no tiene motor: se rehace aquí probando enteros uno por uno. in-01: los enteros que cumplen
  // a·x + b rel c en las dos condiciones; los errores cambian el borde estricto por uno con igual o al revés. in-02: el
  // menor entero k con x² + bx + k > 0 en todo x (se prueba en una grilla fina y en el vértice −b/2).
  'in-01': d => { const R = { '<': (u, w) => u < w, '>': (u, w) => u > w, '≤': (u, w) => u <= w, '≥': (u, w) => u >= w };
    const OTRA = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }, est = r => r === '<' || r === '>';
    const cuenta = (A, B) => { let n = 0; for (let x = -200; x <= 200; x++) if (R[A[3]](A[0] * x + A[1], A[2]) && R[B[3]](B[0] * x + B[1], B[2])) n++; return n; };
    const cambia = (C, quiere) => (est(C[3]) === quiere ? [C[0], C[1], C[2], OTRA[C[3]]] : C);
    return { correcta: cuenta(d.A, d.B), errores: { 'TAL-BORDE-cuenta-un-borde-que-no-entra': cuenta(cambia(d.A, true), cambia(d.B, true)),
      'TAL-BORDE-deja-fuera-un-borde-que-entra': cuenta(cambia(d.A, false), cambia(d.B, false)), 'TAL-UNA-CONDICION-resuelve-una-sola': 'infinitos' } }; },
  'in-02': d => { const positivo = k => { if (!(-d.b / 2 * (-d.b / 2) + d.b * (-d.b / 2) + k > 0)) return false; for (let i = -2000; i <= 2000; i++) { const x = i / 40; if (!(x * x + d.b * x + k > 0)) return false; } return true; };
    let k = -50; while (!positivo(k)) k++;
    return { correcta: k, errores: { 'TAL-BORDE-acepta-delta-cero': d.b * d.b / 4 % 1 === 0 ? d.b * d.b / 4 : Math.floor(d.b * d.b / 4),
      'TAL-OLVIDA-4-delta-sin-el-4': d.b * d.b + 1, 'TAL-DOS-A-usa-2ac': Math.floor(d.b * d.b / 2) + 1 } }; },

  // va-01 y va-02 (reserva, 3 dic, etapa 12 de álgebra: «Valor absoluto y radicales»; las formas ya tienen 10 pares). La
  // plantilla valor-absoluto-practica no tiene motor: se rehace aquí probando números uno por uno. va-01: las soluciones
  // de |px + q| = |rx + s| en una grilla de denominador 60, y los errores (un solo caso, el opuesto de un solo término, el
  // signo de la suma). va-02: los enteros con |px − q| rel k; los errores cambian el borde, no dividen o toman lo de afuera.
  'va-01': d => { const sol = []; for (let i = -6000; i <= 6000; i++) { const x = i / 60; if (Math.abs(Math.abs(d.p * x + d.q) - Math.abs(d.r * x + d.s)) < 1e-9) sol.push(x); }
    const suma = sol.reduce((a, b) => a + b, 0), uno = (d.s - d.q) / (d.p - d.r);
    return { correcta: suma, errores: { 'AL22-un-solo-caso': uno, 'TAL-CASO-MAL-cambia-un-termino': uno + (d.s - d.q) / (d.p + d.r), 'TAL-SIGNO-SUMA-cambia-el-signo': -suma } }; },
  'va-02': d => { const R = { '<': (u, w) => u < w, '≤': (u, w) => u <= w };
    const cuenta = rel => { let n = 0; for (let t = -200; t <= 200; t++) if (R[rel](Math.abs(d.p * t - d.q), d.k)) n++; return n; };
    const otra = d.rel === '≤' ? '<' : '≤';
    return { correcta: cuenta(d.rel), errores: { [d.rel === '≤' ? 'TAL-BORDE-quita-los-bordes' : 'TAL-BORDE-pone-los-bordes']: cuenta(otra),
      'TAL-SIN-DIVIDIR-no-divide': d.rel === '≤' ? 2 * d.k + 1 : 2 * d.k - 1, 'TAL-EXTERIOR-toma-lo-de-afuera': 'infinitos' } }; },

  // se-01 y se-02 (reserva, 3 dic, etapa 13 de álgebra: «Sistemas de ecuaciones»; las formas ya tienen 10 pares). La
  // plantilla sistemas-practica no tiene motor: se rehace aquí. se-01: x + y = N y P1·x + P2·y = R por sustitución, y la
  // diferencia; los errores dan x, y o N. se-02: el k sin solución se busca probando k en una grilla fina (Δ = 0 y totales
  // fuera de razón); los errores cambian el signo, multiplican por filas o igualan con los totales.
  'se-01': d => { const x = (d.R - d.P2 * d.N) / (d.P1 - d.P2), y = d.N - x;
    return { correcta: x - y, errores: { 'TAL-PIDE-OTRA-da-las-de-precio-mayor': x, 'TAL-PIDE-OTRA-da-las-de-precio-menor': y, 'TAL-SUMA-DIFERENCIA-da-el-total': d.N } }; },
  'se-02': d => { let k = null; for (let i = -6000; i <= 6000 && k === null; i++) { const c = i / 60; if (Math.abs(c * d.b2 - d.a2 * d.b1) < 1e-9 && Math.abs(c * d.c2 - d.a2 * d.c1) > 1e-9) k = c; }
    return { correcta: k, errores: { 'TAL-SIGNO-cambia-el-signo': -k, 'TAL-ASPA-FILAS-multiplica-por-filas': d.a2 * d.b2 / d.b1, 'TAL-PROPORCIONAL-iguala-con-los-totales': d.a2 * d.c1 / d.c2 } }; },
  // md-01 y md-02 (reserva, 3 dic, etapa 14 de álgebra: «Matrices y determinantes»). La plantilla matrices-practica no
  // tiene motor: se rehace aquí. md-01: det(kA) en n × n, con la matriz diagonal [k·d0, k, k] (su determinante es el
  // producto de la diagonal); los errores sacan k una vez, una vez por elemento o una fila de menos. md-02: el elemento
  // (i, j) de AB, fila por columna; los errores cambian i y j, multiplican lugar por lugar o calculan BA.
  'md-01': d => { const diag = Array.from({ length: d.n }, (_, i) => (i === 0 ? d.k * d.d0 : d.k));
    return { correcta: diag.reduce((t, x) => t * x, 1), errores: { 'MT4-lineal': d.k * d.d0, 'MT24-por-elemento': d.k ** (d.n * d.n) * d.d0, 'TAL-K-CUADRADO-una-fila-de-menos': d.k ** (d.n - 1) * d.d0 } }; },
  'md-02': d => { const el = (X, Y, i, j) => X[i - 1].reduce((t, x, k) => t + x * Y[k][j - 1], 0);
    return { correcta: el(d.A, d.B, d.i, d.j), errores: { 'TAL-ELEMENTO-IJ-fila-y-columna-cambiadas': el(d.A, d.B, d.j, d.i), 'MT1-lugar-por-lugar': d.A[d.i - 1][d.j - 1] * d.B[d.i - 1][d.j - 1], 'MT2-calcula-BA': el(d.B, d.A, d.i, d.j) } }; },
  // lgc-01 y lgc-02 (reserva, 10 dic, etapa 17 de álgebra: «Lógica, conjuntos y juegos lógicos»). La plantilla
  // logica-conjuntos-practica no tiene motor: se rehace aquí, contando elementos. lgc-01: n(A ∪ B) armando los dos
  // conjuntos con a, b y c elementos (los c comunes) y contando la unión; los errores no restan, restan dos veces o suman
  // los comunes. lgc-02: los subconjuntos se cuentan uno por uno (máscaras de bits) sobre los elementos distintos de la
  // lista escrita; los errores cuentan el repetido, quitan el vacío o suman en vez de multiplicar.
  'lgc-01': d => { const A = Array.from({ length: d.a }, (_, i) => i), B = Array.from({ length: d.b }, (_, i) => i + d.a - d.c);
    return { correcta: new Set([...A, ...B]).size, errores: { 'LGC-DOB-suma-sin-restar': d.a + d.b, 'TAL-RESTA-DOBLE-resta-dos-veces': d.a + d.b - 2 * d.c, 'TAL-SUMA-INTER-suma-los-comunes': d.a + d.b + d.c } }; },
  'lgc-02': d => { const sub = n => { let k = 0; for (let m = 0; m < 2 ** n; m++) k++; return k; }, n = new Set(d.lista).size;
    return { correcta: sub(n), errores: { 'LGC-DUP-cuenta-el-repetido': sub(d.lista.length), 'LGC-SUB-sin-el-vacio': sub(n) - 1, 'TAL-DOBLE-suma-en-vez-de-multiplicar': 2 * n } }; },
  // nc-01 y nc-02 (reserva, 10 dic, etapa 16 de álgebra: «Números complejos»). La plantilla complejos-practica no tiene
  // motor: se rehace aquí. nc-01: z · z̄ multiplicando (a + bi)(a − bi) término por término. nc-02: el mayor |z| del disco
  // |z − (a + bi)| ≤ R, recorriendo su borde grado por grado.
  'nc-01': d => { const re = d.a * d.a - d.b * (-d.b), im = d.a * (-d.b) + d.b * d.a; if (im !== 0) throw new Error('nc-01: z · z̄ no salió real');
    return { correcta: re, errores: { 'C04-resta-los-cuadrados': d.a * d.a - d.b * d.b, 'TAL-SUMA-PARTES-suma-las-partes': Math.abs(d.a) + Math.abs(d.b), 'TAL-DOBLE-dobla-en-vez-de-elevar': 2 * Math.abs(d.a) + 2 * Math.abs(d.b) } }; },
  'nc-02': d => { let mayor = 0, menor = Infinity; for (let g = 0; g < 3600; g++) { const t = g * Math.PI / 1800, m = Math.hypot(d.a + d.R * Math.cos(t), d.b + d.R * Math.sin(t)); mayor = Math.max(mayor, m); menor = Math.min(menor, m); }
    const h = Math.hypot(d.a, d.b); if (Math.abs(mayor - (h + d.R)) > 1e-3) throw new Error('nc-02: el mayor no es centro más radio');
    return { correcta: Math.round(mayor), errores: { 'TAL-SOLO-CENTRO-modulo-del-centro': h, 'TAL-PIDE-OTRA-da-el-menor': Math.round(menor), 'TAL-SUMA-PARTES-suma-las-partes-del-centro': Math.abs(d.a) + Math.abs(d.b) + d.R } }; },
  // pln-01 y pln-02 (reserva, 10 dic, etapa 15 de álgebra: «Programación lineal»). La plantilla
  // programacion-lineal-practica no tiene motor: se rehace aquí, cruzando las rectas de dos en dos y quedándose con los
  // cruces que cumplen todo. pln-01: vértices de x ≥ 0, y ≥ 0, x + y ≤ s, x ≤ m, y ≤ n. pln-02: mínimo de px + qy con
  // x ≥ 0, y ≥ n0, x + y ≥ s (región no acotada; con p y q positivos el mínimo está en un vértice).
  'pln-01': d => { const R = [[1, 0, 0, 1], [0, 1, 0, 1], [1, 1, d.s, -1], [1, 0, d.m, -1], [0, 1, d.n, -1]], ok = P => R.every(([a, b, c, g]) => g * (a * P[0] + b * P[1] - c) >= -1e-9);
    const todos = []; for (let i = 0; i < 5; i++) for (let k = i + 1; k < 5; k++) { const D = R[i][0] * R[k][1] - R[k][0] * R[i][1]; if (!D) continue;
      const P = [(R[i][2] * R[k][1] - R[k][2] * R[i][1]) / D, (R[i][0] * R[k][2] - R[k][0] * R[i][2]) / D]; if (!todos.some(Q => Math.abs(Q[0] - P[0]) + Math.abs(Q[1] - P[1]) < 1e-9)) todos.push(P); }
    const N = todos.filter(ok).length;
    return { correcta: N, errores: { 'VER-cuenta-un-cruce-de-fuera': N + 1, 'TAL-SIN-ORIGEN-olvida-el-origen': N - 1, 'VER-cuenta-todos-los-cruces': todos.length } }; },
  'pln-02': d => { if (!(d.p > 0 && d.q > 0)) throw new Error('el ítem supone p y q positivos');
    const z = P => d.p * P[0] + d.q * P[1], A = [d.s - d.n0, d.n0], B = [0, d.s], min = Math.min(z(A), z(B));
    for (let x = 0; x <= 30; x += 0.5) for (let y = d.n0; y <= 30; y += 0.5) if (x + y >= d.s && z([x, y]) < min - 1e-9) throw new Error('hay un punto de la región con menos');
    return { correcta: min, errores: { 'VER-el-otro-vertice': Math.max(z(A), z(B)), 'TAL-ORIGEN-cero-en-el-origen': 0, 'UNA-ignora-una-restriccion': z([0, d.n0]) } }; },

  // tfi-01 y tfi-02 (reserva, 23 dic, etapa 19 de álgebra: «Tipos de funciones e inversa»). La plantilla
  // tipos-funciones-practica no tiene motor: se rehace aquí. tfi-01: f⁻¹(q) buscando entre −100 y 100 la entrada entera que
  // da q (y que sea una sola). tfi-02: el mínimo de x² + Bx + C en [a; b] recorriendo el intervalo de milésima en milésima.
  'tfi-01': d => { const f = x => d.m * x + d.b, xs = []; for (let x = -100; x <= 100; x++) if (f(x) === d.q) xs.push(x);
    if (xs.length !== 1) throw new Error('tfi-01: f⁻¹(q) no es una sola entrada entera');
    return { correcta: xs[0], errores: { 'TFI-INV-DIRECTA-calcula-f': f(d.q), 'TFI-INV-MULTIPLICA-multiplica-en-vez-de-dividir': (d.q - d.b) * d.m, 'TFI-INV-RECIPROCO-calcula-1-entre-f': 1 / f(d.q) } }; },
  'tfi-02': d => { const f = x => x * x + d.B * x + d.C; let min = Infinity, max = -Infinity, xmin = NaN;
    for (let i = 0; i <= 1000 * (d.b - d.a); i++) { const x = d.a + i / 1000, y = f(x); if (y < min) { min = y; xmin = x; } if (y > max) max = y; }
    return { correcta: Math.round(min * 1e6) / 1e6, errores: { 'TFI-EXT-BORDE-evalua-solo-el-borde': f(d.a), 'TFI-VERT-ENTRADA-da-la-x-del-vertice': Math.round(xmin * 1e6) / 1e6, 'TFI-MIN-MAX-da-el-maximo': max } }; },
  // sys-01 y sys-02 (reserva, 23 dic, etapa 19 de álgebra: «Sucesiones y series»). La plantilla sucesiones-practica no
  // tiene motor: se rehace aquí. sys-01: los términos de Sₙ = bⁿ − 1 sumando uno por uno hasta que la suma acumulada
  // llega a Sₙ (cada término es lo que falta). sys-02: el cociente con n = 10⁸, que debe quedar a menos de 10⁻⁶ del
  // límite.
  'sys-01': d => { const S = n => d.b ** n - 1, t = []; let acum = 0; for (let n = 1; n <= d.m + 1; n++) { t.push(S(n) - acum); acum += t[n - 1]; }
    return { correcta: t[d.m - 1], errores: { 'SYS-SN-ES-AN-da-la-suma': S(d.m), 'SYS-RESTA-SIGUIENTE-da-el-termino-siguiente': t[d.m], 'SYS-POT-da-la-potencia-sola': d.b ** (d.m - 1) } }; },
  'sys-02': d => { const f = n => (d.a * n * n + d.b) / (d.c * n * n + d.e * n), y = f(1e8), L = Math.round(y * 1e4) / 1e4;
    if (Math.abs(f(1e9) - L) > 1e-6) throw new Error('sys-02: el cociente no se queda quieto');
    return { correcta: L, errores: { 'SYS-LIM-INV-divide-al-reves': 1 / L, 'SYS-LIM-N1-reemplaza-n-por-1': f(1), 'SYS-LIM-CERO-todo-se-va-a-cero': 0 } }; },
  // ---------------- Reserva de geometría (rutina de matemática C) ----------------
  // cg-01 a si-02: congruencia, segmentos-angulos y simetria (en "reserva": las formas de geometría ya tienen 10 pares;
  // geo-05, de Relaciones métricas, volvió a las formas el 18 nov en el lugar que dejó geo-13).
  'cg-01': d => { const r = motor('congruencia').mediatriz({ A: [-d.AB / 2, 0], B: [d.AB / 2, 0], t: d.t }), e = r.errores;
    if (Math.abs(r.PA - r.PB) > 1e-9) throw new Error('P no equidista de A y B');
    return { correcta: r.PB, errores: { 'PM-como-PB': e.PMcomoPB, 'suma-de-segmentos': e.suma, 'GE11-resta-cuadrados': e.restaCuadrados } }; },
  'cg-02': d => { const r = motor('congruencia').medianaHipotenusa({ catetos: [d.AB, d.BC] }), e = r.errores;
    if (Math.abs(r.hipotenusa - d.AC) > 1e-9) throw new Error('la hipotenusa del enunciado no es la del motor');
    return { correcta: r.mediana, errores: { 'mediana-igual-cateto': e.cateto, 'GE8-mediana-como-altura': e.altura, 'mediana-promedio-catetos': e.promedioCatetos } }; },
  // cg-03 y cg-04 (19 nov, etapa 5, Congruencia): la práctica geo-congruencia es un generador sin motor; aquí se rehacen
  // aparte. cg-03: p·x − q = x + s (AB = CD por LAL con los opuestos por el vértice). cg-04: la altura BH deja un notable
  // de 45° (AH = BH) y uno de 37° y 53° (BH = 3k frente a 37°, 4k frente a 53°).
  'cg-03': d => { let x = NaN; for (let t = -50; t <= 100; t++) if (d.p * t - d.q === t + d.s) x = t;
    let xs = NaN; for (let t = -50; t <= 100; t++) if ((d.p - 1) * t === d.s - d.q) xs = t;   // pasar −q sin cambiarle el signo
    return { correcta: d.p * x - d.q, errores: { 'GE-CON30': x, 'GE-CON31': 2 * (d.p * x - d.q), 'GE-TRI15': d.p * xs - d.q } }; },
  'cg-04': d => { const k = d.C === 37 ? d.BH / 3 : d.BH / 4, hc = d.C === 37 ? 4 * k : 3 * k;
    return { correcta: d.BH + hc, errores: { 'GE-CON72': hc, 'GE-CON73': 2 * d.BH, 'GE-CON64': d.BH + 5 * k } }; },
  // pc-01 y pc-02 (19 nov, etapa 6, Polígonos y cuadriláteros; reserva: las formas ya tienen 10 pares). La práctica
  // geo-poligonos-cuadrilateros es un generador sin motor: aquí se rehacen aparte, con coordenadas. pc-01: paralelogramo
  // de lados ab y bc (m∠A = 70°), corte de la bisectriz de A con BC. pc-02: un trapecio de bases B y b; P y Q, puntos
  // medios de las diagonales, sobre la mediana.
  'pc-01': d => { const t = 70 * PI / 180, Dd = [d.bc * Math.cos(t), d.bc * Math.sin(t)], C = [d.ab + Dd[0], Dd[1]], k = Math.tan(t / 2), s = d.ab * k / (Dd[1] - Dd[0] * k), E = [d.ab + s * Dd[0], s * Dd[1]];
    const r = x => Math.round(x * 1e6) / 1e6;
    return { correcta: r(Math.hypot(C[0] - E[0], C[1] - E[1])), errores: { 'GE-PC12': r(Math.hypot(E[0] - d.ab, E[1])), 'GE-PC13': d.bc / 2, 'GE-PC14': d.ab + d.bc } }; },
  'pc-02': d => { const A = [0, 0], Dd = [d.B, 0], Bt = [1.5, 3], Ct = [1.5 + d.b, 3], Pp = [(A[0] + Ct[0]) / 2, 1.5], Q = [(Bt[0] + Dd[0]) / 2, 1.5], M = [(A[0] + Bt[0]) / 2, 1.5], N = [(Dd[0] + Ct[0]) / 2, 1.5];
    return { correcta: Q[0] - Pp[0], errores: { 'GE-TRP1': N[0] - M[0], 'GE-TRP2': d.B - d.b, 'GE-TRP3': Pp[0] - M[0] } }; },
  // ci-01 y ci-02 (19 nov, etapa 7, Circunferencia; reserva: las formas ya tienen 10 pares). geo-circunferencia es un
  // generador sin motor: aquí se rehacen aparte. ci-01: Pitot, probando cada DA entera contra el cuadrilátero de verdad
  // (cuatro tramos tangentes t1..t4 desde los vértices: AB = t1 + t2, BC = t2 + t3, CD = t3 + t4). ci-02: con
  // coordenadas, las tangentes en los extremos del arco cercano y el ángulo medido en su corte.
  'ci-01': d => { let da = NaN; for (let t2 = 0.5; t2 < d.AB; t2 += 0.5) { const t1 = d.AB - t2, t3 = d.BC - t2, t4 = d.CD - t3; if (t1 > 0 && t3 > 0 && t4 > 0) { da = t4 + t1; break; } }
    return { correcta: da, errores: { 'GE-PIT2': d.BC, 'GE-PIT3': d.AB + d.BC - d.CD, 'GE-PIT5': (d.AB + d.CD) / 2 } }; },
  'ci-02': d => { const g = x => x * PI / 180, T1 = [Math.cos(g(d.c / 2)), Math.sin(g(d.c / 2))], T2 = [T1[0], -T1[1]];
    // Las dos tangentes son simétricas respecto al eje x: se cortan en Q = (1 / cos(c/2), 0).
    const Q = [1 / T1[0], 0], u = [T1[0] - Q[0], T1[1] - Q[1]], w = [T2[0] - Q[0], T2[1] - Q[1]];
    const ang = Math.round(Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180 / PI * 1e6) / 1e6;
    return { correcta: ang, errores: { GE15: d.c / 2, 'GE-ANG2': d.c, GE16: 360 - 2 * d.c } }; },
  // ps-01 y ps-02 (19 nov, etapa 8, Proporcionalidad y semejanza; reserva: las formas ya tienen 10 pares). geo-semejanza es
  // un generador sin motor: aquí se rehacen aparte. ps-01: Thales con coordenadas (paralelas horizontales, la segunda
  // secante corta las mismas alturas) y DE medido. ps-02: el pie de la bisectriz como corte de la bisectriz (suma de los
  // unitarios de AB y AC) con BC.
  // (Una sola parte del reparto: BC entre las partes de la razón AB : AC reducida.)
  'ps-01': d => { const h1 = 0.3 * d.AB, h2 = 0.3 * d.BC, s2 = (h1 + h2) / d.DF, de = h1 / s2;
    return { correcta: Math.round(de * 1e6) / 1e6, errores: { GE22: d.DF * d.AB / d.BC, 'GE-THA4': d.DF / 2, 'GE-THA5': Math.round((d.DF - de) * 1e6) / 1e6 } }; },
  'ps-02': d => { const x = (d.AB * d.AB + d.AC * d.AC - d.BC * d.BC) / (2 * d.AB), C = [x, Math.sqrt(d.AC * d.AC - x * x)], B = [d.AB, 0];
    const u = [B[0] / d.AB + C[0] / d.AC, B[1] / d.AB + C[1] / d.AC], r = [C[0] - B[0], C[1] - B[1]], den = u[0] * r[1] - u[1] * r[0];
    const t = (B[0] * r[1] - B[1] * r[0]) / den, D = [u[0] * t, u[1] * t], bd = Math.round(Math.hypot(D[0] - B[0], D[1] - B[1]) * 1e6) / 1e6;
    return { correcta: bd, errores: { GE8: d.BC / 2, 'GE-PIE1': Math.round((d.BC - bd) * 1e6) / 1e6, 'GE-PIE3': d.BC * ((f, a, b) => f(f, a, b))((f, a, b) => (b ? f(f, b, a % b) : a), d.AB, d.AC) / (d.AB + d.AC) } }; },
  // pn-01 y pn-02 (26 nov, etapa 9, Puntos notables; reserva: las formas ya tienen 10 pares). geo-puntos-notables es un
  // generador sin motor: aquí se rehacen aparte. pn-01: el baricentro como promedio de los vértices en un triángulo con su
  // mediana AM medida y escalada. pn-02: el incentro con pesos en los lados y el pie de su perpendicular sobre AB.
  'pn-01': d => { const A = [2, 7], M = [4.5, 0], G = [11 / 3, 7 / 3], k = d.AM / Math.hypot(A[0] - M[0], A[1] - M[1]);
    const ag = Math.round(Math.hypot(A[0] - G[0], A[1] - G[1]) * k * 1e6) / 1e6;
    return { correcta: ag, errores: { 'GE-PN2': d.AM / 2, 'GE-PN3': Math.round((d.AM - ag) * 1e6) / 1e6, 'GE-PN4': 3 * d.AM / 4 } }; },
  'pn-02': d => { const x = (d.AB * d.AB + d.AC * d.AC - d.BC * d.BC) / (2 * d.AB), A = [0, 0], B = [d.AB, 0], C = [x, Math.sqrt(d.AC * d.AC - x * x)];
    const s = d.AB + d.AC + d.BC, I = [(d.BC * A[0] + d.AC * B[0] + d.AB * C[0]) / s, (d.BC * A[1] + d.AC * B[1] + d.AB * C[1]) / s];
    const af = Math.round(I[0] * 1e6) / 1e6;
    return { correcta: af, errores: { 'GE-IN1': d.AB / 2, 'GE-IN2': s / 2 - d.AC, 'GE-IN3': s / 2 } }; },
  // rme-01 y rme-02 (1 dic, etapa 10, Relaciones métricas; reserva). geo-relaciones-metricas es un generador sin motor:
  // aquí se rehacen aparte. rme-01: B en la semicircunferencia de diámetro AC (Tales), con coordenadas. rme-02: una
  // circunferencia con la secante por su centro y la tangente por Pitágoras con el radio.
  'rme-01': d => { const m = d.AH, n = d.HC !== undefined ? d.HC : d.AC - d.AH, R = (m + n) / 2, B = [m, Math.sqrt(R * R - (m - R) ** 2)], r6 = x => Math.round(x * 1e6) / 1e6;
    return { correcta: r6(Math.hypot(B[0], B[1])), errores: { 'GE-RM1': r6(Math.hypot(m + n - B[0], B[1])), GE18: r6(B[1]), GE11: r6(Math.sqrt((m + n) ** 2 - m * m)) } }; },
  'rme-02': d => { const r = d.AB / 2, OP = d.PA + r, r6 = x => Math.round(x * 1e6) / 1e6;
    return { correcta: r6(Math.sqrt(OP * OP - r * r)), errores: { 'GE-POT2': r6(Math.sqrt(d.PA * d.AB)), 'GE-POT1': (2 * d.PA + d.AB) / 2, 'GE-SEG-diferencia': d.AB } }; },
  // pr-01 y pr-02 (2 dic, etapa 11, Polígonos regulares; reserva). geo-poligonos es un generador sin motor: aquí se
  // rehacen aparte. pr-01: el polígono armado girando vértices, y el ángulo interior medido hasta dar con n. pr-02: el
  // triángulo inscrito con coordenadas y la distancia del centro al punto medio de un lado.
  'pr-01': d => { const ang = n => { const t = 2 * Math.PI / n, V = [[1, 0], [Math.cos(t), Math.sin(t)], [Math.cos(2 * t), Math.sin(2 * t)]], u = [V[0][0] - V[1][0], V[0][1] - V[1][1]], w = [V[2][0] - V[1][0], V[2][1] - V[1][1]];
      return Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI; };
    let n = 3; while (Math.abs(ang(n) - d.interior) > 1e-9 && n < 400) n++;
    const th = 180 - d.interior;
    return { correcta: n, errores: { 'GE-POL20': th, 'GE-REG3': 180 / th } }; },
  'pr-02': d => { const r6 = x => Math.round(x * 1e6) / 1e6, A = [0, d.R], B = [d.R * Math.cos(-Math.PI / 6), d.R * Math.sin(-Math.PI / 6)], C = [-B[0], B[1]], M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
    const a = Math.hypot(...M), hex = Math.hypot(d.R * (1 + Math.cos(Math.PI / 3)) / 2, d.R * Math.sin(Math.PI / 3) / 2);
    return { correcta: r6(a), errores: { 'GE-REG1': Math.hypot(...A), 'GE-REG5': r6(hex), 'GE-REG5-altura': r6(Math.hypot(A[0] - M[0], A[1] - M[1])) } }; },
  // ap-01 y ap-02 (3 dic, etapa 12, Áreas de regiones triangulares y cuadrangulares; reserva). geo-areas-triangulares es
  // un generador sin motor: aquí se rehacen aparte, con coordenadas y la fórmula del cordón. ap-01: A más allá de B, a la
  // altura h y a la distancia AB de B. ap-02: un triángulo de área S, M en el medio de BC y N en el medio de AM.
  'ap-01': d => { const cordon = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    const r6 = x => Math.round(x * 1e6) / 1e6, pie = Math.sqrt(d.AB * d.AB - d.h * d.h), A = [-pie, d.h], B = [0, 0], C = [d.BC, 0];
    return { correcta: r6(cordon([A, B, C])), errores: { 'GE7-lado-como-altura': r6(d.BC * Math.hypot(...A) / 2), 'GE-AR1': r6(cordon([A, [-pie, 0], C])), 'area-sin-dividir-entre-2': r6(2 * cordon([A, B, C])) } }; },
  'ap-02': d => { const cordon = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    const r6 = x => Math.round(x * 1e6) / 1e6, A = [0.3, 2 * d.S], B = [0, 0], C = [1, 0], M = [(B[0] + C[0]) / 2, 0], N = [(A[0] + M[0]) / 2, (A[1] + M[1]) / 2], bnm = cordon([B, N, M]);
    return { correcta: r6(bnm), errores: { 'GE-AR2': r6(cordon([A, B, M])), 'GE-AR3': r6(bnm / 2), 'GE6-parecidos-iguales': r6(d.S / 3) } }; },
  // lac-01 y lac-02 (3 dic, etapa 13, Longitud de la circunferencia y áreas circulares; reserva). geo-areas-circulares es un
  // generador sin motor: aquí se rehacen aparte. lac-01: la franja se mide integrando anillos delgados de r a r + ancho
  // (2π · ρ · dρ, Simpson). lac-02: el contorno se recorre con una poligonal fina por el arco (llevada a π ≈ 3,14) más los dos radios.
  'lac-01': d => { const r6 = x => Math.round(x * 1e6) / 1e6, R = d.r + d.ancho, n = 2000, h = d.ancho / n;
    let s = 0; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * 2 * Math.PI * (d.r + i * h);
    return { correcta: r6(s * h / 3), errores: { 'GE-LAC3': r6(Math.PI * d.ancho ** 2), 'GE-LAC7': r6(Math.PI * R * R), 'GE-LAC3-suma': r6(Math.PI * (R * R + d.r * d.r)) } }; },
  'lac-02': d => { const r6 = x => Math.round(x * 1e6) / 1e6, n = 200000, t = d.theta * Math.PI / 180;
    let arco = 0; for (let i = 0; i < n; i++) arco += Math.hypot(Math.cos(t * (i + 1) / n) - Math.cos(t * i / n), Math.sin(t * (i + 1) / n) - Math.sin(t * i / n)) * d.r;
    arco = r6(arco * d.pi / Math.PI); // con π ≈ 3,14, como pide el enunciado
    return { correcta: r6(arco + 2 * d.r), errores: { 'GE-LAC4': arco, 'GE-LAC4-un-radio': r6(arco + d.r), 'GE19-diametro-como-radio': r6(2 * arco + 4 * d.r) } }; },
  // rcf-01 y rcf-02 (3 dic, etapa 14, Razonamiento con figuras; reserva). geo-razona-figuras es un generador sin motor:
  // aquí se cuenta aparte. rcf-01: cada rectángulo se elige por sus cuatro bordes, uno por uno. rcf-02: se recorren los
  // n³ cubitos y se cuentan los que tienen alguna cara en el borde del cubo (auditoría, 3 dic: antes pedía los de dos caras,
  // la misma tarea que el p3 del papel con otra clase).
  'rcf-01': d => { let n = 0, lineas = 0;
    for (let a = 0; a <= d.filas; a++) for (let b = a + 1; b <= d.filas; b++) for (let c = 0; c <= d.columnas; c++) for (let e = c + 1; e <= d.columnas; e++) n++;
    for (let a = 0; a <= d.filas; a++) for (let c = 0; c <= d.columnas; c++) lineas++;
    return { correcta: n, errores: { 'GE-RCF9': d.filas * d.columnas, 'GE-RCF11': lineas, 'GE-RCF10': 2 * n } }; },
  'rcf-02': d => { const borde = u => u === 0 || u === d.n - 1; let alguna = 0, adentro = 0, menosUno = 0, caras = 0;
    for (let x = 0; x < d.n; x++) for (let y = 0; y < d.n; y++) for (let z = 0; z < d.n; z++) {
      const k = [x, y, z].filter(borde).length; if (k > 0) alguna++; else adentro++; caras += k;
      if (x === 0 || y === 0 || z === 0) menosUno++; // quitar un interior de n − 1: una sola capa por arista
    }
    return { correcta: alguna, errores: { 'GE13-cuenta-caras': caras, 'GE-RCF12': menosUno, 'GE-RCF12-los-de-adentro': adentro } }; },
  // pol-01 y pol-02 (10 dic, etapa 17, Poliedros; reserva). geo-poliedros es un generador sin motor: aquí se cuenta
  // aparte. pol-01: se arma la pirámide arista por arista; al cortar una esquina, cada arista que llegaba a ella deja una
  // arista nueva (el borde de la cara chica). pol-02 (cambiado por el auditor, 10 dic: el del octaedro repetía el
  // ejemplo 10 de la idea 4): el cubo de arista 1 por coordenadas, del vértice (0, 0, 0) al centro de la cara x = 1;
  // los factores se redondean a 1,41, 1,73 y 2,45 como pide el enunciado.
  'pol-01': d => { const aristas = []; for (let i = 0; i < d.n; i++) aristas.push([i, (i + 1) % d.n], [i, d.n]);
    const grado = Array(d.n + 1).fill(0); for (const [i, j] of aristas) { grado[i]++; grado[j]++; }
    const nuevas = grado.reduce((s, g) => s + g, 0), V = d.n + 1, A = aristas.length, despues = A + nuevas;
    return { correcta: despues, errores: { 'GE-POLI5-una-por-esquina': A + V, 'GE-POLI5-tres-por-esquina': A + 3 * V, 'GE-POLI3': 2 * despues } }; },
  'pol-02': d => { const P = [0, 1].flatMap(x => [0, 1].flatMap(y => [0, 1].map(z => [x, y, z])));
    const dd = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), v = P[0], lejos = [1, 0.5, 0.5], cerca = [0, 0.5, 0.5];
    const r1 = x => Math.round(x * 10) / 10, f = x => Math.round(x * 100) / 100;
    // El centro de la cara x = 1 (no contiene al vértice) queda a √1,5 = √6/2 de la arista; se redondea con √6 ≈ 2,45.
    if (Math.abs(dd(v, lejos) - Math.sqrt(6) / 2) > 1e-12) throw new Error('la distancia al centro lejano no es √6/2');
    return { correcta: r1(d.a * f(Math.sqrt(6)) / 2), errores: { 'GE-POLI9-diagonal-cara': r1(d.a * f(dd(v, P[3]))), 'GE-POLI9': r1(d.a * f(dd(v, P[7]))), 'GE-POLI9-centro-cara-propia': r1(d.a * f(Math.SQRT2) / 2) } }; },
  // ge-01 y ge-02 (10 dic, etapa 16, Rectas y planos en el espacio; reserva). geo-rectas-planos es un generador sin motor:
  // aquí se calcula aparte, con coordenadas. ge-01: se recorre la recta del borde y se toma el punto más cercano al foco.
  // ge-02: el ángulo de la diagonal (a, b, h) con el plano de la base, por su componente vertical, redondeado al grado.
  'ge-01': d => { const r2 = x => Math.round(x * 100) / 100; let min = Infinity;
    for (let t = -50; t <= 50; t += 0.001) min = Math.min(min, Math.hypot(d.d, t, d.h));
    return { correcta: Math.round(min * 1e6) / 1e6, errores: { 'GE-ESP5': d.h, 'GE-ESP6': d.h + d.d, 'GE-ESP6-resta': r2(Math.sqrt(Math.abs(d.h * d.h - d.d * d.d))) } }; },
  'ge-02': d => { const g = x => Math.round(x * 180 / Math.PI), largo = Math.hypot(d.a, d.b, d.h);
    return { correcta: g(Math.asin(d.h / largo)), errores: { 'GE-ESP3-arista': g(Math.atan2(d.h, d.a)), 'GE-ESP2': g(Math.atan2(d.b, d.a)), 'GE-ESP2-otro': g(Math.atan2(d.a, d.b)) } }; },
  // sim-01 y sim-02: geometria.simetria (etapa 15, reserva). sim-01: el recorrido mínimo de A a B tocando el eje x, por
  // búsqueda numérica del punto de contacto (sin reflejar). sim-02: los planos de simetría de un prisma recto de base
  // regular, contados con nucleo/solidos3d.js.
  'sim-01': d => { const largo = x => Math.hypot(x - d.ax, d.ay) + Math.hypot(d.bx - x, d.by); let lo = Math.min(d.ax, d.bx), hi = Math.max(d.ax, d.bx);
    for (let i = 0; i < 200; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (largo(m1) < largo(m2)) hi = m2; else lo = m1; }
    return { correcta: Math.round(largo((lo + hi) / 2) * 1e6) / 1e6, errores: { 'GE-SIM-directo-recto': Math.hypot(d.bx - d.ax, d.by - d.ay), 'GE-SIM-directo-baja': d.ay + Math.abs(d.bx - d.ax) + d.by, 'GE-SIM-directo-suma': Math.abs(d.bx - d.ax) + Math.abs(d.by - d.ay) } }; },
  'sim-02': d => { const S3 = require(path.join(__dirname, '..', '..', 'nucleo', 'solidos3d.js'));
    return { correcta: S3.planosSimetria(S3.poliedro(`prisma-${d.lados}`)).length, errores: { 'GE-SIM5-sin-horizontal': d.lados, 'GE-SIM-doble': 2 * d.lados, 'GE-SIM5-dos-horizontales': d.lados + 2 } }; },
  'sa-01': d => { const r = motor('segmentos-angulos').ecuacionPar('alternos internos', [d.a1, d.b1], [d.a2, d.b2]), e = r.errores;
    return { correcta: r.x, errores: { 'GE17-suplementa-alternos': e.otraRelacion.x, 'despeje-signo': e.despejeSigno, 'da-el-angulo-y-no-x': e.xEsElAngulo } }; },
  'sa-02': d => { const r = motor('segmentos-angulos').solapados({ AC: d.AC, BD: d.BD, AD: d.AD }), e = r.errores;
    return { correcta: r.BC, errores: { 'suma-segmentos-solapados': e.sumaSolapados, 'resta-da-otro-segmento': e.restaConAD, 'promedia-los-datos': e.promedio } }; },
  'si-01': d => { const r = motor('simetria').reflejar({ x: d.x, y: d.y }, { m: 1, n: d.n }), e = r.errores, k = P => punto(P.x, P.y);
    return { correcta: k(r.P), errores: { 'se-queda-en-el-pie': k(e.pie), 'refleja-en-vertical': k(e.vertical), 'intercambia-coordenadas': k(e.intercambia) } }; },
  'si-02': d => { const S = motor('simetria'), r = S.prediccionEjes(S.figura('regular', d.n, 3)), e = r.errores;
    // El motor dibuja el polígono regular con un vértice arriba, como dice el enunciado.
    if (!r.simetrias.ejes.some(x => Math.abs(x.angulo - 90) < 1e-9)) throw new Error('el polígono no tiene un vértice arriba');
    return { correcta: r.ejes, errores: { 'solo-el-eje-vertical': e.soloVertical, 'impar-sin-ejes': e.ninguno, 'cuenta-vertices-y-lados-aparte': e.dobleCuenta } }; },

  // ---------------- Reserva de trigonometría (rutina de matemática C) ----------------
  // tt-01 y tt-02: transformaciones-trig (en "reserva" mientras la plantilla no entre al catálogo).
  // tri-11 (reserva; las formas ya tienen 10 pares): la condición 2C − S entre los números de un mismo ángulo. Sin k: la
  // medida es una fracción f de vuelta, S = 360f y C = 400f, y la condición da f.
  'tri-11': d => { const f = d.dato / (2 * 400 - 360), S = 360 * f, C = 400 * f;
    return { correcta: S, errores: { 'SCR-SUMA-dato-como-angulo': d.dato, 'SCR-OTRA-da-C': C, 'SCR-K-da-k': S / 9 } }; },
  // tri-12 y tri-13 (reserva, 19 nov, etapa 6 de trigonometría: «Longitud de arco y sector»; las formas ya tienen 10
  // pares). Cuentas aparte, sin el generador: el área del sector con el ángulo pasado a radianes, y la rueda que rodea a
  // otra fija k veces más grande (su centro recorre una circunferencia de radio (k + 1)r).
  'tri-12': d => { const t = d.g * PI / 180;
    return { correcta: t * d.r * d.r / 2, errores: { 'TR4-area-con-grados': d.g * d.r * d.r / 2, 'SEC-MITAD-sin-la-mitad': t * d.r * d.r, 'SEC-ARCO-da-el-arco': t * d.r } }; },
  'tri-13': d => ({ correcta: d.k + 1, errores: { 'VUEL-CONTACTO-borde-de-la-fija': d.k, 'VUEL-DENTRO-resta-los-radios': d.k - 1, 'VUEL-DIAMETRO-media-vuelta': 2 * (d.k + 1) } }),
  // tri-14 y tri-15 (reserva, 19 nov, etapa 7 de trigonometría: «Resolución de triángulos rectángulos»; las formas ya
  // tienen 10 pares). Cuentas aparte, sin el generador: los lados de los triángulos notables (convención del examen para
  // 37° y 53°). tri-14: la hipotenusa con el cateto opuesto. tri-15: la altura con dos elevaciones del mismo lado.
  'tri-14': d => { const L = { 37: [3, 4, 5], 53: [4, 3, 5] }[d.g], k = d.k;
    return { correcta: k * L[2] / L[0], errores: { 'RES-MULTIPLICA-hipotenusa-con-seno': k * L[0] / L[2], 'TR9-divide-entre-coseno': k * L[2] / L[1], 'RES-HIP-da-el-otro-cateto': k * L[1] / L[0] } }; },
  'tri-15': d => { const LT = { 37: [3, 4], 45: [1, 1], 53: [4, 3] }, cot = g => LT[g][1] / LT[g][0], tn = g => LT[g][0] / LT[g][1];
    return { correcta: d.m / (cot(d.a) - cot(d.b)), errores: { 'DOS-SUMA-suma-cotangentes': d.m / (cot(d.a) + cot(d.b)), 'DOS-UN-TRIANGULO-avance-como-distancia': d.m * tn(d.b), 'DOS-MULTIPLICA-en-vez-de-dividir': d.m * (cot(d.a) - cot(d.b)) } }; },
  // tri-16 y tri-17 (reserva, 19 nov, etapa 8 de trigonometría: «Ángulos en posición normal»; las formas ya tienen 10
  // pares). Cuentas aparte, sin el generador: tri-16 con el punto (r con Math.hypot); tri-17 arma P con la razón dada y
  // el signo de cada coordenada en su cuadrante (la que falta sale de Pitágoras).
  'tri-16': d => { const r = Math.hypot(d.x, d.y);
    return { correcta: d.x / r, errores: { 'TR12-coseno-sin-signo': Math.abs(d.x) / r, 'TR11-da-el-seno': d.y / r, 'TR7-la-abscisa-como-razon': d.x } }; },
  'tri-17': d => { const SG = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] }[d.q], otro = Math.sqrt(d.d * d.d - d.n * d.n);
    const [x, y] = d.dado === 'sen' ? [SG[0] * otro, d.n] : [d.n, SG[1] * otro], [x2, y2] = d.dado === 'sen' ? [-x, y] : [x, -y], r = d.d;
    return { correcta: y / x, errores: { 'RN-RAIZ-x-del-otro-cuadrante': y2 / x2, 'TRPN-INVERSA-da-la-cotangente': x / y, 'TR11-cambia-x-por-y': d.dado === 'sen' ? x / r : y / r } }; },
  // tri-18 y tri-19 (reserva, 26 nov, etapa 9: «Reducción al primer cuadrante»). Cuentas aparte, con Math y el ángulo de
  // verdad: tri-18, sen(−g) y sus errores con el coseno; tri-19, tan(90° + φ) con φ = atan t.
  'tri-18': d => { const R = d.g * Math.PI / 180, v = -Math.sin(R), cof = Math.sign(v) * Math.abs(Math.cos(R));
    return { correcta: v, errores: { 'TR15-olvida-el-menos-de-menos-theta': -v, 'TR14-cambia-a-coseno': cof, 'TR14-TR15-coseno-sin-el-menos': -cof } }; },
  'tri-19': d => { const f = Math.atan(d.t), v = Math.tan(Math.PI / 2 + f);
    return { correcta: v, errores: { 'TR14-conserva-la-tangente': -Math.tan(f), 'TR12-sin-signo': -v, 'TR14-TR12-conserva-y-sin-signo': Math.tan(f) } }; },
  // tri-20 y tri-21 (reserva, 1 dic, etapa 10: «Circunferencia trigonométrica»). Cuentas aparte, con Math: tri-20, el
  // área de O, B(0, 1) y P con la fórmula del cordón; tri-21, el intervalo de a · f(θ) + b por un barrido de 0,1° del cuadrante.
  'tri-20': d => { const R = d.g * Math.PI / 180, x = Math.cos(R), y = Math.sin(R), area = Math.abs(0 * 1 - 0 * 0 + 0 * y - x * 1 + x * 0 - 0 * y) / 2;
    return { correcta: area, errores: { 'TR12-area-con-signo': -area, 'TR11-altura-con-la-otra-linea': Math.abs(y) / 2, 'TRCT-AREA-MITAD-sin-dividir': 2 * area } }; },
  'tri-21': d => { const F = d.fn === 'sen' ? Math.sin : Math.cos, vs = [];
    for (let i = 1; i < 900; i++) vs.push(d.a * F((90 * (d.q - 1) + i / 10) * Math.PI / 180) + d.b);
    const lo = Math.round(Math.min(...vs)), hi = Math.round(Math.max(...vs)), A = Math.abs(d.a), m = s => String(s).replace('-', '−');
    const ls = []; for (let i = 1; i < 900; i++) ls.push(F((90 * (d.q - 1) + i / 10) * Math.PI / 180));
    const l0 = Math.round(Math.min(...ls)), l1 = Math.round(Math.max(...ls));
    return { correcta: `⟨${m(lo)}; ${m(hi)}⟩`, errores: { 'TRCT-INVIERTE-no-invierte': `⟨${m(A * l0 + d.b)}; ${m(A * l1 + d.b)}⟩`, 'TRCT-RANGO-toda-la-vuelta': `⟨${m(d.b - A)}; ${m(d.b + A)}⟩`, 'TRCT-BORDE-intervalo-cerrado': `[${m(lo)}; ${m(hi)}]` } }; },
  // tri-22 y tri-23 (reserva, 1 dic, etapa 11: «Funciones trigonométricas»). Cuentas aparte, con Math: tri-22, el rango de
  // a · f(x) + d por un barrido de 0,05° del tramo (y los bordes, la vuelta entera y el tramo de f sin la cuenta); tri-23, el
  // menor corrimiento k·π/60 que repite sen mx + f(nx) en 200 puntos.
  'tri-22': d => { const F = d.fn === 'sen' ? Math.sin : Math.cos, fr = v => { for (let q = 1; q <= 12; q++) { const n = Math.round(v * q); if (Math.abs(v * q - n) < 1e-9) { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), k = m(n, q) || 1; return `${n < 0 ? '−' : ''}${Math.abs(n / k)}${q / k === 1 ? '' : '/' + q / k}`; } } return String(v); };
    const us = []; for (let i = 0; i <= 20 * (d.x1 - d.x0); i++) us.push(F((d.x0 + i / 20) * Math.PI / 180));
    const u0 = Math.min(...us), u1 = Math.max(...us), b0 = F(d.x0 * Math.PI / 180), b1 = F(d.x1 * Math.PI / 180), A = Math.abs(d.a);
    const ys = us.map(u => d.a * u + d.d), yb = [d.a * b0 + d.d, d.a * b1 + d.d];
    return { correcta: `[${fr(Math.min(...ys))}; ${fr(Math.max(...ys))}]`, errores: { 'FUN-BORDES-solo-los-bordes': `[${fr(Math.min(...yb))}; ${fr(Math.max(...yb))}]`,
      'TRCT-RANGO-toda-la-vuelta': `[${fr(d.d - A)}; ${fr(d.d + A)}]`, 'FUN-SOLO-BASE-sin-la-cuenta': `[${fr(u0)}; ${fr(u1)}]` } }; },
  'tri-23': d => { const f = x => Math.sin(d.m * x) + Math.cos(d.n * x);
    const T = (() => { for (let k = 1; k <= 600; k++) { const t = k * Math.PI / 60; let ok = true; for (let i = 0; i < 200 && ok; i++) { const x = 0.11 + 0.07 * i; if (Math.abs(f(x + t) - f(x)) > 1e-9) ok = false; } if (ok) return t; } return NaN; })();
    return { correcta: T, errores: { 'PER-MENOR-el-mas-corto': 2 * Math.PI / Math.max(d.m, d.n), 'PER-SUMA-suma-de-periodos': 2 * Math.PI / d.m + 2 * Math.PI / d.n, 'FUN-SUMA-B-suma-los-B': 2 * Math.PI / (d.m + d.n) } }; },
  // tri-24 y tri-25 (reserva, 3 dic, etapa 12: «Funciones trigonométricas inversas»). Cuentas aparte, con Math: tri-24, los x
  // de un barrido de 1/1200 donde |bx + c| ≤ 1 (y los tramos de los tres errores); tri-25, el x de [−1; 1] que cumple la
  // ecuación, buscado con un barrido de 0,00001 (el ángulo que se despeja: arccos x en la forma E, arcsen x en la C).
  'tri-24': d => { const fr = v => { for (let q = 1; q <= 12; q++) { const n = Math.round(v * q); if (Math.abs(v * q - n) < 1e-6) { const m = (a, b) => (b ? m(b, a % b) : Math.abs(a)), k = m(n, q) || 1; return `${n < 0 ? '−' : ''}${Math.abs(n / k)}${q / k === 1 ? '' : '/' + q / k}`; } } return String(v); };
    const xs = []; for (let i = 0; i <= 24000; i++) { const x = -10 + i / 1200; if (Math.abs(d.b * x + d.c) <= 1 + 1e-9) xs.push(x); }
    const iv = (a, b) => `[${fr(Math.min(a, b))}; ${fr(Math.max(a, b))}]`;
    return { correcta: iv(xs[0], xs[xs.length - 1]), errores: { 'IN14-copia-el-dominio': '[−1; 1]', 'IN15-signo-al-despejar': iv((-1 + d.c) / d.b, (1 + d.c) / d.b), 'IN16-no-divide': iv(-1 - d.c, 1 - d.c) } }; },
  'tri-25': d => { const L = d.forma === 'E' ? x => Math.acos(x) - Math.asin(x) : x => Math.asin(x) - Math.acos(x), r = d.r * Math.PI / 180;
    let best = null; for (let i = 0; i <= 200000; i++) { const x = -1 + i / 100000, e = Math.abs(L(x) - r); if (best === null || e < best[1]) best = [x, e]; }
    const nombre = v => [[0.5, '1/2'], [Math.sqrt(3) / 2, '√3/2'], [Math.SQRT2 / 2, '√2/2']].map(([n, t]) => (Math.abs(Math.abs(v) - n) < 1e-4 ? (v < 0 ? '−' : '') + t : null)).find(Boolean);
    const x = best[0], ang = d.forma === 'E' ? Math.acos(x) : Math.asin(x), otra = d.forma === 'E' ? Math.sin(ang) : Math.cos(ang);
    return { correcta: nombre(x), errores: { 'INV-ANGULO-POR-X-da-el-angulo': Math.abs(ang - Math.PI / 3) < 1e-4 ? 'π/3' : Math.abs(ang - Math.PI / 6) < 1e-4 ? 'π/6' : '?', 'IN7-seno-por-coseno': nombre(otra), 'IN29-signo': nombre(-x) } }; },
  // tri-26 y tri-27 (reserva, 3 dic, etapa 13: «Ecuaciones trigonométricas»). Cuentas aparte, con Math: tri-26, los x de
  // [0; 2π⟩ donde cada factor de f1(x) · (f2(x) − w) = 0 se anula, buscados con un barrido de 0,25°; tri-27, los x de [0; 2π⟩ con tan x = u
  // por el mismo barrido, sumados y escritos en π (los errores: el primero solo, y el primero con su espejo de seno o coseno).
  'tri-26': d => { const F = { sen: g => Math.sin(g * Math.PI / 180), cos: g => Math.cos(g * Math.PI / 180) }, x1 = [], x2 = [];
    for (let i = 0; i < 1440; i++) { const g = i / 4; if (Math.abs(F[d.f1](g)) < 1e-9) x1.push(g); if (Math.abs(F[d.f2](g) - d.w) < 1e-9) x2.push(g); }
    const todas = new Set([...x1, ...x2]);
    return { correcta: todas.size, errores: { 'TR21-divide-entre-el-factor': x2.length, 'ECU-CERO-UNA-un-giro-por-cero': new Set([x1[0], ...x2]).size,
      'PROD-los-dos-a-la-vez': x1.filter(g => x2.includes(g)).length } }; },
  'tri-27': d => { const xs = [];
    for (let i = 0; i < 1440; i++) { const g = i / 4, c = Math.cos(g * Math.PI / 180); if (Math.abs(c) > 1e-9 && Math.abs(Math.tan(g * Math.PI / 180) - d.u) < 1e-9) xs.push(g); }
    const pi = g => { const m = (a, b) => (b ? m(b, a % b) : a), k = Math.round(g * 2), h = m(k, 360), n = k / h, q = 360 / h; return `${n === 1 ? '' : n}π${q === 1 ? '' : '/' + q}`; };
    const a = xs[0];
    return { correcta: pi(xs[0] + xs[1]), errores: { 'TR22-solo-la-primera': pi(a), 'ECU-PATRON-espejo-del-seno': pi(a + (180 - a)), 'ECU-PATRON-espejo-del-coseno': pi(a + (360 - a)) } }; },
  // tri-28 y tri-29 (reserva, 3 dic, etapa 14: «Identidades fundamentales»). Cuentas aparte, con Math: tri-28 busca con un barrido
  // de 0,001° el giro del cuadrante q donde la razón f se acerca más a v y divide seno entre coseno; tri-29 busca los x con sen x ± cos x = s
  // y multiplica sen x · cos x en ellos (deben dar lo mismo). Los errores rehacen la cuenta con el paso que se salta.
  'tri-28': d => { const R = g => g * Math.PI / 180;
    let x = null, e = Infinity; for (let i = 1; i < 90000; i++) { const g = (d.q - 1) * 90 + i / 1000, y = d.f === 'sen' ? Math.sin(R(g)) : Math.cos(R(g)); if (Math.abs(y - d.v) < e) { e = Math.abs(y - d.v); x = g; } }
    if (e > 1e-4) throw new Error('la razón no cabe en ese cuadrante');
    const s = Math.sin(R(x)), c = Math.cos(R(x)), otra = d.f === 'sen' ? c : s;
    return { correcta: s / c, errores: { 'TRID-OTRA-da-la-otra-razon': otra, 'TRID-INVIERTE-da-la-cotangente': c / s,
      'TRID-SIGNO-otra-razon-con-el-signo-al-reves': d.f === 'sen' ? s / -c : -s / c } }; },
  'tri-29': d => { const R = g => g * Math.PI / 180, signo = d.op === '+' ? 1 : -1, ps = [];
    for (let i = 0; i < 36000; i++) { const g = i / 100, a = Math.sin(R(g)) + signo * Math.cos(R(g)) - d.s, b = Math.sin(R(g + 0.01)) + signo * Math.cos(R(g + 0.01)) - d.s;
      if (a === 0 || a * b < 0) { const t = g + 0.01 * a / (a - b); ps.push(Math.sin(R(t)) * Math.cos(R(t))); } }
    if (!ps.length || ps.some(p => Math.abs(p - ps[0]) > 1e-6)) throw new Error('la condición no deja un solo producto');
    const p = ps[0];
    return { correcta: p, errores: { 'TRID-SIGNO-DOBLE-signo-del-termino-doble': -p, 'TRID-MITAD-no-divide-entre-2': 2 * p,
      'TRID-SIN-UNO-olvida-el-uno': signo * d.s * d.s / 2 } }; },
  // am-01 y am-02 (reserva, 10 dic, etapa 16: «Ángulo doble, mitad y triple»). Cuentas aparte, con Math: am-01 halla el ángulo agudo
  // de tangente t con Math.atan y calcula la tangente y el seno de su doble; am-02 busca con un barrido de 0,001° el giro del cuadrante q
  // con coseno c y calcula el seno de su mitad. Los errores rehacen la cuenta con el paso que se salta.
  'am-01': d => { const x = Math.atan(d.t), ok = Math.tan(2 * x);
    return { correcta: ok, errores: { 'TRAM-LINEAL-duplica-la-tangente': 2 * Math.tan(x), 'TRAM-DENOMINADOR-uno-mas-el-cuadrado': Math.sin(2 * x), 'TRAM-SIN-DOS-olvida-el-dos': ok / 2 } }; },
  'am-02': d => { const R = g => g * Math.PI / 180;
    let x = null, e = Infinity; for (let i = 1; i < 90000; i++) { const g = (d.q - 1) * 90 + i / 1000, y = Math.cos(R(g)); if (Math.abs(y - d.c) < e) { e = Math.abs(y - d.c); x = g; } }
    if (e > 1e-4) throw new Error('el coseno no cabe en ese cuadrante');
    const ok = Math.sin(R(x / 2));
    return { correcta: ok, errores: { 'TRAM-CUADRANTE-ENTERO-signo-del-cuadrante-de-x': -ok, 'TRAM-SIN-RAIZ-da-el-cuadrado': ok * ok, 'TRAM-LINEAL-mitad-del-coseno': d.c / 2 } }; },
  // aco-01 y aco-02 (reserva, 10 dic, etapa 15: «Suma y diferencia de ángulos»). Cuentas aparte, con Math: aco-01 toma los dos ángulos
  // agudos con Math.asin y halla el seno de su suma; aco-02 resta los arcos tangentes de las dos visuales. Los errores rehacen la cuenta
  // con el paso que se salta.
  'aco-01': d => { const a = Math.asin(d.sa), b = Math.asin(d.sb);
    return { correcta: Math.sin(a + b), errores: { 'TR16-suma-de-senos-lineal': d.sa + d.sb, 'COMP-SIGNO-resta-los-productos': Math.sin(a - b),
      'COMP-CRUCE-junta-seno-con-seno': Math.cos(a - b) } }; },
  'aco-02': d => { const arriba = Math.atan((d.h + d.e) / d.d), abajo = Math.atan(d.h / d.d), t = Math.tan(arriba - abajo);
    return { correcta: t, errores: { 'TR16-resta-las-tangentes': Math.tan(arriba) - Math.tan(abajo), 'COMP-RAZON-objeto-entre-altura-total': d.e / (d.h + d.e),
      'COMP-INVIERTE-divide-al-reves': 1 / t } }; },
  'tt-01': d => { const r = motor('transformaciones-trig').sumaAProducto({ fn: 'sen', op: '+', A: d.A, B: d.B }), e = r.errores;
    if (!r.exacto) throw new Error('la suma debe salir exacta');
    return { correcta: r.valor, errores: { 'TR16-suma-de-senos-lineal': e.lineal.valor, 'TT2-semidiferencia-por-semisuma': e.intercambia.valor, 'TT1-olvida-el-2': e.sinDos.valor } }; },
  'tt-02': d => { const r = motor('transformaciones-trig').cociente({ p: d.p, q: d.q, num: '+', den: '+' }), e = r.errores;
    return { correcta: r.texto, errores: { 'TT4-no-divide-entre-2': e.sinDividir.texto, 'TT2-semidiferencia-por-semisuma': e.intercambia.texto, 'TT3-cot-por-tan': e.funcion.texto } }; },
  // trf-01 y trf-02 (reserva, 10 dic, Etapa 17: «Transformaciones y series»; las formas ya tienen 10 pares). Cuentas aparte,
  // sin el generador: la resta de cosenos con Math.cos de los dos ángulos, y el cociente comprobado con Math en toda una
  // vuelta antes de escribir su tangente.
  'trf-01': d => { const R = g => Math.cos(g * PI / 180), v = R(d.a) - R(d.b);
    return { correcta: v, errores: { 'TRF-SIGNO-resta-de-cosenos-sin-el-menos': -v, 'TRF-CRUCE-resta-de-cosenos-con-cosenos': 2 * R((d.a + d.b) / 2) * R((d.a - d.b) / 2),
      'TR16-resta-de-cosenos-lineal': R(d.a - d.b) } }; },
  'trf-02': d => { const R = g => g * PI / 180, h = (d.p - d.q) / 2;
    const E = (Math.sin(R(d.p)) - Math.sin(R(d.q))) / (Math.cos(R(d.p)) + Math.cos(R(d.q)));
    if (Math.abs(E - Math.tan(R(h))) > 1e-9) throw new Error('el cociente no es la tangente de la semidiferencia');
    return { correcta: `tan ${h}°`, errores: { 'TT2-semidiferencia-por-semisuma': `tan ${(d.p + d.q) / 2}°`, 'TT4-no-divide-entre-2': `tan ${d.p - d.q}°`, 'TT3-cot-por-tan': `cot ${h}°` } }; },
  // tob-01 y tob-02 (reserva, 23 dic, Etapa 18: «Triángulos oblicuángulos»). Cuentas aparte, sin el generador: tob-01 con
  // Math.cos de 120°; tob-02 pone el triángulo en coordenadas (B en el origen, C en (a, 0)), corta las dos rectas que salen
  // de B y de C con sus tangentes (convención del examen: tan 37° = 3/4, tan 53° = 4/3) y lee la altura como la ordenada de A.
  'tob-01': d => { const lado = s => Math.sqrt(d.b ** 2 + d.c ** 2 - 2 * s * d.b * d.c * Math.cos(d.A * PI / 180));
    return { correcta: lado(1), errores: { 'TR24-signo': lado(-1), 'TR24-sin-termino': lado(0), 'suma-de-lados': d.b + d.c } }; },
  'tob-02': d => { const tan = g => ({ 37: 3 / 4, 53: 4 / 3, 45: 1 })[g], sen = g => ({ 37: 3 / 5, 53: 4 / 5 })[g];
    // A está en y = x · tan B y en y = (a − x) · tan C: x = a · tan C / (tan B + tan C).
    const x = d.a * tan(d.C) / (tan(d.B) + tan(d.C)), h = x * tan(d.B);
    return { correcta: h, errores: { 'ALT-MITAD': d.a / 2, 'ALT-MEDIO': d.a / 2 * tan(d.B), 'ALT-HIPOTENUSA': d.a * sen(d.B) } }; },

  // lp-01 y lp-02 (reserva, 10 dic, Etapa 17: «Lógica proposicional»; las formas ya tienen 10 pares). Ítems de la práctica
  // logica-practica, verificados aquí sin su motor: lp-01 lee la fórmula con un analizador propio y recorre las 8 filas;
  // lp-02 prueba el condicional en cada número del tramo.
  'lp-01': d => {
    const OP = { '∧': (a, b) => a && b, '∨': (a, b) => a || b, '→': (a, b) => !a || b, '↔': (a, b) => a === b };
    const leer = t => { const tk = t.match(/[pqrs]|~|[∧∨→↔]|[()]/g); let i = 0;
      const atomo = () => { const x = tk[i++]; if (x === '~') { const a = atomo(); return v => !a(v); } if (x === '(') { const e = expr(); i++; return e; } return v => v[x]; };
      const expr = () => { const a = atomo(); if (OP[tk[i]]) { const op = OP[tk[i++]], b = atomo(); return v => op(a(v), b(v)); } return a; };
      const e = expr(); if (i !== tk.length) throw new Error(`no leo ${t}`); return e; };
    const falsas = t => { const f = leer(t); let n = 0; for (let k = 0; k < 8; k++) if (!f({ p: !(k & 4), q: !(k & 2), r: !(k & 1) })) n++; return n; };
    const c = falsas(d.formula);
    return { correcta: c, errores: { 'LP-cuenta-las-verdaderas': 8 - c, 'LP-o-como-y': falsas(d.formula.replace('∨', '∧')), 'condicional-como-bicondicional': falsas(d.formula.replace('→', '↔')) } };
  },
  'lp-02': d => {
    const primo = n => n > 1 && [...Array(n).keys()].slice(2).every(k => n % k);
    let contra = 0, uno = 0, pares = 0, cumplen = 0;
    for (let x = d.desde; x <= d.hasta; x++) {
      const impar = x % 2 === 1;
      if (impar && !primo(x)) { contra++; if (x !== 1) uno++; } else cumplen++;
      if (!impar) pares++;
    }
    return { correcta: contra, errores: { 'LP-olvida-que-1-no-es-primo': uno, 'LP-antecedente-falso-tambien-falla': contra + pares, 'LP-cuenta-los-que-cumplen': cumplen } };
  },

  // cj-01 y cj-02 (reserva, 22 dic, Etapa 18: «Conjuntos»). Ítems de la práctica conjuntos-practica, verificados aquí sin
  // su motor: cj-01 arma las ocho regiones desde el centro y cuenta a cada persona según en cuántos grupos está; cj-02 llena
  // las cuatro casillas de la tabla de Carroll y comprueba que filas y columnas sumen sus totales.
  'cj-01': d => {
    const ab = d.pab - d.x, ac = d.pac - d.x, bc = d.pbc - d.x;
    if (Math.min(ab, ac, bc) < 0) throw new Error('una pareja tiene menos que el centro');
    const enDos = [ab, ac, bc].reduce((a, b) => a + b, 0), enTres = d.x;
    return { correcta: enDos, errores: { 'CJ-parejas-con-el-centro': d.pab + d.pac + d.pbc, 'CJ-exactamente-como-al-menos': enDos + enTres, 'CJ-una-sola-pareja': ab } };
  },
  'cj-02': d => {
    // Filas: con la característica 1 (H) o sin ella; columnas: con la característica 2 (S) o sin ella.
    const t = [[d.hs, d.H - d.hs], [d.S - d.hs, 0]];
    t[1][1] = d.T - t[0][0] - t[0][1] - t[1][0];
    if (t.flat().some(x => x < 0) || t[0][0] + t[1][0] !== d.S || t[1][0] + t[1][1] !== d.T - d.H) throw new Error('la tabla no cierra');
    return { correcta: t[1][1], errores: { 'CJ-carroll-casilla-vecina': t[1][0], 'CJ-carroll-otra-fila': t[0][1], 'CJ-carroll-olvida-una-condicion': d.T - d.S } };
  },
  // prb-01 y prb-02 (reserva, 23 dic, Etapa 20: «Probabilidades»). Ítems de la práctica probabilidades, verificados aquí
  // sin su generador: prb-01 recorre los 36 pares de dos dados uno por uno; prb-02 cuenta 10 000 muestras de dos orígenes.
  'prb-01': d => {
    const sirve = c => (d.modo === 'igual' ? c === d.k : c > d.k);
    let al = 0, dos = 0, nin = 0, m = 0;
    for (let c = 1; c <= 6; c++) if (sirve(c)) m++;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { if (sirve(i) || sirve(j)) al++; if (sirve(i) && sirve(j)) dos++; if (!sirve(i) && !sirve(j)) nin++; }
    return { correcta: al / 36, errores: { 'PRB-suma-al-menos': 2 * m / 6, 'PRB-los-dos': dos / 36, 'PRB-ninguno': nin / 36 } };
  },
  'prb-02': d => {
    let fa = 0, fb = 0;
    for (let k = 0; k < 100 * d.pa; k++) if (k % 100 < d.da) fa++;
    for (let k = 0; k < 100 * (100 - d.pa); k++) if (k % 100 < d.db) fb++;
    return { correcta: fa / (fa + fb), errores: { 'PRB-base': d.pa / 100, 'PRB-inversa': d.da / 100, 'PRB-otro-origen': fb / (fa + fb) } };
  },

  // cp-01 y cp-02: coordenadas-polares (reserva).
  'cp-01': d => { const r = motor('coordenadas-polares').aPolares({ x: d.x, y: d.y }), e = r.errores;
    return { correcta: r.texto, errores: { 'CP10-arctan-de-la-calculadora': e.arctanDirecto.texto, 'CP13-r-sin-raiz': e.sinRaiz.texto, 'CP12-angulo-de-referencia': e.referencia.texto } }; },
  'cp-02': d => { const r = motor('coordenadas-polares').circuloEje({ a: d.a, f: d.f }), e = r.errores;
    return { correcta: r.texto, errores: { 'CP15-centro-en-el-polo': e.centroPolo.texto, 'CP16-centro-en-a': e.centroEnA.texto, 'CP17-eje-cruzado': e.ejeCruzado.texto } }; },

  // qui-18 y qui-19 (reserva, 19 nov, etapa 5 de química): tabla-ubicacion y propiedades-tabla no tienen motor.js; se
  // recalculan aquí por otro camino: el lugar por la forma de la tabla (gases nobles y largo de los periodos) y la
  // configuración del último nivel, y ΔEN restando los dos valores del enunciado.
  'qui-18': d => {
    const NOB = [0, 2, 10, 18, 36, 54, 86], p = NOB.findIndex(g => d.z <= g), antes = NOB[p] - d.z, g = 18 - antes, val = g - 10;
    if (antes > 5) throw new Error('qui-18: solo grupos 13 a 18');
    const ub = (a, b) => `ub:${a}:${b}`;
    return { correcta: ub(p, g), errores: { 'QM-PERIODO-ANTERIOR': ub(p - 1, g), 'QM-SOLO-P': ub(p, 10 + val - 2), 'QM-PERIODO-GRUPO': ub(val, 10 + p) } };
  },
  'qui-19': d => { const dif = Math.abs(d.a - d.b);
    return { correcta: dif, errores: { 'QM-EN-SUMA': d.a + d.b, 'QM-EN-SOLO': Math.max(d.a, d.b), 'QM-EN-MITAD': dif / 2 } }; },
  // qui-20 y qui-21 (reserva, 19 nov, etapa 6 de química: «Enlace químico» y «Geometría molecular»): enlace-lewis y
  // geometria-fuerzas no tienen motor.js; se recalculan aquí por otro camino: los subíndices con carga total cero (mcm de
  // las dos cargas) y las regiones como enlaces más pares libres.
  'qui-20': d => { const mcm = (a, b) => { let m = Math.max(a, b); while (m % a || m % b) m++; return m; }, T = mcm(d.qm, d.qx), at = T / d.qm + T / d.qx;
    return { correcta: T, errores: { 'QM-TRANSF-UNO': d.qm, 'QM-TRANSF-ATOMOS': at, 'QM-TRANSF-DOBLE': 2 * T } }; },
  'qui-21': d => ({ correcta: d.n + d.m, errores: { 'QM-FORMA-LIGANDOS': d.n, 'QM-REGION-PARES': d.n + 2 * d.m, 'QM-REGION-ELECTRONES': 2 * (d.n + d.m) } }),
  // qui-22 (reserva, 19 nov, etapa 7: «Nomenclatura inorgánica»): nomenclatura-practica no tiene motor.js; se recalcula aquí
  // con la suma de los EO: los n átomos del elemento compensan a los demás (la especie es neutra), y cada uno, su parte.
  'qui-22': d => { const eo = -(d.na * d.ea + d.no * d.eo) / d.n; return { correcta: eo, errores: { 'QM-OX-TOTAL': d.n * eo, 'QM-OX-SUBINDICE': d.n, 'QM-OX-SIGNO': -eo } }; },
  // qui-23 (reserva, 20 nov, etapa 8: «Mol, masa molar y composición»): el motor de mol-composicion da la masa molar y los
  // átomos de la fórmula; los milimoles salen de mg / M (mg entre g/mol da mmol) por los átomos del elemento pedido.
  'qui-23': d => { const MM = motor('mol-composicion'), M = MM.masaMolar(d.formula).valor, at = MM.atomos(d.formula), n = d.mg / M;
    return { correcta: n * at[d.el], errores: { 'ES14-moles-de-moleculas': n, 'ES6-todos-los-atomos': n * MM.totalAtomos(d.formula), 'ES7-invertida': M / d.mg * at[d.el] } }; },
  // qui-24 (reserva, 26 nov, etapa 9: «Reacciones químicas y balance»): el motor de balance-reacciones balancea por
  // ion-electrón en medio ácido; los errores salen de sus otros caminos (sumar sin igualar electrones, contar los electrones
  // por átomo de cromo) y del coeficiente del H⁺. Se lee el coeficiente del reductor en cada texto del motor.
  'qui-24': d => { const x = motor('balance-reacciones').ionElectron(d.ox, d.red, 'acido');
    const coef = (t, f) => { for (const l of t.split(' -> ')) for (const y of l.split(' + ')) { const m = y.match(/^([\d.]*)(.*)$/); if (m[2] === f) return m[1] ? +m[1] : 1; } return 0; };
    return { correcta: x.coef(d.ox[0]), errores: { 'IE-POR-ATOMO': coef(x.errores.porAtomo.texto, d.ox[0]), 'IE-SIN-IGUALAR': coef(x.errores.sinIgualar.texto, d.ox[0]), 'IE-COEF-H': x.coef('H^+') } }; },

  // qui-25 (reserva, 1 dic, etapa 10: «Estequiometría»): las masas molares salen del motor de mol-composicion; el limitante
  // es el de menor n/ν; sobra lo que había del otro menos lo que reacciona. Los errores: dar lo que reacciona, restar las
  // masas de los reactivos y dar todo el reactivo en exceso.
  'qui-25': d => { const MM = motor('mol-composicion'), [[ca, A], [cb, B]] = d.r, [mA, mB] = d.m, va = mA / MM.masaMolar(A).valor / ca, vb = mB / MM.masaMolar(B).valor / cb;
    const v = Math.min(va, vb), [cE, E, mE] = va < vb ? [cb, B, mB] : [ca, A, mA], reac = cE * v * MM.masaMolar(E).valor;
    return { correcta: mE - reac, errores: { 'QM-SOBRA-REACCIONA': reac, 'ES19-resta-masas': Math.abs(mA - mB), 'ES22-todo-el-exceso': mE } }; },
  // qui-26 (reserva, 1 dic, etapa 11: «Estado gaseoso»): el motor de gases reparte la presión total por moles (dalton);
  // los errores: la fracción con gramos, la parcial del otro gas y la mitad de la total.
  // qui-27 (reserva, 3 dic, etapa 12: «Líquidos, sólidos y cambios de estado»): el motor de la escena da la temperatura a
  // la que la presión de vapor del agua iguala la de afuera (Antoine); los errores, con la misma presión del enunciado.
  'qui-27': d => { const T = motor('liquidos-y-solidos').ebullicion('agua', d.P).T;
    return { correcta: T, errores: { 'GQ19-siempre-100': 100, 'QM-EBULLICION-PROPORCIONAL': 100 * d.P / 760, 'QM-EBULLICION-INVERSA': 200 - T } }; },
  // qui-28 y qui-29 (reserva, 3 dic, etapa 13: «Soluciones y coloides»). El motor de la escena de soluciones da cuántos
  // iones trae cada unidad de la sal (atomos) y el volumen final de una dilución (volumenPara); los errores, aparte: sin
  // el factor del ion (carga o subíndice), Eq por mEq y el factor dos veces; el volumen final como agua, la dilución al
  // revés y el volumen final más el inicial.
  'qui-28': d => { const carga = { Ca: 2, K: 1, Na: 1, Mg: 2 }[d.ion], ion = motor('soluciones').atomos(d.sal)[d.ion], mmol = d.M * d.V, c = mmol * ion * carga;
    return { correcta: c, errores: { 'QM-MEQ-SIN-FACTOR': mmol, 'QU1-EQ-POR-MEQ': c / 1000, 'QM-MEQ-DOBLE': 2 * c } }; },
  'qui-29': d => { const V2 = motor('soluciones').volumenPara(d.M1 * d.V1 / 1000, d.M2);
    return { correcta: V2 - d.V1, errores: { 'QM-AGUA': V2, 'QM-INV': d.V1 * d.M2 / d.M1, 'QM-SUMA-V': V2 + d.V1 } }; },
  // qui-30 y qui-31 (reserva, 3 dic, etapa 14: «Cinética química»). El motor de la escena de cinética da la barrera
  // inversa de un perfil (perfil: Eₐ − ΔH); los errores, aparte: la de ida, la cima desde cero y |ΔH|. La velocidad de
  // otra especie va como los coeficientes; los errores: el mismo ritmo, la razón al revés y la velocidad de la reacción.
  'qui-30': d => { const r = motor('cinetica').perfil({ Ea: d.C - d.R, dH: d.P - d.R });
    return { correcta: r.EaVuelta, errores: { CI5: d.C - d.R, CI12: d.C, 'QM-DH': Math.abs(d.P - d.R) } }; },
  'qui-31': d => ({ correcta: d.v * d.b / d.a, errores: { 'C-E03': d.v, 'QM-COEF-INV': d.v * d.a / d.b, 'QM-VREAC': d.v / d.a } }),
  // eqm-01 y eqm-02 (reserva, 10 dic, etapa 17: «Electroquímica»; las formas ya tienen 10 pares). eqm-01 la resuelve el
  // motor de la escena (celda: cátodo menos ánodo, con sus errores); eqm-02, faraday y serie del mismo motor: la carga de
  // la primera celda pasa entera por la segunda.
  'eqm-01': d => {
    const c = motor('celda-galvanica').celda({ anodo: d.anodo, catodo: d.catodo });
    if (Math.abs(c.Eanodo - d.Eanodo) > 1e-9 || Math.abs(c.Ecatodo - d.Ecatodo) > 1e-9) throw new Error('los potenciales del enunciado no son los del motor');
    return { correcta: c.E, errores: { 'fem-multiplica-coeficientes': c.errores.multiplicaCoeficientes, 'fem-suma-sin-cambiar-signo': c.errores.sumaSinCambiarSigno, 'fem-resta-al-reves': c.errores.restaAlReves } };
  },
  'eqm-02': d => {
    const C = motor('celda-galvanica'), p1 = C.par(d.primero), p2 = C.par(d.segundo);
    const Q = C.tiempoFaraday({ especie: d.primero, g: d.m, I: 1 }).Q, [, b] = C.serie(Q, [d.primero, d.segundo]);
    return { correcta: b.g, errores: { 'EQ-12': d.m, 'QM-Z-IGUAL': d.m / p1.M * p2.M, 'QM-SIN-MOLES': d.m * p1.n / p2.n } };
  },
  // ab-01 y ab-02 (reserva, 10 dic, etapa 16: «Ácidos y bases»; las formas ya tienen 10 pares). El pH de la mezcla y el
  // volumen de la equivalencia los da el motor de la escena (acidos-bases: mezclar, volumenEquivalencia).
  'ab-01': d => { const m = motor('acidos-bases').mezclar({ acido: { C: d.Ca, mL: d.Va }, base: { C: d.Cb, mL: d.Vb } });
    return { correcta: m.pH, errores: { AB9: 7, E16: Math.round(m.errores.sinSumarVolumenes * 100) / 100, AB7: m.pOH } }; },
  'ab-02': d => { const r = motor('acidos-bases').volumenEquivalencia({ C: d.Ca, mL: d.Va, theta: d.ta }, { C: d.Cb, theta: d.tb });
    return { correcta: r.mL, errores: { 'QM-SIN-THETA': r.errores.sinTheta, 'QM-THETA-REVES': d.Ca * d.Va * d.tb / (d.Cb * d.ta), E11: d.Va } }; },
  // eqq-01 y eqq-02 (reserva, 10 dic, etapa 15: «Equilibrio químico»). El motor de la escena de equilibrio da el cociente
  // (cociente y constante); aquí se despeja la concentración pedida y se arman los errores: sin la raíz, la mitad en vez
  // de la raíz y la constante al revés; con moles en vez de concentraciones, sin exponentes y al revés.
  'eqq-01': d => { const M = motor('equilibrio-quimico'), resto = M.cociente(d.ec, Object.assign({}, d.val, { [d.sp]: 1 })), x2 = d.K / resto;
    return { correcta: Math.sqrt(x2), errores: { 'QM-SIN-RAIZ': x2, 'QM-MITAD': x2 / 2, 'QM-K-INV': Math.sqrt(1 / (d.K * resto)) } }; },
  'eqq-02': d => { const M = motor('equilibrio-quimico'), r = M.constante(d.ec, { moles: d.mol, V: d.V }), e = M.leer(d.ec);
    return { correcta: r.valor, errores: { CON: r.conMoles, 'QM-EXP': r.conc[e.productos[0].sp] / r.conc[e.reactivos[0].sp], 'QM-K-INV': 1 / r.valor } }; },
  'qui-26': d => { const r = motor('gases').dalton(d.mezcla.map(([gas, masa]) => ({ gas, masa })), d.Pt), [a, b] = d.mezcla.map(x => x[0]), mt = d.mezcla[0][1] + d.mezcla[1][1];
    return { correcta: r.gases[a].P, errores: { 'GQ10-fraccion-en-masa': d.mezcla[0][1] / mt * d.Pt, 'QM-DALTON-OTRO': r.gases[b].P, 'QM-DALTON-MITAD': d.Pt / 2 } }; },

  // fis-23 y fis-24 (reserva, 19 nov, etapa 5 de física: «Movimiento parabólico»). El tiempo de caída lo da el motor de
  // tiro-parabolico (proyectil); la distancia al origen con x = x₀ + a·t e y = t² se recalcula aquí, con Pitágoras.
  'fis-23': d => { const g = 10, t = motor('tiro-parabolico').proyectil({ vx: d.v0, vy: 0, y0: d.h }).tVuelo;
    return { correcta: t, errores: { 'P2-rapidez-de-lado-cambia-la-caida': d.h / d.v0, 'TP-sin-medio': Math.sqrt(d.h / g), 'TP-t-cuadrado': 2 * d.h / g } }; },
  'fis-24': d => { const X = d.x0 + d.a * d.t, Y = d.t * d.t;
    return { correcta: Math.hypot(X, Y), errores: { '2D-suma-coordenadas': X + Y, '2D-solo-la-mayor': Math.max(X, Y), '2D-t-sin-cuadrado': Math.hypot(X, d.t),
      '2D-sin-posicion-inicial': Math.hypot(d.a * d.t, Y) } }; },

  // fis-25 y fis-26 (reserva, 19 nov, etapa 5 de física: «Movimiento circular»; las formas ya tienen 10 pares). El motor
  // de movimiento-circular resuelve el frenado (mcuvDatos: ω₀ en rpm, ω = 0 y las vueltas) y la aceleración centrípeta
  // (mcu: el radio sale de la primera vuelta, r = v₁²/a₁, y con él la de la segunda rapidez). Los errores, aparte.
  'fis-25': d => { const r = motor('movimiento-circular').mcuvDatos({ rpm0: d.rpm, omega: 0, vueltas: d.N }), w0 = 2 * PI * d.rpm / 60;
    return { correcta: r.t, errores: { 'AN-vueltas-como-radianes': 2 * d.N / w0, 'MC-sin-omega-media': 2 * PI * d.N / w0, 'U-rpm-como-rad-s': 2 * 2 * PI * d.N / d.rpm,
      'AN-grados-en-vez-de-radianes': 2 * 360 * d.N / w0 } }; },
  'fis-26': d => { const M = motor('movimiento-circular'), r = d.v1 * d.v1 / d.a1, k = d.v2 / d.v1;
    if (Math.abs(M.mcu({ r, v: d.v1 }).ac - d.a1) > 1e-9) throw new Error('fis-26: el radio no da la primera aceleración');
    return { correcta: M.mcu({ r, v: d.v2 }).ac, errores: { 'PR1-proporcion-directa': d.a1 * k, 'MC-no-cambia-con-la-rapidez': d.a1, 'MC-A0-rapidez-constante': 0, 'PR-cubo': d.a1 * k ** 3 } }; },

  // fis-27 y fis-28 (reserva, 19 nov, etapa 6 de física: «Estática»; las formas ya tienen 10 pares). El motor de la escena
  // estatica da la reacción del apoyo (barra con peso propio) y el rozamiento de la caja quieta en la rampa (planoRoce).
  'fis-27': d => { const M = motor('estatica'), r = M.barra({ L: d.L, m: d.m, apoyos: [{ x: 0 }, { x: d.L }], cargas: [{ x: d.x, m: d.mp }] });
    const sin = M.barra({ L: d.L, m: 0, apoyos: [{ x: 0 }, { x: d.L }], cargas: [{ x: d.x, m: d.mp }] });
    return { correcta: r.R, errores: { 'RG-sin-peso-propio': sin.R, 'RG-mitad-de-todo': (d.m + d.mp) * 10 / 2, 'RG-un-apoyo-carga-todo': (d.m + d.mp) * 10 } }; },
  'fis-28': d => { const r = motor('estatica').planoRoce({ m: d.m, angulo: d.angulo, mus: d.mus, F: 0 });
    if (!r.quieto) throw new Error('fis-28: la caja debe estar quieta');
    return { correcta: Math.abs(r.roce), errores: { 'E10-estatico-siempre-mu-N': r.fsMax, 'ST-seno-por-coseno': r.N, 'N-MG-el-peso': d.m * 10 } }; },

  // fis-29 y fis-30 (reserva, 19 nov, etapa 7 de física: «Dinámica»; las formas ya tienen 10 pares). El motor de la escena
  // dinamica da la tensión de la mesa con polea (mesaPolea) y lo que marca la balanza del ascensor (ascensor, a con signo).
  'fis-29': d => { const r = motor('dinamica').mesaPolea({ m1: d.m1, m2: d.m2 });
    return { correcta: r.T, errores: { 'PL-tension-igual-peso': r.errores.tensionIgualPeso2, 'PL-tension-peso-mesa': r.errores.tensionIgualPeso1, 'PL-tension-neta-colgante': d.m2 * r.a } }; },
  'fis-30': d => { const r = motor('dinamica').ascensor({ m: d.m, a: d.a });
    return { correcta: r.N, errores: { 'AS-signo-por-el-viaje': r.errores.signoCambiado, 'N-igual-mg-ascensor': r.errores.normalIgualPeso, 'AS-solo-m-por-a': d.m * Math.abs(d.a) } }; },

  // fis-31 y fis-32 (reserva, 19 nov, etapa 8 de física: «Trabajo, energía y potencia»; las formas ya tienen 10 pares). El
  // motor de la escena dinamica da el rozamiento con la cuerda inclinada (piso, con su normal y sus errores); el de energia,
  // la rapidez al pie de la rampa áspera (trabajos, con el trabajo del peso y el del rozamiento).
  'fis-31': d => { const r = motor('dinamica').piso({ m: d.m, F: d.F, angulo: 37, mus: d.mu, muk: d.mu, v0: 1 });
    if (!(r.Fx > r.fk)) throw new Error('fis-31: la cuerda no alcanza a arrastrarlo');
    return { correcta: r.fk * d.d, errores: { 'N-MG-normal-igual-peso': d.mu * r.errores.normalIgualPeso * d.d, 'N-SUMA-suma-lo-vertical': d.mu * r.errores.normalSumaFy * d.d,
      'TR-CUERDA-trabajo-de-la-soga': r.Fx * d.d } }; },
  'fis-32': d => { const E = motor('energia'), r = E.trabajos({ m: 1, d: d.h / 0.6, angulo: 37, mu: d.mu, sentido: 'abajo', v0: 0 });
    const sin = E.rapidez(d.h, 0, 0), nmg = Math.sqrt(2 * (E.G * d.h + r.WroceConNmg));
    return { correcta: r.v, errores: { 'CE-ROCE-sin-rozamiento': sin, 'RZ-NMG-normal-igual-peso': nmg, 'CE-SIN-RAIZ': r.v2 } }; },

  // Etapa 9 (22 nov): reserva de Impulso y choques. El motor calcula el cambio firmado de movimiento
  // y el centro a partir de las posiciones finales. Las cuatro formas tienen cuentas independientes en su prueba propia.
  'fis-33': d => {
    const m = d.masaG / 1000, dt = d.duracionMs / 1000, u = d.rapidezLlegada, w = d.rapidezSalida;
    const r = motor('choques').impulso({ m, v1: u, v2: -w, dt });
    return { correcta: r.Fmedia, errores: {
      'IC9-ignora-rebote': -m * u / dt,
      'IC9-omite-sentido-salida': m * (w - u) / dt,
      'IC9-resta-invertida': m * (u + w) / dt,
      'IC9-impulso-como-fuerza': -m * (u + w),
    } };
  },
  'fis-34': d => {
    const M = d.mA + d.mB, X = (d.mA * d.xA + d.mB * d.xB) / M;
    const V = (d.mA * d.rapidezA - d.mB * d.rapidezB) / M;
    const r = motor('choques').centroMasa([
      { m: d.mA, x: d.xA + d.rapidezA * d.t },
      { m: d.mB, x: d.xB - d.rapidezB * d.t },
    ]);
    return { correcta: r.x, errores: {
      'IC9-centro-sin-avance': X,
      'IC9-posicion-promedio-simple': (d.xA + d.xB) / 2 + V * d.t,
      'IC9-velocidad-promedio-simple': X + (d.rapidezA - d.rapidezB) * d.t / 2,
      'IC9-velocidades-sin-signo': X + (d.mA * d.rapidezA + d.mB * d.rapidezB) * d.t / M,
    } };
  },
  // grav-01 y grav-02 (reserva, 22 nov, etapa 10): períodos del mismo planeta y lanzamiento radial exterior.
  // Las escalas son las potencias de diez y la conversión de km/s a m/s que se leen en los datos de cada forma.
  'grav-01': d => {
    if (!(d.TA > 0 && d.aA > 0 && d.aB > 0)) throw new Error('grav-01: período y semiejes deben ser positivos');
    const k = d.aB / d.aA;
    return { correcta: Math.sqrt(d.TA ** 2 * d.aB ** 3 / d.aA ** 3), errores: {
      'GV-K-LINEAL': d.TA * k, 'GV-K-RAIZ': d.TA * Math.sqrt(k), 'GV-K-CUADRADO': d.TA * k ** 2 } };
  },
  'grav-02': d => {
    const GM = d.GM * d.escalaGM, r0 = d.r0 * d.escalaRadio, R = d.R * d.escalaRadio, v0 = d.v0 * d.escalaRapidez;
    if (!(GM > 0 && R > 0 && r0 >= R && v0 > 0)) throw new Error('grav-02: el lanzamiento debe ser exterior');
    const escape = Math.sqrt(2 * GM / r0), final2 = v0 ** 2 - escape ** 2;
    if (!(final2 > 0)) throw new Error('grav-02: la sonda debe llegar al infinito con rapidez positiva');
    return { correcta: Math.sqrt(final2) / d.escalaRapidez, errores: {
      'GV-E-RESTA': (v0 - escape) / d.escalaRapidez, 'GV-E-SIN-GRAVEDAD': d.v0, 'GV-E-UMBRAL': escape / d.escalaRapidez } };
  },

  // mas-01 y mas-02 (reserva, 1 dic, etapa 11: «Movimiento armónico simple»). Sin motor: el período se mide en una
  // simulación del oscilador (Verlet) y la rapidez máxima sale de sumar la energía del resorte por tramos.
  'mas-01': d => {
    const per = w2 => { let x = 1, v = 0, t = 0, c = []; const dt = 1e-4, T0 = 2 * PI / Math.sqrt(w2);
      while (t < 2.2 * T0) { const a0 = -w2 * x, xa = x; x += v * dt + a0 * dt * dt / 2; v += (a0 - w2 * x) * dt / 2; t += dt; if (xa > 0 && x <= 0) c.push(t); } return c[1] - c[0]; };
    const pk = 1 / d.divK, fac = per(pk / d.pm) / per(1);
    return { correcta: d.T0 * fac, errores: { 'OS-SIN-RAIZ': d.T0 * d.pm / pk, 'OS-COMPENSA': d.T0, 'OS-SOLO-MASA': d.T0 * Math.sqrt(d.pm), 'OS-INVIERTE': d.T0 / fac } };
  },
  'mas-02': d => {
    const A = d.Acm / 100, n = 20000; let E = 0;
    for (let i = 0; i < n; i++) E += d.k * (A * (i + 0.5) / n) * A / n;
    const v = Math.sqrt(2 * E / d.m);
    return { correcta: v, errores: { 'OS-SIN-RAIZ': d.k / d.m * A, 'OS-CM': v * 100, 'OS-UN-MEDIO': v / Math.SQRT2 } };
  },

  // flu-01 y flu-02 (reserva, 3 dic, etapa 12: «Fluidos»). Sin motor: el volumen sale del empuje buscado por bisección
  // y la presión del tramo angosto, de las áreas con π y de la energía por volumen de cada tramo.
  'flu-01': d => {
    const E = d.Wa - d.Ww; let lo = 0, hi = 1; for (let i = 0; i < 80; i++) { const V = (lo + hi) / 2; if (1000 * 10 * V < E) lo = V; else hi = V; }
    const V = (lo + hi) / 2, m = d.Wa / 10;
    return { correcta: m / V, errores: { 'AR-RAZON-PESOS': 1000 * d.Wa / d.Ww, 'AR-PESO': d.Ww / 10 / V, 'FL-PESO-DENS': d.Wa / V } };
  },
  'flu-02': d => {
    const A = D => PI * (D / 200) ** 2, v2 = d.v1 * A(d.D1) / A(d.D2), e = v => 0.5 * 1000 * v * v, dp = (e(v2) - e(d.v1)) / 1000;
    const vd = d.v1 * d.D1 / d.D2, dpd = (e(vd) - e(d.v1)) / 1000;
    return { correcta: d.P1 - dp, errores: { 'BE-APRIETA': d.P1 + dp, 'BE-DIAMETRO': d.P1 - dpd, 'BE-SIN-MEDIO': d.P1 - 2 * dp } };
  },

  // tyc-01 y tyc-02 (reserva, 3 dic, etapa 13: «Temperatura y calor»). Sin motor: la junta se cierra contando grado a
  // grado lo que crece el riel; el cambio en Celsius sale de pasar las dos lecturas enteras y restarlas.
  'tyc-01': d => {
    let T = d.T0, crece = 0; const paso = 12e-6 * d.L * 1000 / 100;
    while (crece < d.j - 1e-9) { crece += paso; T += 0.01; }
    const dT = T - d.T0;
    return { correcta: T, errores: { 'DIL-FINAL': dT, 'DIL-TRIPLE': d.T0 + dT / 3, 'DIL-DOS': d.T0 + dT / 2 } };
  },
  'tyc-02': d => {
    const C = F => (F - 32) * 5 / 9, dF = d.F2 - d.F1;
    return { correcta: C(d.F2) - C(d.F1), errores: { 'ESC-32': (dF - 32) / 1.8, 'ESC-INV': 1.8 * dF, 'ESC-IGUAL': dF } };
  },
  // td-01 y td-02 (reserva, 3 dic, etapa 14: «Termodinámica»). Sin motor: el trabajo se suma franja por franja bajo el
  // camino (1000 franjas); la primera ley, con los signos de la unidad (Q < 0 si cede, W < 0 si lo comprimen).
  'td-01': d => {
    let w = 0; const n = 1000, h = (d.V2 - d.V1) / n;
    for (let k = 0; k < n; k++) w += d.P1 * h;   // la expansión va a la presión baja; la subida de presión no barre volumen
    const dV = d.V2 - d.V1;
    return { correcta: w, errores: { 'TD-ORDEN': d.P2 * dV, 'TD-TRIANGULO': (d.P1 + d.P2) / 2 * dV, 'TD-DIF': (d.P2 - d.P1) * dV } };
  },
  'td-02': d => {
    const Q = -d.cede, W = -d.comprime;
    return { correcta: Q - W, errores: { T9: Q + W, 'TD-SIGNO': W - Q, T8: Q } };
  },

  // mg-01 y mg-02 (reserva, 10 dic, etapa 17: «Campo y fuerza magnética»). El motor de la escena magnetismo da el campo
  // en el punto medio de dos cables del mismo sentido (puntoMedio, en T) y el período del giro (movimientoCircular).
  'mg-01': d => {
    const r = motor('magnetismo').puntoMedio(d.I1, d.I2, d.dcm / 100), uT = x => x * 1e6;
    if (r.seSuman) throw new Error('mg-01: las corrientes deben ir en el mismo sentido');
    return { correcta: uT(r.B), errores: { 'MG-mismo-sentido-se-suman': uT(r.errores.alReves),
      'MG-usa-la-distancia-entre-cables': uT(r.errores.distanciaEntreCables), 'MG-solo-el-cable-mayor': uT(Math.max(r.B1, r.B2)) } };
  },
  'mg-02': d => {
    const M = motor('magnetismo'), uno = M.movimientoCircular(M.E_CARGA, d.m * 1e-26, d.v * 1e5, d.B), otro = M.movimientoCircular(M.E_CARGA, d.m * 1e-26, d.k * d.v * 1e5, d.B);
    if (Math.abs(uno.T - otro.T) > 1e-15) throw new Error('mg-02: el período no debería cambiar con la rapidez');
    const T = otro.T * 1e6;
    return { correcta: T, errores: { 'MG-periodo-crece-con-v': T * d.k, 'MG-periodo-baja-con-v': T / d.k, 'MG-periodo-sin-2pi': T / (2 * Math.PI) } };
  },
  // cir-01 y cir-02 (reserva, 10 dic, etapa 16: «Corriente eléctrica y circuitos»). Sin motor: la resistencia interna se
  // busca por bisección hasta que la fem menos su caída dé el voltaje medido; en cir-02, el voltaje del nudo se busca por
  // bisección hasta que la corriente que entra por las dos baterías iguale la que sale por la resistencia de en medio.
  'cir-01': d => {
    let lo = 0, hi = 100;
    for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (d.abierto - d.I * m > d.cerrado) lo = m; else hi = m; }
    return { correcta: (lo + hi) / 2, errores: { 'CIR-R-FOCO': d.cerrado / d.I, 'CIR-FEM-ENTRE-I': d.abierto / d.I, 'CIR-SIN-DIVIDIR': d.abierto - d.cerrado } };
  },
  'cir-02': d => {
    let lo = 0, hi = Math.max(d.e1, d.e2);
    const sobra = V => (d.e1 - V) / d.R1 + (d.e2 - V) / d.R2 - V / d.R3;
    for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (sobra(m) > 0) lo = m; else hi = m; }
    const R = d.R1 + d.R2 + d.R3;
    return { correcta: (lo + hi) / 2 / d.R3, errores: { 'CIR-SUMA-FEM': (d.e1 + d.e2) / R, 'CIR-RESTA-FEM': (d.e1 - d.e2) / R,
      'CIR-SUMA-SOLAS': d.e1 / (d.R1 + d.R3) + d.e2 / (d.R2 + d.R3) } };
  },
  // est-01 y est-02 (reserva, 10 dic, etapa 15: «Electrostática»). Sin motor: el contacto reparte el total moviendo
  // carga de a poco hasta igualar; el voltaje en la serie sale de la carga común (Q = C_eq · ΔV; ΔV₁ = Q / C₁).
  'est-01': d => {
    let a = d.a, b = d.b;
    for (let k = 0; k < 200; k++) { const paso = (a - b) / 4; a -= paso; b += paso; }   // dos esferas iguales: se igualan
    return { correcta: a, errores: { 'EL-SUMA': d.a + d.b, 'EL-SIGNO': (Math.abs(d.a) + Math.abs(d.b)) / 2, 'EL-UNA': d.a / 2 } };
  },
  'est-02': d => {
    const Q = d.V / (1 / d.C1 + 1 / d.C2);
    return { correcta: Q / d.C1, errores: { 'EL-CV': Q / d.C2, 'EL-REPARTO': d.V / 2, 'EL-PARALELO': d.V } };
  },

  // ---------------- Frecuencia de sucesos (etapa 15, 10 dic 2026): se simulan los sucesos uno por uno ----------------
  'fs-01': d => {
    // El intervalo, buscado: el paso que hace que N toques tarden T.
    let paso = 0; for (let x = 0.25; x <= 60 && !paso; x += 0.25) if (Math.abs(x * (d.N - 1) - d.T) < 1e-9) paso = x;
    let t2 = 0; for (let k = 1; k < d.N2; k++) t2 += paso;
    return { correcta: t2, errores: { 'FS-E01-regla-de-tres': d.T * d.N2 / d.N, 'RMP1-por-toque': d.N2 * paso, 'RMP1-entre-toques': d.T / d.N * (d.N2 - 1) } };
  },
  'fs-02': d => {
    const veces = f => { let k = 0; for (let y = 0; y <= d.T; y++) if (f(y)) k++; return k; };
    const juntas = veces(y => y % d.a === 0 && y % d.b === 0);
    return { correcta: juntas, errores: { 'FS-E08-sin-primera': juntas - 1, 'FS-E10-producto': veces(y => y % (d.a * d.b) === 0), 'FS-E14-uno-solo': veces(y => y % d.a === 0) } };
  },

  // ---------------- Aritmética (cuentas exactas, ver arriba) ----------------
  'ari-01': d => { const f = (1 - d.a / 100) * (1 - d.b / 100);
    return { correcta: d.P * f, errores: { 'suma-descuentos': d.P * (1 - (d.a + d.b) / 100), 'monto-descuento': d.P * (1 - f), 'un-solo-descuento': d.P * (1 - Math.max(d.a, d.b) / 100) } }; },
  'ari-04': d => { const f = (1 + d.a / 100) * (1 - d.a / 100);
    return { correcta: d.P * f, errores: { 'se-compensan': d.P, 'solo-aumento': d.P * (1 + d.a / 100), 'monto-variacion': d.P - d.P * f } }; },

  // ids-01 e ids-02 (reserva, 10 dic, etapa 15: «Interés y descuento»; las formas ya tienen 10 pares). Sin motor: el
  // capital se busca sol por sol, haciendo crecer cada candidato año por año hasta el monto; el vencimiento común se
  // busca día por día (mes de 30 días) como la fecha en que lo que una letra adelanta y la otra atrasa se compensan.
  'ids-01': d => {
    let C = null;
    for (let c = 1; c <= d.M && C === null; c++) { let s = c * 100; for (let k = 0; k < d.n; k++) s += s * d.r / 100; if (Math.abs(s - d.M * 100) < 1e-6) C = c; }
    return { correcta: C, errores: { 'resta-el-porcentaje-al-monto': d.M - d.M * d.n * d.r / 100, 'baja-el-porcentaje-cada-anio': d.M * (1 - d.r / 100) ** d.n, 'divide-entre-el-factor-simple': d.M / (1 + d.n * d.r / 100) } };
  },
  'ids-02': d => {
    let x = null;
    for (let dia = 0; dia <= 30 * 24 && x === null; dia++) if (d.V1 * (d.t1 * 30 - dia) + d.V2 * (d.t2 * 30 - dia) === 0) x = dia / 30;
    return { correcta: x, errores: { 'promedia-los-plazos': (d.t1 + d.t2) / 2, 'suma-los-plazos': d.t1 + d.t2, 'plazo-de-la-letra-mayor': d.V1 > d.V2 ? d.t1 : d.t2 } };
  },
  // prp-01 y prp-02 (23 dic, etapa 19, Prisma y pirámide; reserva). geo-prisma-piramide es un generador sin motor: aquí se
  // calcula aparte. prp-01: la pirámide con coordenadas (punta en (0, 0, h), vértice de la base en (ℓ/2, ℓ/2, 0)); la
  // altura sale de la arista y la distancia del centro al vértice. prp-02: el tronco de prisma partido en tres pirámides
  // de base triangular (B · h ÷ 3 cada una, una por arista), que suman B · (a + b + c) ÷ 3.
  'prp-01': d => { const R = Math.hypot(d.l / 2, d.l / 2), h = Math.sqrt(d.e * d.e - R * R);
    return { correcta: Math.round(h * 1e9) / 1e9, errores: { 'GE-PP1-mitad': Math.sqrt(d.e * d.e - (d.l / 2) ** 2), GE21: d.e, GE19: d.e - d.l / 2 } }; },
  'prp-02': d => { const V = [d.a, d.b, d.c].reduce((s, x) => s + d.B * x / 3, 0);
    return { correcta: V, errores: { 'GE-PP4-mayor': d.B * Math.max(d.a, d.b, d.c), 'GE-PP4-menor': d.B * Math.min(d.a, d.b, d.c), 'GE-PP4-suma': d.B * (d.a + d.b + d.c) } }; },
  // iem-01 e iem-02 (23 dic, etapa 19, Inducción electromagnética; reserva). El motor de la escena induccion da el
  // transformador (iem-01: se toma el secundario como entrada, con las vueltas en la razón de los voltajes, y su «Is» es
  // la corriente de la red) y la barra sobre rieles (iem-02: fem e I de femMovimiento; P = ε·I).
  'iem-01': d => { const t = motor('induccion').transformador(d.Vs, d.Vp, d.Vs, d.Is);
    return { correcta: t.Is, errores: { 'IEM-corriente-sube-con-voltaje': t.errores.razonInvertida.Is, 'IEM-corriente-no-cambia': t.errores.sinCambio.Is,
      'IEM-razon-dos-veces': t.Is * d.Vs / d.Vp } }; },
  'iem-02': d => { const m = motor('induccion').femMovimiento(d.B, d.Lcm / 100, d.v, d.R), sinL = m.errores.sinL;
    return { correcta: m.fem * m.I, errores: { 'IEM-barra-sin-largo': sinL * sinL / d.R, 'IEM-potencia-por-R': m.fem * m.fem * d.R, 'IEM-potencia-es-corriente': m.I } }; },
  // og-01 y og-02 (23 dic, etapa 19, Óptica geométrica; reserva). og-01: el motor de la escena optica-lente-delgada da la
  // imagen de la lupa (i < 0: virtual). og-02: sin motor; las potencias de las dos lentes, con f en metros, se suman.
  'og-01': d => { const im = motor('optica-lente-delgada').imagen(d.o, d.f, 1);
    return { correcta: im.i, errores: { 'OG-imagen-sin-signo': -im.i, 'OG-suma-inversas': 1 / (1 / d.f + 1 / d.o), 'OG-resta-distancias': d.o - d.f } }; },
  'og-02': d => { const P = 100 / d.f1 + 100 / d.f2;
    return { correcta: P, errores: { 'OG-potencia-sin-signo': 100 / d.f1 + Math.abs(100 / d.f2), 'OG-potencia-en-cm': P / 100, 'OG-suma-focos': 100 / (d.f1 + d.f2) } }; },

  // arl-01 y arl-02 (reserva, 22 dic, Etapa 18: «Áreas y líneas notables»). Ítems de la práctica trig-areas, verificados
  // sin su generador: el triángulo se arma con coordenadas y el área sale del cordón (shoelace); el inradio, de la distancia
  // del incentro (promedio de los vértices pesado por los lados opuestos) a un lado; el circunradio, del circuncentro.
  'arl-01': d => {
    // Isósceles: A en el origen, B y C a distancia l, con el ángulo en A = 180 − 2B entre ellas.
    const A = 180 - 2 * d.B, ang = g => g * PI / 180, P = [[0, 0], [d.l, 0], [d.l * Math.cos(ang(A)), d.l * Math.sin(ang(A))]];
    const S = Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % 3]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    const conSeno = g => d.l * d.l * Math.sin(ang(g)) / 2;
    // Texto como lo escribe el examen: k√3 si el valor es un entero por √3, o el entero.
    const txt = v => { const k = v / Math.sqrt(3); return (Math.abs(k - Math.round(k)) < 1e-9 ? `${Math.round(k)}√3` : `${Math.round(v)}`) + ' cm²'; };
    return { correcta: txt(S), errores: { 'ARL-NO-COMPRENDIDO': txt(conSeno(d.B)), 'ARL-SIN-MITAD': txt(2 * S), TR25: txt(d.l * d.l / 2) } };
  },
  'arl-02': d => {
    // B en el origen, C en (a, 0); A por los dos círculos de radios c (desde B) y b (desde C).
    const x = (d.a * d.a + d.c * d.c - d.b * d.b) / (2 * d.a), y = Math.sqrt(d.c * d.c - x * x), A = [x, y], B = [0, 0], C = [d.a, 0];
    const S = d.a * y / 2, P = d.a + d.b + d.c;
    const I = [(d.a * A[0] + d.b * B[0] + d.c * C[0]) / P, (d.a * A[1] + d.b * B[1] + d.c * C[1]) / P], r = I[1];
    const ox = d.a / 2, oy = (x * x + y * y - d.a * x) / (2 * y), R = Math.hypot(ox, oy);
    return { correcta: r, errores: { 'T-SEM': S / P, 'ARL-CIRCUNRADIO': R, 'ARL-RADIO-INVERTIDO': (P / 2) / S } };
  },
  // qui-32 y qui-33 (23 dic, tanda B2: «Funciones orgánicas»; reserva: las formas ya tienen 10 pares). Se resuelven con el
  // lector de fórmulas de las pruebas de la práctica (valencias y vecinos), no con el motor que arma sus casos.
  'qui-32': d => {
    const L = require('../../plantillas/funciones-organicas-practica/lector-prueba.js');
    const x = L.leer(d.x), ver = s => { const m = L.leer(s); L.valencias(m); return { m, iso: L.fm(m) === L.fm(x), fam: L.familia(m) }; };
    const c = d.cands.map(s => Object.assign({ s }, ver(s)));
    return { correcta: c.find(k => k.iso && k.fam !== L.familia(x)).s, errores: { 'QM-ISO-POSICION': c.find(k => k.iso && k.fam === L.familia(x)).s, FO3: c.find(k => !k.iso).s } };
  },
  'qui-33': d => {
    const L = require('../../plantillas/funciones-organicas-practica/lector-prueba.js');
    const c = d.cands.map(s => { const m = L.leer(s); L.valencias(m); const g = L.grupos(m); return { s, g }; });
    return { correcta: c.find(k => k.g.amida).s, errores: { 'QM-N-AMINA': c.find(k => k.g.amina).s, 'QM-N-NITRILO': c.find(k => k.g.nitrilo).s } };
  },
};

module.exports = { verificadores: V, num };
