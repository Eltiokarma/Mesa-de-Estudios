// Arma la página de una lección: node herramientas/teoria-mundos/armar.js <salida> [energia|rosa|doble|reloj] [archivo de voz]
//   Las mallas (.bin) van en base64 dentro de paquete.js: así cualquier alojamiento las sirve. Nada sale de internet.
//   La voz (window.VOZ3) no vive en este repositorio, que es público: se pasa aparte y solo va a la página privada.
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..') + '/', [, , S, cual = 'energia', voz] = process.argv, AQUI = 'herramientas/teoria-mundos/';
const PIZARRA = ['app/pizarra/kit.js', 'app/pizarra/guion-tilo.js'];
const PAGINAS = {
  energia: { var: 'LeccionEnergia', titulo: 'Tilo explica dentro de un mundo 3D', busca: 'Lección de física en 3D: el gato Tilo explica la conservación de la energía mecánica dentro de una montaña rusa y junto a una cascada. Se mira con subtítulos, se suelta el carrito desde varias alturas y se responden dos preguntas. Es un simulador animado para el examen de admisión.',
    antes: ['app/pizarra/sin-voz.js'], suyos: ['guion-energia', 'pista', 'viaje', 'leccion-energia', 'taller3d', 'salon-3d', 'mundo-parque', 'mundo-aula', 'mundo-cascada'] },
  rosa: { var: 'LeccionRosaMundo', titulo: 'Tilo sale de la pizarra: el carrito de Rosa', busca: 'Lección de física en 3D con voz: el gato Tilo dibuja en la pizarra, entra al dibujo y explica trabajo, rozamiento y energía cinética en un mercado. Se responden preguntas, se prueba la rapidez del carrito y al final se guarda lo que descubriste. Es un simulador animado para el examen de admisión.',
    antes: PIZARRA, suyos: ['viaje', 'acciones', 'leccion-rosa-mundo', 'taller3d', 'gente-3d', 'mundo-mercado', 'salon-3d', 'pizarra-3d', 'mundo-pizarra'], respaldo: 'rosa' },
  doble: { var: 'LeccionDobleMundo', titulo: 'Rosa, con el doble: Tilo compara dos carritos', busca: 'Lección de física en 3D con voz: el gato Tilo compara el carrito de Rosa con 40 kg y con 20 kg, al lado uno del otro, para ver por qué empujar más no siempre da más rapidez. Se responden preguntas y se prueba la rapidez del carrito.',
    antes: PIZARRA, suyos: ['viaje', 'acciones', 'leccion-doble-mundo', 'taller3d', 'gente-3d', 'mundo-mercado', 'salon-3d', 'pizarra-3d', 'mundo-pizarra'], respaldo: 'doble' },
  reloj: { var: 'LeccionRelojMundo', quien: 'faro', titulo: 'Faro sale de la pizarra: el reloj de doña Justa', busca: 'Lección de razonamiento matemático en 3D con voz: el zorro Faro explica relojes que se adelantan y se atrasan en una plaza, frente a un terminal de buses. Los minutos salen del reloj en una faja; el alumno la corta en pedazos de 70 y Faro los cuenta a saltos. Es un simulador animado para el examen de admisión.',
    antes: ['app/pizarra/kit.js', 'app/pizarra/guion-reloj.js'], suyos: ['viaje', 'acciones', 'leccion-reloj-mundo', 'taller3d', 'gente-3d', 'mundo-plaza', 'salon-3d', 'pizarra-3d', 'mundo-pizarra'], respaldo: 'reloj' },
};
module.exports = { PAGINAS }; if (require.main !== module) return;
const q = PAGINAS[cual]; if (!S || !q) { console.error('Uso: armar.js <salida> [' + Object.keys(PAGINAS).join('|') + '] [archivo de voz]'); process.exit(1); }
const l = [], pon = (f, b) => { fs.mkdirSync(path.dirname(path.join(S, f)), { recursive: true }); fs.writeFileSync(path.join(S, f), b); if (!l.includes(f)) l.push(f); }, lee = f => fs.readFileSync(R + f), cp = (a, b = a) => pon(b, lee(a));
const quien = q.quien || 'tilo', cuerpo = q.candidato ? require('../personajes3d/armar.js').armar('../candidatos/' + quien, [0]) : null; if (cuerpo) { cuerpo.ficha.id = quien; pon(`app/personajes/${quien}.json`, JSON.stringify(cuerpo.ficha)); }
for (const f of [...(cuerpo ? [] : [`app/personajes/${quien}.json`]), 'app/sala/aula/plano.json', 'app/sala/aula/aula.json', 'app/sala/aula/aula.webp', 'app/sala/aula/aula-piso.webp', 'app/sala/aula/loseta.webp', 'app/sala/fuentes/Archivo-400.woff2', 'app/sala/fuentes/Archivo-700.woff2']) cp(f);
const bin = { [`app/personajes/${quien}-0.bin`]: 0, 'app/sala/aula/aula.bin': 0 }; for (const c of ['fisica', 'quimica', 'razonamiento-verbal', 'razonamiento-matematico']) { cp(`app/sala/aula/${c}.json`); cp(`app/sala/aula/${c}-lejos.webp`); bin[`app/sala/aula/${c}-lejos.bin`] = 0; }
for (const f of Object.keys(bin)) bin[f] = (cuerpo && f === `app/personajes/${quien}-0.bin` ? Buffer.from(cuerpo.bins[0]) : lee(f)).toString('base64');
pon('paquete.js', `/* Las mallas, por su nombre: fetch('….bin') las encuentra aquí. */
(function () { const B = ${JSON.stringify(bin)}, f = window.fetch.bind(window); window.fetch = (u, o) => { const b = typeof u === 'string' && B[u]; if (!b) return f(u, o); const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return Promise.resolve(new Response(a)); }; })();`);
cp('app/vendor/three/three-mesa.min.js', 'three-mesa.min.js'); cp(AQUI + 'estilos.css', 'estilos.css');
const guiones = ['three-mesa.min.js', 'paquete.js'], trae = f => { cp(f); guiones.push(f); }, suyo = f => { const b = path.basename(f); cp(path.posix.join(AQUI, `${f}.js`), `${b}.js`); guiones.push(`${b}.js`); };
for (const f of ['nucleo/personaje.js', 'nucleo/letra-de-mano.js', 'nucleo/pizarra-viva.js', 'nucleo/pizarra-magica.js', 'app/sala/aula-personajes.js', 'app/sala/aula-modulo.js', 'app/sala/aula.js', ...q.antes]) trae(f); for (const f of [...q.suyos, 'escenario']) suyo(f);
if (voz) { pon('voz.js', fs.readFileSync(voz)); guiones.push('voz.js'); }
// Sin 3D: la lección de siempre, con la misma voz. Se trae recién cuando hace falta.
let respaldo = null; if (q.respaldo) { const a = require('../../app/pizarra/indice.js').archivos(q.respaldo).map(f => f.slice(1)); for (const f of [...a, 'app/pizarra/pizarra.css', 'app/pizarra/fondo.json', 'app/pizarra/fondo-viva.webp']) cp(f); respaldo = { css: 'app/pizarra/pizarra.css', guiones: a.filter(f => !guiones.includes(f)) }; }
suyo('app'); pon('index.html', fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace('<!-- cabeza -->', `<title>${q.titulo}</title>\n<meta name="claude:search" content="${q.busca}">`).replace('<!-- guiones -->', `<script>window.LECCION_MUNDO = '${q.var}'; window.RESPALDO = ${JSON.stringify(respaldo)};</script>\n${guiones.map(f => `<script src="${f}"></script>`).join('\n')}`));
console.log(l.length, 'archivos', (l.reduce((s, f) => s + fs.statSync(path.join(S, f)).size, 0) / 1e6).toFixed(2), 'MB');
