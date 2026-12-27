// Arma la página: node herramientas/teoria-mundos/armar.js <salida>
//   Las mallas (.bin) van en base64 dentro de paquete.js: así cualquier alojamiento las sirve. Nada sale de internet.
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..') + '/', S = process.argv[2]; if (!S) { console.error('Falta la carpeta de salida'); process.exit(1); }
const l = [], pon = (f, b) => { fs.mkdirSync(path.dirname(path.join(S, f)), { recursive: true }); fs.writeFileSync(path.join(S, f), b); l.push(f); }, lee = f => fs.readFileSync(R + f), cp = (a, b = a) => pon(b, lee(a));
for (const f of ['nucleo/personaje.js', 'nucleo/pizarra-viva.js', 'nucleo/pizarra-magica.js', 'app/sala/aula-personajes.js', 'app/sala/aula-modulo.js', 'app/sala/aula.js', 'app/personajes/tilo.json', 'app/sala/aula/plano.json', 'app/sala/aula/aula.json', 'app/sala/aula/aula.webp', 'app/sala/aula/aula-piso.webp', 'app/sala/aula/loseta.webp', 'app/sala/fuentes/Archivo-400.woff2', 'app/sala/fuentes/Archivo-700.woff2']) cp(f);
cp('app/vendor/three/three-mesa.min.js', 'three-mesa.min.js'); cp('herramientas/pizarra-viva/sin-voz.js', 'sin-voz.js');
const bin = { 'app/personajes/tilo-0.bin': 0, 'app/sala/aula/aula.bin': 0 }; for (const c of ['fisica', 'quimica', 'razonamiento-verbal', 'razonamiento-matematico']) { cp(`app/sala/aula/${c}.json`); cp(`app/sala/aula/${c}-lejos.webp`); bin[`app/sala/aula/${c}-lejos.bin`] = 0; }
for (const f of Object.keys(bin)) bin[f] = lee(f).toString('base64');
pon('paquete.js', `/* Las mallas, por su nombre: fetch('….bin') las encuentra aquí. */
(function () { const B = ${JSON.stringify(bin)}, f = window.fetch.bind(window); window.fetch = (u, o) => { const b = typeof u === 'string' && B[u]; if (!b) return f(u, o); const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return Promise.resolve(new Response(a)); }; })();`);
for (const f of ['index.html', 'estilos.css', 'app.js', 'guion-energia.js', 'pista.js', 'viaje.js', 'leccion-energia.js', 'taller3d.js', 'mundo-parque.js', 'mundo-aula.js', 'mundo-cascada.js', 'escenario.js']) cp('herramientas/teoria-mundos/' + f, f);
console.log(l.length, 'archivos', (l.reduce((s, f) => s + fs.statSync(path.join(S, f)).size, 0) / 1e6).toFixed(2), 'MB'); module.exports = l;
