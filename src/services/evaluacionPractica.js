'use strict';
const M=require('./entrenamientoMotor.js');
const version=1;
// Los cuatro perfiles de 10.1 conservan versión, tiempo y límite de intentos.
const perfiles={sumas:[10,120],manos:[10,120],pagos:[10,120],ruleta:[10,90],mesa:[5,300],liquidacion:[10,150],ruleta_pagos:[10,150],denominaciones:[10,150],holdem_showdown:[10,180],ultimate_ante:[10,180],bj_acumulado:[10,120],bj_dealer:[10,120],bj_split_doble:[10,180],bj_par:[10,150],bj_lucky:[10,150],bj_seguro:[10,120],ruleta_reconocer:[10,150],ruleta_combinadas:[10,240],ruleta_externas:[10,150],holdem_categoria:[10,180],holdem_botes:[10,240],ultimate_play:[10,180],ultimate_blind:[10,180],ultimate_trips:[10,180],chipeo_cambio:[10,120]};
const catalogo=Object.freeze(Object.fromEntries(Object.entries(perfiles).map(([modo,[cantidad,segundos]])=>[modo,Object.freeze({modo,version,titulo:M.catalogo[modo].titulo,juego:M.catalogo[modo].juego,cantidad,segundos,minimo:80,intentos:3})])));
const obtener=modo=>typeof modo==='string'&&Object.hasOwn(catalogo,modo)?catalogo[modo]:null;
const crear=modo=>{const perfil=obtener(modo);if(!perfil)throw Error('Evaluación no disponible.');return {perfil:{...perfil},preguntas:Array.from({length:perfil.cantidad},()=>M.generar(modo)),respuestas:[]}};
// No exponer digitos: la longitud y los decimales de la respuesta son una pista.
function pregunta(q){const {digitos,...resto}=M.publica(q);if(q.modo==='ruleta_pagos')delete resto.m;if(q.modo==='mesa')return {...resto,tipo:'mesa',opciones:['Cobrar','Empate','Pagar']};return {...resto,tipo:resto.opciones?'opcion':'numerica'};}
function finalizar(e,motivo,ahora){if(e.cierre)return;const aciertos=e.respuestas.filter(r=>r.correcta).length,calificacion=100*aciertos/e.perfil.cantidad;e.cierre={motivo,calificacion,aciertos,errores:e.respuestas.length-aciertos,omitidas:e.perfil.cantidad-e.respuestas.length,aprobada:motivo!=='abandono'&&calificacion>=e.perfil.minimo,finMs:ahora};}
function caducar(e,ahora){if(!e.cierre&&ahora>=e.limiteMs)finalizar(e,'tiempo',ahora);return e;}
function responder(e,orden,valor,ahora){caducar(e,ahora);if(e.cierre)return e;if(!Number.isInteger(orden)||orden<0||orden>e.respuestas.length)throw Error('Orden de respuesta inválido.');if(orden<e.respuestas.length)return e;const r=M.corregir(e.preguntas[orden],valor);e.respuestas.push({respuesta:valor,correcta:r.correcta,esperado:r.esperado});if(e.respuestas.length===e.perfil.cantidad)finalizar(e,'completa',ahora);return e;}
function publica(e,id,ahora){return {id,perfil:e.perfil,contestadas:e.respuestas.length,restanteMs:Math.max(0,e.limiteMs-ahora),cerrada:!!e.cierre,pregunta:e.cierre?null:pregunta(e.preguntas[e.respuestas.length]),resultado:e.cierre?{...e.cierre,detalle:e.preguntas.map((q,i)=>({numero:i+1,pregunta:pregunta(q),respuesta:e.respuestas[i]?.respuesta??null,esperado:M.solucion(q),correcta:e.respuestas[i]?.correcta??false}))}:null};}
module.exports={catalogo,version,obtener,crear,pregunta,finalizar,caducar,responder,publica};
