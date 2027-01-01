// Arma la página: node herramientas/letras-dos-comas/armar.js <salida> [archivo de voz]
//   La voz (window.VOZ3) no vive en este repositorio, que es público: se pasa aparte y solo va a la página privada.
//   La malla de Iris va en base64 dentro de paquete.js: así cualquier alojamiento la sirve. Nada sale de internet.
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..') + '/', [, , S, voz] = process.argv; if (!S) { console.error('Falta la carpeta de salida'); process.exit(1); }
const l = [], pon = (f, b) => { fs.mkdirSync(path.dirname(path.join(S, f)), { recursive: true }); fs.writeFileSync(path.join(S, f), b); l.push(f); }, cp = (a, b = a) => pon(b, fs.readFileSync(R + a));
for (const f of ['nucleo/personaje.js', 'nucleo/paseo.js', 'app/sala/aula-personajes.js', 'app/personajes/iris.json', 'app/sala/fuentes/Archivo-400.woff2', 'app/sala/fuentes/Archivo-700.woff2']) cp(f);
cp('app/vendor/three/three-mesa.min.js', 'three-mesa.min.js'); for (const f of ['viaje.js', 'acciones.js', 'taller3d.js']) cp('herramientas/teoria-mundos/' + f, f);
pon('paquete.js', `/* La malla de Iris, por su nombre: fetch('….bin') la encuentra aquí. */
(function () { const B = ${JSON.stringify({ 'app/personajes/iris-0.bin': fs.readFileSync(R + 'app/personajes/iris-0.bin').toString('base64') })}, f = window.fetch.bind(window); window.fetch = (u, o) => { const b = typeof u === 'string' && B[u]; if (!b) return f(u, o); const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return Promise.resolve(new Response(a)); }; })();`);
for (const f of ['index.html', 'estilos.css', 'app.js', 'guion.js', 'guion-voz.js', 'motor.js', 'faja.js', 'leccion.js', 'manos.js', 'mundo-deposito.js', 'escena.js']) cp('herramientas/letras-dos-comas/' + f, f);
if (voz) { pon('voz.js', fs.readFileSync(voz)); fs.writeFileSync(path.join(S, 'index.html'), fs.readFileSync(path.join(S, 'index.html'), 'utf8').replace('<script src="app.js">', '<script src="voz.js"></script>\n$&')); }
console.log(l.length, 'archivos', (l.reduce((s, f) => s + fs.statSync(path.join(S, f)).size, 0) / 1e6).toFixed(2), 'MB'); module.exports = l;
