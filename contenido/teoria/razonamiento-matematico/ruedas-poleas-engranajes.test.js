// Pruebas propias de «Ruedas, poleas y engranajes» (etapa 20, 23 dic 2026). Rehacen las cuentas por otro camino, sin
// el motor de la unidad: fracciones exactas (numerador y denominador enteros), el sentido como paridad de las uniones
// que invierten, la cuerda con el lado del que cuelga y el MCM buscado de uno en uno. Con eso se comprueban los 90
// ejemplos, las predicciones, las misiones del juego, «Ahora tú» (300 semillas) y «Así se resuelve» (150). Además: el
// generador de práctica da lo mismo, una sola opción correcta, colores por letra y sin violeta antes de responder,
// letras de nivel 3 repartidas, el laboratorio con la mesa 3D intacta y el validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./ruedas-poleas-engranajes.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Gen = require('../../../plantillas/rm-ruedas-ideas/generador.js');
const M = def._motor;
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.sub ? plano(x.sub) : String(x.t ?? x.negrita ?? x.texto ?? '')) : String(x ?? ''));

// ---------- Cuentas aparte: fracciones [numerador, denominador] ----------
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n, d = 1) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const por = (a, b) => fr(a[0] * b[0], a[1] * b[1]);
const entre = (a, b) => fr(a[0] * b[1], a[1] * b[0]);
const txt = f => { const v = f[0] / f[1], s = Math.round(v * 100) / 100; assert.ok(Math.abs(v - s) < 1e-9, `no exacto: ${f}`); return String(s).replace('.', ','); };
const V = f => `${txt(f)} ${f[0] === f[1] ? 'vuelta' : 'vueltas'}`;
const SENT = { 1: 'horario', '-1': 'antihorario' };
const primerComun = (a, b) => { for (let m = Math.max(a, b); ; m++) if (m % a === 0 && m % b === 0) return m; };
// Vueltas que pasan por un contacto o una faja: lo de un lado (dientes o radio por vueltas) entre lo del otro.
const pasa = (de, n, a) => entre(por(fr(de), n), fr(a));
const lado = (mismo) => (mismo ? 'en el mismo sentido que A' : 'en sentido contrario a A');

// Los datos llegan en cualquier orden: se busca el caso por el conjunto de sus nombres.
const ordenado = x => x.split(',').sort().join(',');
const CASOS = ['vueltas:za,na,zb', 'sentido:za,na,zb,sa', 'dientes:za,na,nb', 'minuto:za,v,zb,m', 'diferencia:za,zb,na', 'tiempo:za,v,zb,N', 'vueltas:ra,na,rb', 'sentido:ra,na,rb,c', 'radio:ra,na,nb', 'largo:ra,na', 'lisas:ra,na,rb', 'minuto:ra,v,rb,m', 'eje:rb,rc,n', 'rueda:R,n', 'bici:zp,zq,p', 'cuantas:R,n', 'borde:ra,na,rb,rc', 'avance:zp,zq,p,R', 'fila:za,zb,zc,na,sa', 'compuesto:za,zb,zc,zd,na', 'sentidos:us,sa', 'mixto:ra,rb,rc,rd,na,c', 'sube:r,n', 'vueltas:r,n', 'doble:rx,ry,d,lx,ly', 'faja:pX,pF,qF,qY,d,c', 'primera:za,zb', 'radios:ra,rb', 'enesima:za,zb,k'];
function aparte(tipo, p) {
  const k = ordenado(Object.keys(p).join(',')), caso = CASOS.find(c => c.startsWith(tipo + ':') && ordenado(c.slice(tipo.length + 1)) === k);
  switch (caso) {
    case 'vueltas:za,na,zb': return V(pasa(p.za, fr(p.na), p.zb));
    case 'sentido:za,na,zb,sa': return `${V(pasa(p.za, fr(p.na), p.zb))}, en sentido ${SENT[-p.sa]}`;
    case 'dientes:za,na,nb': return `${txt(entre(fr(p.za * p.na), fr(p.nb)))} dientes`;
    case 'minuto:za,v,zb,m': return V(por(pasa(p.za, fr(p.v), p.zb), fr(p.m)));
    case 'diferencia:za,zb,na': { const b = pasa(p.za, fr(p.na), p.zb); return V(fr(Math.abs(b[0] - p.na * b[1]), b[1])); }
    case 'tiempo:za,v,zb,N': return `${txt(entre(fr(p.N), pasa(p.za, fr(p.v), p.zb)))} min`;
    case 'vueltas:ra,na,rb': return V(pasa(p.ra, fr(p.na), p.rb));
    case 'sentido:ra,na,rb,c': return `${V(pasa(p.ra, fr(p.na), p.rb))}, ${lado(p.c === 'abierta')}`;
    case 'radio:ra,na,nb': return `${txt(entre(fr(p.ra * p.na), fr(p.nb)))} cm`;
    case 'largo:ra,na': return `${txt(fr(2 * p.ra * p.na))}π cm`;
    case 'lisas:ra,na,rb': return `${V(pasa(p.ra, fr(p.na), p.rb))}, ${lado(false)}`;
    case 'minuto:ra,v,rb,m': return V(por(pasa(p.ra, fr(p.v), p.rb), fr(p.m)));
    case 'eje:rb,rc,n': return V(fr(p.n));
    case 'rueda:R,n': return `${txt(fr(2 * p.R * p.n))}π cm`;
    case 'bici:zp,zq,p': return V(pasa(p.zp, fr(p.p), p.zq));
    case 'cuantas:R,n': return V(fr(p.n));
    case 'borde:ra,na,rb,rc': return `${txt(por(fr(2 * p.rc), pasa(p.ra, fr(p.na), p.rb)))}π cm`;
    case 'avance:zp,zq,p,R': return `${txt(por(fr(2 * p.R), pasa(p.zp, fr(p.p), p.zq)))}π cm`;
    case 'fila:za,zb,zc,na,sa': return `${V(pasa(p.zb, pasa(p.za, fr(p.na), p.zb), p.zc))}, en sentido ${SENT[p.sa]}`;
    case 'compuesto:za,zb,zc,zd,na': return V(pasa(p.zc, pasa(p.za, fr(p.na), p.zb), p.zd));
    case 'sentidos:us,sa': {
      // Polea por polea desde A: la faja cruzada y el contacto invierten; la abierta y el eje, no.
      let s = p.sa, n = s === 1 ? 1 : 0;
      for (const u of p.us) { if (u === 'cruzada' || u === 'contacto') s = -s; if (s === 1) n++; }
      return String(n);
    }
    case 'mixto:ra,rb,rc,rd,na,c': return `${V(pasa(p.rc, pasa(p.ra, fr(p.na), p.rb), p.rd))}, ${lado(p.c === 'cruzada')}`;
    case 'sube:r,n': return `${txt(fr(2 * p.r * p.n))}π cm`;
    case 'vueltas:r,n': return V(fr(p.n));
    case 'doble:rx,ry,d,lx,ly': return `Y ${p.lx === p.ly ? 'sube' : 'baja'} ${txt(entre(fr(p.d * p.ry), fr(p.rx)))} cm`;
    case 'faja:pX,pF,qF,qY,d,c': {
      // X, a la izquierda de P, sube: P gira en sentido horario. La faja abierta lo conserva; Y, a la derecha de Q, se
      // suelta (baja) si Q gira en sentido horario.
      const q = p.c === 'abierta' ? 1 : -1;
      return `Y ${q === 1 ? 'baja' : 'sube'} ${txt(entre(fr(p.d * p.pF * p.qY), fr(p.pX * p.qF)))} cm`;
    }
    case 'primera:za,zb': return V(fr(primerComun(p.za, p.zb), p.za));
    case 'radios:ra,rb': return V(fr(primerComun(p.ra, p.rb), p.ra));
    case 'enesima:za,zb,k': return V(fr(p.k * primerComun(p.za, p.zb), p.za));
  }
  throw new Error(`sin cuenta aparte: ${tipo}:${Object.keys(p)}`);
}

test('los 90 ejemplos: la respuesta es la de la cuenta aparte', () => {
  assert.equal(M.CUENTAS.length, 90);
  for (const c of M.CUENTAS) assert.equal(c.respuesta, aparte(c.tipo, c.p), `«${c.titulo}»`);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  }
});

test('«Ahora tú» (300 semillas) y «Así se resuelve» (150): una sola correcta, distintas, y la cuenta aparte la confirma', () => {
  for (const i of def.ideas) {
    const T = M.T[i.id], tipos = M.TIPOS[i.id];
    for (let s = 0; s < 300; s++) {
      const a = i.ahoraTu.generar(s), c = M.casoAzar(T, tipos[s % tipos.length], s, 'a');
      assert.equal(a.pregunta, c.enun, `${i.id} ${s}`);
      const ok = a.opciones.filter(o => o.correcta);
      assert.equal(ok.length, 1, `${i.id} ${s}`);
      assert.equal(new Set(a.opciones.map(o => o.texto)).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
      assert.ok(a.opciones.length >= 3, `${i.id} ${s}`);
      assert.equal(ok[0].texto, aparte(c.tipo, c.p), `${i.id} ${s}: ${c.enun}`);
      for (const o of a.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${i.id} ${s}: «${o.texto}» sin error ni explicación`);
    }
    for (let s = 0; s < 150; s++) {
      const r = i.resuelve.generar(s), c = M.casoAzar(T, tipos[s % tipos.length], s, 'r');
      assert.equal(r.enunciado, c.enun);
      assert.equal(plano(r.respuesta), aparte(c.tipo, c.p), `${i.id} resuelve ${s}`);
    }
  }
});

test('las predicciones, resueltas aparte', () => {
  const esperado = {
    engranajes: V(pasa(30, fr(2), 12)),                                   // 5 vueltas
    faja: `${V(pasa(10, fr(3), 6))}, en sentido antihorario`,              // cruzada: invierte
    'mismo-eje': V(pasa(44, fr(1), 11)),                                  // la rueda va en el eje del piñón
    cadena: `${V(pasa(8, pasa(24, fr(2), 8), 12))}, en sentido horario`,   // dos contactos
    cuerdas: `Y sube ${txt(entre(fr(6 * 9), fr(3)))} cm`,                  // mismo lado
    marcas: V(fr(primerComun(8, 12), 8)),
  };
  for (const i of def.ideas) {
    const ok = i.predice.opciones.filter(o => o.correcta);
    assert.equal(ok.length, 1, i.id);
    assert.equal(ok[0].texto, esperado[i.id], i.id);
    assert.equal(new Set(i.predice.opciones.map(o => o.texto)).size, i.predice.opciones.length, i.id);
  }
});

// Lo que mide cada juego, con sus datos fijos (los del comentario de cada idea), calculado aparte.
const JUEGO = {
  engranajes: v => Math.abs(24 * v.t / v.zb - 4) < 1e-9,
  faja: v => v.c === 'cruzada' && Math.abs(6 * v.t / v.rb - 3) < 1e-9,
  'mismo-eje': v => Math.abs(2 * v.rc * (6 * v.t / 3) - 20) < 1e-9,
  cadena: v => {
    const nB = 6 * v.t / 2, nC = v.u2 === 'eje' ? nB : 2 * nB / 5, nD = 5 * nC / 3;
    const inv = (v.u1 === 'contacto' || v.u1 === 'cruzada' ? 1 : 0) + (v.u2 === 'contacto' ? 1 : 0) + 1;
    return inv % 2 === 0 && Math.abs(nD - 10) < 1e-9;
  },
  cuerdas: v => v.ly === 'der' && Math.abs(v.d * v.ry / 2 - 12) < 1e-9,
  marcas: v => v.p > 0 && v.p === primerComun(12, v.zb),
};
test('las misiones: no están cumplidas al abrir y las cumple solo lo que dice la cuenta aparte', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), cumple = j.mision.cumple || j.mision.logrado;
    assert.equal(!!cumple(base), false, `${i.id}: cumplida al abrir`);
    let alguna = false;
    for (const v of Teoria.grilla(j.controles)) {
      const w = Object.assign({}, base, v), a = !!cumple(w);
      assert.equal(a, JUEGO[i.id](w), `${i.id} ${JSON.stringify(v)}`);
      alguna = alguna || a;
    }
    assert.ok(alguna, `${i.id}: la misión no se puede cumplir`);
  }
});

test('el generador de práctica da lo mismo que la cuenta aparte en los tipos que comparte con la unidad', () => {
  const mapa = { vueltas: 'vueltas', dientes: 'dientes', radio: 'radio', bici: 'bici', compuesto: 'compuesto', primera: 'primera', enesima: 'enesima' };
  for (const [tg, tu] of Object.entries(mapa)) for (let s = 0; s < 60; s++) {
    const d = Gen.generar(s, { tipo: tg })._datos, p = Object.fromEntries(Object.entries(d).filter(([x]) => x !== 'idea' && x !== 'tipo'));
    const u = aparte(tu, p);
    assert.equal(Gen.calc.resolver(d), u.split(' ')[0].replace(',', '.').replace(/^(\d+)\.0$/, '$1'), `${tg} ${s}`);
  }
});

test('cada letra tiene su color en toda la unidad y lo pedido no va en violeta antes de responder; sin verde ni carmín', () => {
  const vistos = [];
  const recorrer = x => { if (Array.isArray(x)) x.forEach(recorrer); else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') vistos.push(x); else Object.values(x).forEach(recorrer); } };
  for (const i of def.ideas) recorrer([i.juega.leyenda, i.mira.pasos, i.regla, i.ejemplos]);
  assert.ok(vistos.length > 50);
  const porLetra = {};
  for (const x of vistos) (porLetra[x.t] = porLetra[x.t] || new Set()).add(x.v);
  for (const v of vistos) assert.ok(!/c-[dh]/.test(v.v), `«${v.t}» en ${v.v}`);
  const figuras = JSON.stringify(def.ideas.map(i => [i.lee, i.juega.dibujo(Teoria.inicio(i.juega)), i.predice.dibujo, i.mira, i.regla]));
  assert.ok(!/c-[dh]|"color":"[dh]"/.test(figuras), 'sin verde ni carmín');
  for (const i of def.ideas) {
    assert.ok(!/"color":"f"|c-f/.test(JSON.stringify(i.predice.dibujo)), `${i.id}: violeta en la figura de Predice`);
    for (let s = 0; s < 40; s++) assert.ok(!/"color":"f"|c-f/.test(JSON.stringify(i.ahoraTu.generar(s).dibujo)), `${i.id} ${s}: violeta en «Ahora tú»`);
  }
});

test('los ejemplos de nivel 3: letras repartidas de A a E en cada idea, y su respuesta es una de sus alternativas', () => {
  for (const i of def.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.deepEqual(n3.map(e => e.respuesta[0].negrita).sort(), ['A', 'B', 'C', 'D', 'E'], i.id);
    for (const e of n3) {
      assert.equal(e.alternativas.length, 5, `${i.id} «${e.titulo}»`);
      assert.equal(new Set(e.alternativas).size, 5, `${i.id} «${e.titulo}»: alternativas repetidas`);
      const letra = e.respuesta[0].negrita;
      assert.equal(e.alternativas['ABCDE'.indexOf(letra)], plano(e.respuesta.slice(2)), `${i.id} «${e.titulo}»`);
    }
  }
});

test('el laboratorio: la mesa 3D va primera, con su id y su pieza; las ideas de cada mesa existen', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['taller-de-ruedas', 'tren-de-engranajes', 'faja-libre']);
  assert.equal(def.laboratorio[0].pieza, 'rm-engranajes-3d');
  for (const ids of Object.values(def.laboratorioIdeas)) for (const id of ids) assert.ok(idea(id), id);
});

test('el texto no trae NaN, undefined ni «[object Object]»', () => {
  const t = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.ahoraTu.generar(1), i.resuelve.generar(2)]));
  assert.ok(!/NaN|undefined|\[object Object\]/.test(t));
});

test('validador con calidad 2 simulada: sin hallazgos', () => {
  const cat = require('../../../catalogo/cursos/razonamiento-matematico.json');
  const u = (cat.unidades || []).find(x => `razonamiento-matematico.${x.id}` === def.unidad || x.id === def.unidad);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 }), []);
});

// ---------- Auditoría del 23 dic: las cuentas, rehechas desde el TEXTO que ve el alumno ----------
// Las pruebas de arriba rehacen la cuenta desde los parámetros del caso; esta lee solo el enunciado (y los Datos) como
// los lee el alumno y lo resuelve, con el sentido de la cuerda sacado de la física (giro horario: el lado izquierdo del
// borde sube y enrolla). Si el texto dijera un lado o una faja distinta de la del caso, aquí se ve.
const liso = require('../../../nucleo/teoria-reglas.js').liso;
const PL = x => (x === undefined ? '' : typeof x === 'string' ? x : liso(x));
const n=s=>+String(s).replace(',','.');
const fmt=x=>{const r=Math.round(x*100)/100; if(Math.abs(r-x)>1e-9) return 'NOEXACTO('+x+')'; return String(r).replace('.',',');};
const Vt=x=>`${fmt(x)} ${Math.abs(x-1)<1e-12?'vuelta':'vueltas'}`;
const lcm=(a,b)=>{for(let m=Math.max(a,b);;m++) if(m%a===0&&m%b===0) return m;};
const ORD={primera:1,segunda:2,tercera:3,cuarta:4,quinta:5,sexta:6};
function delTexto(t,datos){
 let m;
 const N='(\\d+(?:,\\d+)?)';
 const re=s=>new RegExp(s.replace(/#/g,N));
 if(m=t.match(re('El engranaje A, de # dientes, da # vueltas? y mueve al engranaje B, de # dientes. ¿Cuántas vueltas da B\\?'))) return Vt(n(m[1])*n(m[2])/n(m[3]));
 if(m=t.match(re('El engranaje A, de # dientes, da # vueltas? en sentido (horario|antihorario). Mueve al engranaje B, de # dientes'))) return `${Vt(n(m[1])*n(m[2])/n(m[4]))}, en sentido ${m[3]==='horario'?'antihorario':'horario'}`;
 if(m=t.match(re('El engranaje A, de # dientes, da # vueltas. Mientras tanto, el engranaje B, que está en contacto con A, da # vueltas'))) return `${fmt(n(m[1])*n(m[2])/n(m[3]))} dientes`;
 if(m=t.match(re('El engranaje A, de # dientes, da # vueltas por minuto y mueve al engranaje B, de # dientes. ¿Cuántas vueltas da B en # minutos'))) return Vt(n(m[1])*n(m[2])/n(m[3])*n(m[4]));
 if(m=t.match(re('El engranaje A, de # dientes, da # vueltas por minuto y mueve al engranaje B, de # dientes. ¿En cuántos minutos da B # vueltas'))) return `${fmt(n(m[4])*n(m[3])/n(m[1])/n(m[2]))} min`;
 if(m=t.match(re('El engranaje A, de # dientes, mueve al engranaje B, de # dientes. Mientras A da # vueltas, ¿cuántas vueltas más que A da B'))) return Vt(n(m[1])*n(m[3])/n(m[2])-n(m[3]));
 if(m=t.match(re('Una faja (abierta|cruzada) une la polea A, de # cm de radio, con la polea B, de # cm de radio. A da # vueltas. ¿Cuántas vueltas da B y en qué sentido'))) return `${Vt(n(m[2])*n(m[4])/n(m[3]))}, ${m[1]==='abierta'?'en el mismo sentido que A':'en sentido contrario a A'}`;
 if(m=t.match(re('Una faja (abierta|cruzada) une la polea A, de # cm de radio, con la polea B, de # cm de radio. A da # vueltas. ¿Cuántas vueltas da B\\?'))) return Vt(n(m[2])*n(m[4])/n(m[3]));
 if(m=t.match(re('Una faja (abierta|cruzada) une la polea A, de # cm de radio, con la polea B. Mientras A da # vueltas, B da # vueltas'))) return `${fmt(n(m[2])*n(m[3])/n(m[4]))} cm`;
 if(m=t.match(re('Una faja une la polea A, de # cm de radio, con otra polea. A da # vueltas'))) return `${fmt(2*n(m[1])*n(m[2]))}π cm`;
 if(m=t.match(re('Dos ruedas lisas se tocan y giran sin resbalar: A tiene # cm de radio y B, # cm. A da # vueltas'))) return `${Vt(n(m[1])*n(m[3])/n(m[2]))}, en sentido contrario a A`;
 if(m=t.match(re('Un motor hace girar la polea A, de # cm de radio, a # vueltas por minuto. Una faja la une con la polea B, de # cm de radio. ¿Cuántas vueltas da B en # minutos'))) return Vt(n(m[1])*n(m[2])/n(m[3])*n(m[4]));
 if(m=t.match(re('Dos poleas están pegadas al mismo eje: B, de # cm de radio, y C, de # cm. El borde de B avanza #π cm'))) return Vt(n(m[3])/(2*n(m[1])));
 if(m=t.match(re('Una faja une la polea A, de # cm de radio, con la polea B, de # cm. C, de # cm, va en el eje de B. A da # vueltas'))) return `${fmt(2*n(m[3])*n(m[1])*n(m[4])/n(m[2]))}π cm`;
 if(m=t.match(re('el plato tiene # dientes y el piñón, #. Una cadena los une. El piñón está en el eje de la rueda de atrás. Si el plato da # vueltas?'))) return Vt(n(m[1])*n(m[3])/n(m[2]));
 if(m=t.match(re('Una bicicleta tiene un plato de # dientes, un piñón de # y ruedas de # cm de radio. El piñón va en el eje de la rueda de atrás. ¿Cuánto avanza la bicicleta en (#|una) pedaladas?'))) { const p=m[4]==='una'?1:n(m[4]); return `${fmt(2*n(m[3])*n(m[1])*p/n(m[2]))}π cm`; }
 if(m=t.match(re('Una rueda de # cm de radio rueda sin resbalar por el piso y da # vueltas'))) return `${fmt(2*n(m[1])*n(m[2]))}π cm`;
 if(m=t.match(re('Una rueda de # cm de radio avanzó #π cm rodando'))) return Vt(n(m[2])/(2*n(m[1])));
 if(m=t.match(re('Tres engranajes en fila: A, de # dientes, toca a B, de #, y B toca a C, de #. A da # vueltas? en sentido (horario|antihorario)'))) return `${Vt(n(m[1])*n(m[4])/n(m[3]))}, en sentido ${m[5]}`;
 if(m=t.match(re('A, de # dientes, toca a B, de #. C, de #, está pegado al eje de B y toca a D, de #. A da # vueltas?'))) return Vt(n(m[1])*n(m[5])/n(m[2])*n(m[3])/n(m[4]));
 if(m=t.match(/Fila de (\d+) poleas; A gira en sentido (horario|antihorario)\. Uniones: (.*)\. ¿Cuántas giran en sentido (horario|antihorario), contando A/)) {
   const us=m[3].split('; ').map(x=>x.split(': ')[1]); if(us.length!==+m[1]-1) return 'NUM-UNIONES';
   let s=m[2]==='horario'?1:-1, c=(s===1)===(m[4]==='horario')?1:0;
   for(const u of us){ if(u==='se tocan'||u==='faja cruzada') s=-s; else if(!(u==='faja abierta'||u==='mismo eje')) return 'UNION?'+u; if((s===1)===(m[4]==='horario')) c++; }
   return String(c); }
 if(m=t.match(re('Una faja (abierta|cruzada) une A, de # cm de radio, con B, de # cm. C, de # cm, va en el eje de B y toca a D, de # cm. A da # vueltas?'))) { const nd=n(m[2])*n(m[6])/n(m[3])*n(m[4])/n(m[5]); return `${Vt(nd)}, ${m[1]==='cruzada'?'en el mismo sentido que A':'en sentido contrario a A'}`; }
 if(m=t.match(re('Un balde cuelga de una cuerda enrollada en una polea de # cm de radio. La polea da # vueltas?'))) return `${fmt(2*n(m[1])*n(m[2]))}π cm`;
 if(m=t.match(re('Un balde sube #π cm colgado de una cuerda que se enrolla en una polea de # cm de radio'))) return Vt(n(m[1])/(2*n(m[2])));
 if(m=t.match(re('el bloque X cuelga del lado (izquierdo|derecho) de la garganta de # cm de radio; Y, del lado (izquierdo|derecho) de la de # cm. Si X sube # cm'))) {
   // Física: X sube => su cuerda se enrolla. Lado izq se enrolla con giro horario; lado der, con antihorario.
   const giro = m[1]==='izquierdo'?1:-1; const yEnrolla = (m[3]==='izquierdo')===(giro===1);
   return `Y ${yEnrolla?'sube':'baja'} ${fmt(n(m[5])*n(m[4])/n(m[2]))} cm`; }
 if(m=t.match(/Dos poleas dobles, P y Q, van unidas por una faja (abierta|cruzada)\. X cuelga a la (izquierda|derecha) de P; Y, a la (izquierda|derecha) de Q\. Si X sube (\d+(?:,\d+)?) cm/)) {
   const d=datos.join(' ');const g=d.match(/P: garganta de X, (\d+) cm; garganta de la faja, (\d+) cm\..*Q: garganta de la faja, (\d+) cm; garganta de Y, (\d+) cm/); if(!g) return 'DATOS?';
   const gp = m[2]==='izquierda'?1:-1; const gq = m[1]==='abierta'?gp:-gp; const yEnr=(m[3]==='izquierda')===(gq===1);
   return `Y ${yEnr?'sube':'baja'} ${fmt(n(m[4])*n(g[2])/n(g[1])*n(g[4])/n(g[3]))} cm`; }
 if(m=t.match(re('Dos engranajes en contacto: A tiene # dientes y B, #. .*por primera vez'))) return Vt(lcm(n(m[1]),n(m[2]))/n(m[1]));
 if(m=t.match(/Dos engranajes en contacto: A tiene (\d+) dientes y B, (\d+)\. .*se toquen por (\w+) vez, sin contar el inicio/)) return Vt(ORD[m[3]]*lcm(+m[1],+m[2])/+m[1]);
 if(m=t.match(re('Dos ruedas lisas se tocan y giran sin resbalar: A tiene # cm de radio y B, # cm. Al empezar, sus marcas se tocan'))) return Vt(lcm(n(m[1]),n(m[2]))/n(m[1]));
 return 'SIN-PATRON';
}

test('auditoría: «Ahora tú» (300), «Así se resuelve» (200) y los 90 ejemplos, resueltos desde el texto que se ve', () => {
  const dif = [];
  const ver = (donde, t, d, app) => { const e = delTexto(t, d); if (e !== app) dif.push(`${donde}: «${t}» app ${app} | texto ${e}`); };
  for (const I of def.ideas) {
    for (let s = 0; s < 300; s++) { const a = I.ahoraTu.generar(s); ver(`${I.id} A${s}`, PL(a.pregunta), (a.datos || []).map(PL), a.opciones.find(o => o.correcta).texto); }
    for (let s = 0; s < 200; s++) { const r = I.resuelve.generar(s); ver(`${I.id} R${s}`, PL(r.enunciado), (r.datos || []).map(PL), PL(r.respuesta)); }
    I.ejemplos.forEach((e, k) => { let resp = PL(e.respuesta); if (e.alternativas) resp = PL(e.alternativas['ABCDE'.indexOf(resp.split(',')[0].trim())]); ver(`${I.id} ej ${k + 1}`, PL(e.enunciado), (e.datos || []).map(PL), resp); });
  }
  assert.deepEqual(dif.slice(0, 5), []);
});

// ---------- Auditoría del 23 dic: lo que se corrigió, con su prueba ----------
test('auditoría: el cierre de «Cuántas giran» dice par o impar según la cuenta, y el distractor RME180 es la faja abierta que invierte', () => {
  const I = idea('cadena');
  let vistos = 0;
  for (let s = 0; s < 400; s++) for (const quien of ['a', 'r']) {
    const c = M.casoAzar(M.T.cadena, 'sentidos', s, quien), inv = c.p.us.filter(u => u === 'cruzada' || u === 'contacto').length;
    const fin = c.pasos.find(p => p.tipo === 'sentido').texto;
    assert.match(fin, inv % 2 === 0 ? /número par, así que la última gira como A/ : /número impar, así que la última gira al revés que A/, fin);
    // RME180, aparte: la faja abierta también invierte; el eje no.
    let sg = c.p.sa, n = sg === 1 ? 1 : 0;
    for (const u of c.p.us) { if (u !== 'eje') sg = -sg; if (sg === 1) n++; }
    const m = c.malas.find(x => x.error === 'RME180');
    if (c.p.us.includes('abierta') && String(n) !== c.resp) { assert.ok(m && m.texto === String(n), `${s}: RME180 debería dar ${n}`); vistos++; } else assert.ok(!m || m.texto !== c.resp);
  }
  assert.ok(vistos > 50);
  void I;
});

test('auditoría: la Predice no trae alternativas vagas («menos de», «más de»): cada una es el valor de un error', () => {
  for (const i of def.ideas) for (const o of i.predice.opciones) assert.doesNotMatch(o.texto, /menos de|más de|casi|entre/i, `${i.id}: «${o.texto}»`);
});

test('auditoría: ni «0π» ni «1π» en las lecturas del juego, y ninguna letra suelta como nB o nD en los pasos', () => {
  for (const i of def.ideas) for (const v of Teoria.grilla(i.juega.controles)) {
    const t = plano(i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v)));
    assert.doesNotMatch(t, /(^|[^\d,])[01]π/, `${i.id} ${JSON.stringify(v)}: ${t}`);
  }
  const textos = [];
  for (const i of def.ideas) {
    for (let s = 0; s < 120; s++) { textos.push(...i.resuelve.generar(s).pasos.map(p => p.texto)); textos.push(i.ahoraTu.generar(s).solucion.texto); }
    for (const e of i.ejemplos) textos.push(...e.solucion.map(p => p.texto));
  }
  for (const t of textos) assert.doesNotMatch(String(t), /\bn[A-D]\b|[^\d,]1π|(^|\s)0π/, t);
});

test('auditoría: B es solo la rueda B; ningún bloque ni balde se rotula con B', () => {
  const figs = [];
  for (const i of def.ideas) {
    for (let s = 0; s < 60; s++) figs.push(i.ahoraTu.generar(s).dibujo, i.resuelve.generar(s).dibujo);
    for (const e of i.ejemplos) figs.push(e.figura);
  }
  for (const f of figs) for (const c of ((f && f.datos && f.datos.cuerdas) || [])) assert.notEqual(c.bloque, 'B');
});

test('auditoría: los ejemplos de nivel 3 muestran la cuenta que da la respuesta, y el sentido cuando se pide', () => {
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.nivel === 3)) {
    const resp = plano(e.respuesta.slice(2)), num = resp.match(/[\d,]+/)[0], cuenta = e.solucion.slice(0, 2).map(p => plano(p.texto) + ' ' + plano(p.ecuacion || '')).join(' ');
    assert.ok(cuenta.includes(num), `${i.id} «${e.titulo}»: no se ve ${num} en «${cuenta}»`);
    if (/sentido|sube|baja/.test(resp)) assert.match(cuenta, /sentido|gira|sube|baja/, `${i.id} «${e.titulo}»: falta el sentido`);
  }
});

// ---------- Lector en frío, ronda 1 (23 dic): lo que corrigió el auditor, con su prueba ----------
const P_ = x => (Array.isArray(x) ? x.map(P_).join('') : x && typeof x === 'object' ? (x.llave ? P_(x.llave) + ' (' + (x.nota || '') + ')' : plano(x)) : String(x ?? ''));
const todasLasFiguras = () => {
  const out = [];
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) if (t.dibujo) out.push([`${i.id} lee`, t.dibujo]);
    for (const v of Teoria.grilla(i.juega.controles)) out.push([`${i.id} juega ${JSON.stringify(v)}`, i.juega.dibujo(Object.assign({}, Teoria.inicio(i.juega), v))]);
    out.push([`${i.id} regla`, i.regla.dibujo], [`${i.id} predice`, i.predice.dibujo], [`${i.id} mira`, { datos: i.mira.datos }]);
    i.ejemplos.forEach((e, k) => e.figura && out.push([`${i.id} ej ${k + 1}`, e.figura]));
    for (let s = 0; s < 40; s++) out.push([`${i.id} A${s}`, i.ahoraTu.generar(s).dibujo], [`${i.id} R${s}`, i.resuelve.generar(s).dibujo]);
  }
  return out.filter(([, f]) => f && f.datos);
};

test('ronda 1: el tipo «eje» no trae las vueltas de B en el enunciado (con la regla del eje en Datos, eran la respuesta)', () => {
  let vistos = 0;
  for (let s = 0; s < 300; s++) for (const quien of ['a', 'r']) {
    const c = M.casoAzar(M.T['mismo-eje'], 'eje', s, quien);
    assert.doesNotMatch(c.enun, /B da \d/, c.enun);
    assert.match(c.enun, /El borde de B avanza [\d,]+π cm/, c.enun);
    vistos++;
  }
  for (const e of idea('mismo-eje').ejemplos) assert.doesNotMatch(e.enunciado, /B da \d/, e.titulo);
  assert.ok(vistos > 0);
});

test('ronda 1: en el nivel 3 cada opción incorrecta va con su letra y entre comillas, y la letra es la suya', () => {
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const lineas = e.solucion.slice(-2).map(p => plano(p.texto)).join(' ');
    const citas = [...lineas.matchAll(/[Ll]a ([A-E]), «([^»]+)»/g)];
    assert.equal(citas.length, 4, `${i.id} «${e.titulo}»: ${lineas}`);
    for (const [, L, t] of citas) assert.equal(e.alternativas['ABCDE'.indexOf(L)], t, `${i.id} «${e.titulo}»: ${L} no es «${t}»`);
  }
});

test('ronda 1: ningún título de ejemplo dice la respuesta', () => {
  const PAL = { uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, quince: 15, veinte: 20 };
  for (const i of def.ideas) for (const e of i.ejemplos) {
    let r = plano(e.respuesta); if (e.alternativas) r = e.alternativas['ABCDE'.indexOf(r[0])];
    const resp = (r.match(/\d+(?:,\d+)?/g) || []).map(x => +x.replace(',', '.'));
    const tit = (e.titulo.match(/\d+(?:,\d+)?/g) || []).map(x => +x.replace(',', '.')).concat(e.titulo.toLowerCase().split(/[^a-záéíóúñ]+/).filter(w => w in PAL).map(w => PAL[w]));
    assert.deepEqual(tit.filter(x => resp.includes(x)), [], `${i.id} «${e.titulo}» → ${r}`);
  }
});

test('ronda 1: en mismo eje y en cuerdas, el nivel 3 no trae los tipos de un solo paso del nivel 1', () => {
  const SIMPLES = { 'mismo-eje': ['eje', 'rueda', 'cuantas'], cuerdas: ['sube', 'vueltas'] };
  for (const [id, tipos] of Object.entries(SIMPLES)) {
    const tit = new Set(idea(id).ejemplos.filter(e => e.nivel === 3).map(e => e.titulo));
    const n3 = M.CUENTAS.filter(c => tit.has(c.titulo) && c.tipo in M.T[id]);
    assert.equal(n3.length, 5, id);
    for (const c of n3) assert.ok(!tipos.includes(c.tipo), `${id} «${c.titulo}»: tipo ${c.tipo}`);
  }
});

test('ronda 1: ninguna rueda se mete dentro de otra con la que no comparte eje, salvo la grande de un eje, que va detrás en trazos (y la bicicleta)', () => {
  for (const [donde, f] of todasLasFiguras()) {
    if (f.datos.objeto === 'bici') continue;
    const rs = f.datos.ruedas || [];
    for (let a = 0; a < rs.length; a++) for (let b = a + 1; b < rs.length; b++) {
      const d = Math.hypot(rs[a].x - rs[b].x, rs[a].y - rs[b].y);
      if (d < 1e-9 || rs[a].atras || rs[b].atras) continue;   // la grande de un eje, en trazos, va detrás
      assert.ok(d >= rs[a].r + rs[b].r - 1e-6, `${donde}: ${rs[a].id} y ${rs[b].id} se enciman`);
    }
  }
});

test('ronda 1: cadena: A va con B solo por faja; cada rótulo de su tren queda bajo su rueda (o a la derecha de D)', () => {
  const I = idea('cadena');
  assert.deepEqual(I.juega.controles.find(c => c.id === 'u1').opciones.map(o => o.valor), ['abierta', 'cruzada']);
  const figs = [I.lee.tarjetas[0].dibujo, I.regla.dibujo].concat(Teoria.grilla(I.juega.controles).map(v => I.juega.dibujo(Object.assign({}, Teoria.inicio(I.juega), v))));
  for (const f of figs) for (const w of f.datos.ruedas) {
    assert.ok(w.en, `${w.id} sin lugar`);
    if (w.ancla === 'start') assert.ok(w.id === 'D' && w.en[0] > w.x + w.r, 'a la derecha de D');
    else assert.ok(Math.abs(w.en[0] - w.x) < 1e-9, `${w.id}: rótulo fuera de su rueda`);
  }
});

test('ronda 1: mismo eje: Lee y Juega muestran la misma C, por dentro de B; la regla no pone las vueltas igual al largo', () => {
  const I = idea('mismo-eje'), inicio = Teoria.inicio(I.juega);
  const C = f => f.datos.ruedas.find(w => w.id === 'C'), B = f => f.datos.ruedas.find(w => w.id === 'B');
  const lee = I.lee.tarjetas[0].dibujo, juega = I.juega.dibujo(inicio);
  assert.equal(C(lee).r, C(juega).r);
  assert.ok(C(lee).r < B(lee).r && C(lee).x === B(lee).x);
  assert.ok(I.juega.controles.find(c => c.id === 'rc').min >= 2, 'con C de 1 cm, la marca se pegaba al centro');
  const ec = I.regla.ecuacion.filter(x => x && x.llave).map(P_);
  assert.equal(ec.length, 2, 'dos recuadros separados');
  assert.doesNotMatch(P_(I.regla.ecuacion), /vueltas[^(]*=.*L =/);
});

test('ronda 1: cuerdas: en el juego, los bloques de un mismo lado no quedan uno debajo del otro', () => {
  const I = idea('cuerdas');
  for (const v of Teoria.grilla(I.juega.controles)) {
    const f = I.juega.dibujo(Object.assign({}, Teoria.inicio(I.juega), v)), w = Object.fromEntries(f.datos.ruedas.map(r => [r.id, r]));
    const x = c => w[c.rueda].x + (c.lado === 'izq' ? -1 : 1) * w[c.rueda].r;
    const [cX, cY] = f.datos.cuerdas;
    assert.ok(Math.abs(x(cX) - x(cY)) * 32 >= 31, `${JSON.stringify(v)}: bloques encimados`);
  }
});

test('ronda 1: textos que el lector no entendía', () => {
  assert.match(plano(idea('engranajes').mira.pasos[0].texto), /z es el número de dientes.*n, las vueltas/);
  assert.match(idea('faja').regla.texto, /2π.*se va/);
  assert.match(idea('marcas').regla.texto, /ruedas lisas se usan los radios/);
  assert.match(idea('marcas').regla.condicion, /encuentro número k \(/);
  const m6 = idea('marcas').mira.pasos.slice(0, 2);
  for (const p of m6) assert.doesNotMatch(p.texto, /\d+, \d+, \d+/, 'la lista va solo en la fórmula');
  for (const p of idea('cuerdas').mira.pasos) assert.doesNotMatch(P_(p.ecuacion || ''), /1\/π/);
  assert.match(idea('cuerdas').lee.tarjetas[0].texto, /bloques X e Y/);
  assert.match(idea('cuerdas').juega.consigna, /2 cm de radio/);
  assert.doesNotMatch(idea('cuerdas').ahoraTu.voz, /gargantas|lados/, 'con una sola polea, la pista no sirve');
  for (let s = 0; s < 120; s++) for (const t of M.casoAzar(M.T.cuerdas, 'faja', s, 'a').pasos.map(p => p.texto)) assert.doesNotMatch(t, /de lo de X|Paso de la faja/);
  for (let s = 0; s < 120; s++) { const c = M.casoAzar(M.T.marcas, 'radios', s, 'a'); const t = c.pasos.map(p => p.texto + ' ' + P_(p.ecuacion || '')).join(' ');
    const largo = t.match(/(\d+)π \/ \d+π vueltas/); assert.ok(largo && t.includes(`así que ${largo[1]}π cm`), t); }
});

test('ronda 1: en un tren con eje, la rueda grande que otra pisa va detrás, en trazos', () => {
  const f = M.casoAzar(M.T.cadena, 'compuesto', 3, 'a').fig, w = Object.fromEntries(f.datos.ruedas.map(r => [r.id, r]));
  const grande = w.B.r > w.C.r ? w.B : w.C, chica = grande === w.B ? w.C : w.B;
  assert.equal(grande.atras, true);
  assert.ok(!chica.atras && !w.A.atras && !w.D.atras);
});

// ---------- Segunda auditoría (24 dic 2026) ----------
test('auditoría 2: marcas: el juego no deja armar el par de la Predice (8 y 12 dientes) ni lo dibuja en Lee (regla 3)', () => {
  const zs = idea('marcas').juega.controles.find(c => c.id === 'zb').opciones.map(o => o.valor);
  assert.ok(!zs.includes(8), 'B de 8 con A de 12 es el par de la Predice: la lectura decía «A: 2 vueltas; B: 3 vueltas»');
  assert.ok(zs.includes(Teoria.inicio(idea('marcas').juega).zb));
  assert.ok(!idea('marcas').lee.tarjetas[0].dibujo.datos.ruedas.some(w => w.dientes === 8));
  for (const z of zs) assert.ok(primerComun(12, z) <= 72, `con B de ${z}, las marcas se juntan dentro del control`);
});
test('auditoría 2: cuerdas: el juego no llega a la respuesta de la Predice, y los dos bloques se mueven a una misma escala', () => {
  const I = idea('cuerdas'), bien = I.predice.opciones.find(o => o.correcta).texto;
  assert.equal(bien, 'Y sube 18 cm');
  for (const v0 of Teoria.grilla(I.juega.controles)) {
    const v = Object.assign({}, Teoria.inicio(I.juega), v0);
    assert.ok(!plano(I.juega.lectura(v)).includes(bien), `${JSON.stringify(v)}: la lectura dice «${bien}»`);
    if (!v.d) continue;
    // Lo que sube cada bloque en el dibujo (frente a d = 0) va como el radio de su garganta: X no se queda quieto.
    const bloques = d => Object.fromEntries(I.juega.dibujo(Object.assign({}, v, { d })).datos.cuerdas.map(c => [c.bloque, c.hasta]));
    const a = bloques(0), b = bloques(v.d), dx = a.X - b.X, dy = a.Y - b.Y;
    assert.ok(dx > 0, `${JSON.stringify(v)}: X sube en el dibujo`);
    assert.ok(Math.abs(dx / v.d - 0.03) < 1e-9, `${JSON.stringify(v)}: X sube ${dx}, no a escala`);
    assert.ok(Math.abs(dy / dx - (v.ly === 'izq' ? 1 : -1) * v.ry / 2) < 1e-9, `${JSON.stringify(v)}: Y se mueve ${dy} y X ${dx}`);
  }
});
test('auditoría 2: mismo eje: la bicicleta de la Predice no es la de la mesa 3D (su lectura daría la respuesta)', () => {
  const G3 = require('../../../nucleo/engranajes3d.js'), b = G3.caso('bici').ruedas;
  const plato = b.find(w => w.nombre === 'Plato').z, pinon = b.find(w => w.nombre === 'Piñón').z;
  const P = idea('mismo-eje').predice, zs = P.dibujo.datos.ruedas.filter(w => w.dientes).map(w => w.dientes).sort((x, y) => y - x);
  assert.deepEqual(zs, [44, 11]);
  assert.match(P.pregunta, /plato de 44 dientes.*piñón de 11 dientes/);
  assert.notEqual(zs[0] / zs[1], plato / pinon, 'la misma razón daría las mismas vueltas que la lectura de la mesa');
  assert.equal(P.opciones.find(o => o.correcta).texto, '4 vueltas');
  // Ningún mecanismo del taller da, con 1 vuelta de A, las vueltas de la Predice.
  for (const id of G3.IDS) { const R = G3.resolver(id, 1); assert.notEqual(R.ruedas[R.salida].vueltas, 4, id); }
});
test('auditoría 2: los títulos de los ejemplos no contradicen su caso, y «con π ≈ 3,14» usa 3,14', () => {
  const cuenta = t => M.CUENTAS.find(c => c.titulo === t);
  for (const c of M.CUENTAS) {
    const p = c.p;
    // «B más grande» solo si B tiene más dientes o más radio que A (decía eso con B de 18 dientes frente a 45, y de 10 cm frente a 15).
    if (/B más grande/.test(c.titulo)) assert.ok((p.zb || p.rb || (p.za || p.ra) * p.na / p.nb) > (p.za || p.ra), c.titulo);
    // Un «reductor» o una «reducción» baja las vueltas: no puede titular un tren que las multiplica.
    if (/reduc/i.test(c.titulo) && c.tipo === 'compuesto') assert.ok(p.za * p.zc < p.zb * p.zd, c.titulo);
    // Un tramo «de N m» mide N metros (decía 7 m con 700π cm, unos 22 m).
    const m = c.titulo.match(/tramo de (\d+) m/);
    if (m && c.tipo === 'cuantas') assert.ok(Math.abs(2 * Math.PI * p.R * p.n / 100 - +m[1]) < 0.5, c.titulo);
  }
  assert.ok(cuenta('Uno chico al medio') && cuenta('El multiplicador') && cuenta('Dos etapas'));
  let n = 0;
  for (const e of idea('cuerdas').ejemplos) for (const l of e.solucion) {
    const m = plano(l.texto).match(/Son unos ([\d,]+) cm, con π ≈ 3,14/);
    if (!m) continue;
    const k = +plano(e.respuesta).match(/([\d,]+)π cm/)[1].replace(',', '.');
    assert.equal(+m[1].replace(',', '.'), Math.round(k * 3.14 * 10) / 10, e.titulo); n++;
  }
  assert.ok(n >= 3);
});
test('auditoría 2: la historia solo trae datos cotejados con una fuente abierta (regla 5): sin siglo ni autores sin cotejar', () => {
  const h = def.historia;
  assert.match(h.fuente.url, /^https:\/\/arxiv\.org\/abs\/1211\.5487$/);
  assert.match(h.fuente.titulo, /arXiv:1211\.5487.*arXiv:2504\.00327/);
  assert.ok(!/siglo II|a\. C\.|Freeth|2006|nature\.com/.test(h.texto + h.fuente.titulo + h.fuente.url));
  assert.match(h.texto, /unos 30 engranajes de bronce/);
});
test('auditoría 2: la mesa 3D usa los colores de la teoría (regla 4): A naranja, B turquesa y las demás ruedas sin verde ni violeta', () => {
  const G3 = require('../../../nucleo/engranajes3d.js'), mesa = def.laboratorio[0];
  for (const caso of G3.IDS) {
    const v = { caso, n: 3, t: 50 }, d = mesa.dibujo(v).datos;
    for (const w of d.ruedas) assert.equal(w.color || null, { A: 'c-o', B: 'c-i' }[w.id] || null, `${caso}: ${w.id}`);
    const lec = mesa.lectura(v);
    assert.ok(!/c-d|c-f/.test(JSON.stringify(lec)), `${caso}: la lectura no pinta la rueda de salida en verde ni en violeta`);
    assert.ok(!/undefined|null/.test(plano(lec)), caso);
  }
});
test('auditoría 2: casos guardados de los tres juegos de antes (toda su grilla vieja) caen en un valor de los controles de hoy', () => {
  const A = require('../../../nucleo/avance.js'), U = def.unidad;
  // Grillas de origin/main (v350): engranajes z 10 a 40 de 10 en 10; faja rb 2 a 6 y c; mismo-eje rc 1 a 5.
  const viejos = [].concat([10, 20, 30, 40].map(z => ['engranajes', { z }]),
    [2, 3, 4, 5, 6].flatMap(rb => ['abierta', 'cruzada'].map(c => ['faja', { rb, c }])), [1, 2, 3, 4, 5].map(rc => ['mismo-eje', { rc }]));
  const est = { avanceV: 1, teoria: { [U]: { ideas: {} } }, coleccion: viejos.map(([i, valores], k) => ({ id: 'v' + k, unidad: U, mesa: 'juego-' + i, valores })) };
  A.migrar(est);
  assert.equal(est.coleccion.length, viejos.length);
  for (const [k, c] of est.coleccion.entries()) {
    const j = idea(c.mesa.replace('juego-', '')).juega;
    assert.deepEqual(Object.keys(c.valores).sort(), j.controles.map(x => x.id).sort(), c.mesa);
    for (const x of j.controles) {
      const v = c.valores[x.id];
      if (x.opciones) assert.ok(x.opciones.some(o => o.valor === v), `${c.mesa} ${x.id} = ${v}`);
      else assert.ok(v >= x.min && v <= x.max && Math.abs((v - x.min) / x.paso - Math.round((v - x.min) / x.paso)) < 1e-9, `${c.mesa} ${x.id} = ${v}`);
    }
    assert.deepEqual(c.valoresAntes, viejos[k][1]);
    if (c.mesa === 'juego-faja') { assert.equal(c.valores.rb, viejos[k][1].rb); assert.equal(c.valores.c, viejos[k][1].c); }
  }
  // Las mesas del laboratorio conservan id y controles: sus casos guardados no se mudan.
  assert.deepEqual(def.laboratorio.map(m => [m.id, m.controles.map(x => x.id).join()]), [['taller-de-ruedas', 'caso,n,t'], ['tren-de-engranajes', 'za,zb,zc'], ['faja-libre', 'ra,rb,na,c']]);
});

test('calidad 2 tras la segunda auditoría (24 dic)', () => {
  assert.equal(def.calidad, 2);
});
