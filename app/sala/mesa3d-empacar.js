#!/usr/bin/env node
/* Arma una página suelta (un solo HTML, sin pedidos a la red) con la mesa nueva y las unidades que se pidan, para probarla
   en un celular sin publicar la app:
     node app/sala/mesa3d-empacar.js salida.html fisica.fluidos quimica.gases geometria.solidos-de-revolucion */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const leer = f => fs.readFileSync(path.join(R, f.replace(/^\//, '')), 'utf8');
const [salida, ...ids] = process.argv.slice(2);
if (!salida || !ids.length) { console.error('Uso: node app/sala/mesa3d-empacar.js salida.html <unidad> …'); process.exit(1); }
const cat = JSON.parse(leer('app/datos/catalogo.json')), us = ids.map(id => { for (const c of cat.cursos) { const u = c.unidades.find(x => x.id === id); if (u) return { u, c }; } throw new Error(`No existe la unidad ${id}`); });
const archivos = [...new Set(['app/vendor/three/three-mesa.min.js', 'nucleo/kit/kit.js', 'nucleo/kit/vivo3d.js', 'nucleo/kit/ambiente3d.js', 'nucleo/geometria3d.js', 'nucleo/kit/trazo.js', 'nucleo/kit/linea-tiempo.js', 'nucleo/ecuacion.js', 'nucleo/glosario.js', 'nucleo/teoria.js',
  ...us.flatMap(x => [...(x.u.teoria.requiere || []), x.u.teoria.archivo]), 'app/sala/mesa3d-luz.js', 'app/sala/mesa3d-controles.js', 'app/sala/mesa3d.js'].map(f => f.replace(/^\//, '')))];
const letra = n => `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(R, `app/sala/fuentes/Archivo-${n}.woff2`)).toString('base64')}) format("woff2");font-weight:${n};font-display:swap}`;
// De la hoja de la app solo hacen falta las variables de color (tema oscuro) y cómo se escribe una variable.
const app = leer('app/estilos.css'), bloque = s => { const i = app.indexOf(s); return i < 0 ? '' : app.slice(i, app.indexOf('}', i) + 1); };
const css = [letra(400), letra(700), bloque(':root{'), bloque(':root[data-theme="dark"]{'), app.split('\n').filter(l => /^\s*\.(var|ec|c-[oihdf])\b[^{]*\{[^}]*\}/.test(l)).join('\n'), leer('nucleo/kit/kit.css'), leer('app/sala/mesa3d.css'), 'html,body{margin:0;background:#14110f}'].join('\n').replace(/<\/style/gi, '<\\/style');
const arranque = `(function(){
  var us=${JSON.stringify(us.map(({ u, c }) => ({ u: { id: u.id, nombre: u.nombre }, c: { id: c.id, nombre: c.nombre } })))};
  var mesas=[]; us.forEach(function(x){(Teoria.unidades[x.u.id].laboratorio||[]).forEach(function(m){if(Kit.piezas[m.pieza]&&Kit.piezas[m.pieza].montar)mesas.push({mesa:m,unidad:x.u,curso:x.c})})});
  // Las primeras de cada curso, primero.
  var vistos={},pri=[],res=[];mesas.forEach(function(m){(vistos[m.curso.id]?res:pri).push(m);vistos[m.curso.id]=1});
  var clave='mesa3d-prueba',G;try{var d=JSON.parse(localStorage.getItem(clave)||'{}');G={leer:function(k){return d[k]},poner:function(k,v){d[k]=v;try{localStorage.setItem(clave,JSON.stringify(d))}catch(e){}}}}catch(e){G=undefined}
  var m=window.MESA=Mesa3D.montar(document.getElementById('mesa'),{mesas:pri.concat(res),cual:0,guardado:G,medidor:true});
})();`;
const html = `<!DOCTYPE html>
<html lang="es" data-theme="dark" data-interfaz="sala"><head><meta charset="utf-8"><title>Mesa nueva 3D: Física, Química y Geometría</title><meta name="claude:search" content="Mesa de Estudios: prueba de la mesa nueva en 3D con el cubo en el tanque, el cilindro de gas y el torno"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#14110f">
<style>${css}</style></head><body><div id="mesa"></div>
${archivos.map(f => `<script>${leer(f).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}</script>`).join('\n')}
<script>${arranque}</script></body></html>`;
fs.writeFileSync(salida, html);
console.log(salida, Math.round(html.length / 1024) + ' KB', archivos.length + ' archivos');
