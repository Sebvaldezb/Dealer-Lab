'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {PLAN,TABLES,withGuard,verifyOutput,verifySql}=require('../scripts/instalarEnsayo.cjs');
const root=path.resolve(__dirname,'..');
test('14.2: plan incluye cada SQL exactamente una vez y conserva el orden de migración',()=>{
 const listed=PLAN.map(x=>x[0]);
 const disk=['database.sql',...['Academia','entrenamiento'].flatMap(d=>fs.readdirSync(path.join(root,'scripts',d)).filter(x=>x.endsWith('.sql')).map(x=>`scripts/${d}/${x}`))];
 assert.equal(listed.length,23);assert.deepEqual([...listed].sort(),disk.sort());
 assert.equal(listed[0],'database.sql');assert.match(listed[5],/01_blackjack_profesional/);assert.match(listed[6],/3A_introduccion/);assert.match(listed[7],/02_progreso/);assert.match(listed[22],/06_evaluacion_fisica/);
});
test('14.2: exactamente los seis SQL de confirmación manual reciben guardia y COMMIT',()=>{
 for(const [file,predicate] of PLAN){const raw=fs.readFileSync(path.join(root,file),'utf8');const result=withGuard(raw,predicate);if(predicate){assert.match(raw,/START TRANSACTION;/);assert.doesNotMatch(raw,/^\s*COMMIT;/m);assert.match(result,/^CREATE TEMPORARY TABLE dl_guard_142/);assert.match(result,/INSERT INTO dl_guard_142 VALUES \(0\);/);assert.match(result,/INSERT INTO dl_guard_142 VALUES \(IF\(COALESCE/);assert.match(result,/\nCOMMIT;\nSELECT 'DIGVE_142_COMMIT_OK';/);}else assert.equal(result,raw);}
 assert.equal(PLAN.filter(x=>x[1]).length,6);
});
test('14.2: verificador exige los 19 nombres de tabla y los conteos esperados',()=>{
 const lines=['COLLATION=utf8mb4_unicode_ci','TABLAS=19','JUEGOS=6','VARIANTES=6','PAGOS=4','BLACKJACK=34','HOLDEM=26','LECCIONES=60','MOTORES=27','EJERCICIOS=28','USUARIOS=0',...TABLES.map(x=>'TABLA:'+x)];
 assert.equal(new Set(TABLES).size,19);assert.doesNotThrow(()=>verifyOutput(lines.join('\n')));
 for(let i=0;i<lines.length;i++) assert.throws(()=>verifyOutput(lines.filter((_,j)=>j!==i).join('\n')),/Comprobación SQL no superada/);
 assert.match(verifySql(),/SHOW GRANTS/);
});
test('14.2: la lista de tablas corresponde a los CREATE TABLE estáticos y dinámicos',()=>{
 const found=PLAN.flatMap(([f])=>[...fs.readFileSync(path.join(root,f),'utf8').matchAll(/CREATE TABLE\s+(?:IF NOT EXISTS\s+)?([a-z_]+)/gi)].map(x=>x[1]));
 assert.deepEqual([...new Set(found)].sort(),[...TABLES].sort());
});
