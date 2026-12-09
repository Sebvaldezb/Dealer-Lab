import assert from 'node:assert/strict';
import {numeroValido,respuestaValida,editarNumero,siguientePregunta,puedeAvanzarAutomatico,PAUSA_MS} from '../src/views/components/entradaCompetencias.mjs';
let n=0;const check=(a,b)=>{assert.deepEqual(a,b);n++;};
for(const v of ['0','7','21','2017.5','2017.50','0.00','7,5','-75'])check(numeroValido(v),true);
for(const v of ['','-','0.','.5','1,000','1.234','123456789','NaN','1e2'])check(numeroValido(v),false);
check(editarNumero('','.'),'0.');check(editarNumero('0.','5'),'0.5');check(editarNumero('7.','.'),'7.');check(editarNumero('7.50','9'),'7.50');check(editarNumero('12345678','9'),'12345678');check(editarNumero('12.5','borrar'),'12.');check(editarNumero('12.5','limpiar'),'');check(editarNumero('7,','5'),'7.5');
const q={id:'1',tipo:'numero'},p={id:'2',tipo:'opcion',opciones:['Empate','Cobrar']};check(respuestaValida(p,'Empate'),true);check(respuestaValida(p,'Pagar'),false);check(siguientePregunta([q,p],0,{}),{indice:1,revision:false});check(siguientePregunta([q,p],1,{}),{indice:1,revision:true});
const base={abierto:true,auto:true,revision:false,resultado:null,busy:false,q,actual:'17',pendiente:{id:'1',valor:'17'}};
check(puedeAvanzarAutomatico(base),true);check(puedeAvanzarAutomatico({...base,actual:'99',pendiente:{id:'1',valor:'99'}}),true); // no se consulta la respuesta correcta
for(const cambio of [{auto:false},{abierto:false},{revision:true},{resultado:{}},{busy:true},{pendiente:null},{actual:'1'},{q:p},{actual:'17.',pendiente:{id:'1',valor:'17.'}}])check(puedeAvanzarAutomatico({...base,...cambio}),false);
check(PAUSA_MS,1500);console.log(`OK: ${n} comprobaciones de teclado, formato, avance y protección contra estados obsoletos.`);
