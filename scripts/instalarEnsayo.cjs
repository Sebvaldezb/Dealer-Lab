'use strict';
// DIGVE 14.2: solo para una copia nueva, Docker local y MySQL aislado.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const ROOT = path.resolve(__dirname, '..');
const NAME = 'dealerlab-v1-ensayo';
const bj = '(SELECT COUNT(*) FROM lecciones WHERE id_juego=@bj AND activo=TRUE)';
const jsonBj = '(SELECT COUNT(*) FROM lecciones WHERE id_juego=@bj AND activo=TRUE AND JSON_VALID(contenido))';
const PLAN = [
 ['database.sql'],
 ['scripts/Academia/DealerLab_08.7.1_blackjack.sql', `@preparado=1 AND ${bj}=10 AND (SELECT COUNT(*) FROM pagos)=4`],
 ['scripts/Academia/DealerLab_08.7.1.1_metodo_blackjack_3_2.sql', `@preparado=1 AND ${bj}=18`],
 ['scripts/Academia/DealerLab_08.7.1.2B_blackjack_didactico.sql', `@preparado=1 AND @insertadas=5 AND @desactivadas=5 AND ${bj}=18`],
 ['scripts/Academia/DealerLab_08.7.1.2C_blackjack_avanzado.sql', `@preparado=1 AND @revisadas=18 AND @nuevas=2 AND @archivadas=18 AND ${bj}=20 AND ${jsonBj}=20`],
 ['scripts/Academia/01_blackjack_profesional.sql', `@preparado=1 AND @insertadas=23 AND @archivadas=20 AND ${bj}=23 AND ${jsonBj}=23`],
 ['scripts/Academia/DealerLab_08.7.1.3A_introduccion_blackjack.sql', '@intro_ok=1 AND @intro_insertadas=1 AND @intro_archivadas=1 AND (SELECT COUNT(*) FROM lecciones WHERE id_juego=@bj_intro AND activo=TRUE)=23 AND (SELECT COUNT(*) FROM lecciones WHERE id_juego=@bj_intro AND activo=TRUE AND version=4)=22 AND (SELECT COUNT(*) FROM lecciones WHERE id_juego=@bj_intro AND activo=TRUE AND version=5 AND JSON_LENGTH(contenido,\'$.bloques\')=20)=1'],
 ...['02_progreso_academico','03_blackjack_revision_pedagogica','04_blackjack_especializacion','05_repaso_espaciado','06_competencias_blackjack','07_holdem_fundamentos','08_holdem_turnos','09_holdem_apuestas','10_holdem_botes_laterales','11_holdem_incidencias'].map(x=>[`scripts/Academia/${x}.sql`]),
 ...['01_entrenamiento','02_ampliacion_practica','03_entrenamiento_avanzado','04_simulador_blackjack','05_evaluacion_practica','06_evaluacion_fisica'].map(x=>[`scripts/entrenamiento/${x}.sql`])
];
const TABLES = ['usuarios','juegos','variantes','lecciones','pagos','ejercicios','opciones','sesiones','intentos','evaluaciones','progreso_lecciones','repaso_tarjetas','evaluaciones_competencias','entrenamiento_sesiones','simulador_bj_preferencias','simulador_bj_rondas','simulador_bj_records','evaluacion_practica_intentos','evaluacion_fisica_intentos'];
function withGuard(sql, predicate) {
 if (!predicate) return sql;
 // En la misma conexión. Una clave duplicada => mysql batch termina sin llegar al COMMIT.
 // CREATE TEMPORARY TABLE no confirma la transacción; se crea antes de START TRANSACTION.
 return 'CREATE TEMPORARY TABLE dl_guard_142 (ok INT NOT NULL PRIMARY KEY) ENGINE=InnoDB;\nINSERT INTO dl_guard_142 VALUES (0);\n'+sql+'\nINSERT INTO dl_guard_142 VALUES (IF(COALESCE(('+predicate+'),0),1,0));\nCOMMIT;\nSELECT \'DIGVE_142_COMMIT_OK\';\n';
}
function run(args, options={}) {
 const result=spawnSync('docker',args,{encoding:'utf8',maxBuffer:64*1024*1024,windowsHide:true,...options});
 if(result.error) throw result.error;
 if(result.status!==0) throw new Error(`Docker terminó con código ${result.status}: ${(result.stderr||'').trim().slice(-3000)}`);
 return result.stdout||'';
}
function mysql(sql, app=false) {
 const command=app ? 'MYSQL_PWD="$MYSQL_PASSWORD" exec mysql --protocol=TCP -h127.0.0.1 -udealerlab_app --default-character-set=utf8mb4 --batch --raw --skip-column-names dealerlab_db' : 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot --default-character-set=utf8mb4 --batch --raw --skip-column-names dealerlab_db';
 return run(['exec','-i',NAME,'sh','-c',command],{input:sql+'\n'});
}
function verifySql() {
 return `SELECT CONCAT('COLLATION=',DEFAULT_COLLATION_NAME) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME=DATABASE();
SELECT CONCAT('TABLAS=',COUNT(*)) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_TYPE='BASE TABLE';
SELECT CONCAT('JUEGOS=',COUNT(*)) FROM juegos WHERE activo=TRUE;
SELECT CONCAT('VARIANTES=',COUNT(*)) FROM variantes WHERE activo=TRUE;
SELECT CONCAT('PAGOS=',COUNT(*)) FROM pagos;
SELECT CONCAT('BLACKJACK=',COUNT(*)) FROM lecciones l JOIN juegos j USING(id_juego) WHERE j.nombre='Blackjack' AND l.activo=TRUE AND JSON_VALID(l.contenido);
SELECT CONCAT('HOLDEM=',COUNT(*)) FROM lecciones l JOIN juegos j USING(id_juego) WHERE j.nombre='Texas Hold''em' AND l.activo=TRUE AND JSON_VALID(l.contenido);
SELECT CONCAT('LECCIONES=',COUNT(*)) FROM lecciones WHERE activo=TRUE;
SELECT CONCAT('MOTORES=',COUNT(*)) FROM ejercicios WHERE activo=TRUE AND JSON_UNQUOTE(JSON_EXTRACT(criterios,'$.version'))='1' AND JSON_EXTRACT(criterios,'$.motor') IS NOT NULL;
SELECT CONCAT('EJERCICIOS=',COUNT(*)) FROM ejercicios WHERE activo=TRUE;
SELECT CONCAT('USUARIOS=',COUNT(*)) FROM usuarios;
SELECT CONCAT('TABLA:',TABLE_NAME) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME;
SHOW GRANTS;`;
}
function verifyOutput(out) {
 const lines=new Set(out.split(/\r?\n/).map(x=>x.trim()));
 for (const expected of ['COLLATION=utf8mb4_unicode_ci','TABLAS=19','JUEGOS=6','VARIANTES=6','PAGOS=4','BLACKJACK=34','HOLDEM=26','LECCIONES=60','MOTORES=27','EJERCICIOS=28','USUARIOS=0',...TABLES.map(x=>'TABLA:'+x)]) {
  if(!lines.has(expected)) throw new Error('Comprobación SQL no superada: '+expected);
 }
}
async function main() {
 if(path.basename(ROOT)!=='DealerLab_V1_Ensayo') throw new Error('Extrae el código en una carpeta NUEVA llamada DealerLab_V1_Ensayo; no ejecutes en tu proyecto habitual.');
 if(fs.existsSync(path.join(ROOT,'.env'))) throw new Error('Ya existe .env. No se sobrescribirá ni se reutilizará una instalación existente.');
 if(process.argv.length!==3 || process.argv[2]!=='--confirmar-ensayo') throw new Error('Ejecuta node scripts/instalarEnsayo.cjs --confirmar-ensayo en la copia aislada.');
 const scripts=PLAN.map(([file,predicate])=>[file,withGuard(fs.readFileSync(path.join(ROOT,file),'utf8').replace(/^\uFEFF/,''),predicate)]);
 run(['info','--format','{{.ServerVersion}}']);
 const contexts=JSON.parse(run(['context','inspect']));
 const endpoint=process.env.DOCKER_HOST||contexts[0]?.Endpoints?.docker?.Host||'';
 if(!/^(npipe|unix):\/\//.test(endpoint)) throw new Error('Solo se admite Docker local (npipe o unix).');
 const existing=run(['ps','-a','--format','{{.Names}}']).trim().split(/\r?\n/);
 if(existing.includes(NAME)) throw new Error('Ya existe el contenedor de ensayo. No se reutilizará ni eliminará automáticamente.');
 const rootPass=crypto.randomBytes(24).toString('hex');
 const appPass=crypto.randomBytes(24).toString('hex');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dealerlab-142-'));
 const envFile=path.join(tmp,'mysql.env');
 try {
  fs.writeFileSync(envFile,`MYSQL_ROOT_PASSWORD=${rootPass}\nMYSQL_DATABASE=dealerlab_db\nMYSQL_USER=dealerlab_app\nMYSQL_PASSWORD=${appPass}\n`,{mode:0o600,flag:'wx'});
  console.log('Creando MySQL 8.0 aislado en 127.0.0.1:3308 (Docker puede descargar la imagen)...');
  run(['run','-d','--name',NAME,'--label','com.dealerlab.ensayo=v1','-p','127.0.0.1:3308:3306','--env-file',envFile,'mysql:8.0'],{timeout:600000});
 } finally {fs.rmSync(tmp,{recursive:true,force:true});}
 let ready=false;
 for(let i=0;i<90;i++) {
  try { if(mysql('SELECT 1;',true).trim()==='1') {ready=true;break;} } catch {}
  await delay(2000);
 }
 if(!ready) throw new Error('MySQL no está listo. Consulta docker logs '+NAME+'; no se ha ejecutado el esquema.');
 const log=path.join(ROOT,'docs','14.2_resultado_local.txt');
 fs.writeFileSync(log,'DIGVE 14.2 — ejecución local\n'+new Date().toISOString()+'\n');
 // Docker crea la base antes del primer SQL; fijar los valores originales del esquema.
 mysql('ALTER DATABASE dealerlab_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
 for(const [file,sql] of scripts) {
  console.log('Aplicando '+file);
  const output=mysql(sql);
  if(sql.includes('DIGVE_142_COMMIT_OK')&&!output.split(/\r?\n/).includes('DIGVE_142_COMMIT_OK')) throw new Error('No se recibió confirmación: '+file);
  fs.appendFileSync(log,'\n==== '+file+' ====\n'+output+'\n');
 }
 // La imagen concede ALL a la cuenta de aplicación sobre la base inicial.
 // Restringimos sus privilegios después de instalar; la cuenta root solo se usa en el contenedor.
 mysql("REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'dealerlab_app'@'%';\nGRANT SELECT, INSERT, UPDATE ON dealerlab_db.* TO 'dealerlab_app'@'%';");
 const out=mysql(verifySql(),true); verifyOutput(out);
 fs.appendFileSync(log,'\n==== Verificación como cuenta de aplicación ====\n'+out+'\n');
 const env=`PORT=4000\nDB_HOST=127.0.0.1\nDB_PORT=3308\nDB_USER=dealerlab_app\nDB_PASSWORD=${appPass}\nDB_NAME=dealerlab_db\nJWT_SECRET=${crypto.randomBytes(32).toString('hex')}\nJWT_EXPIRES_IN=8h\n`;
 fs.writeFileSync(path.join(ROOT,'.env'),env,{mode:0o600,flag:'wx'});
 console.log(out);
 console.log('SQL verificado. Se creó .env SOLO en esta copia. Continúa con el alta de administrador y las pruebas.');
}
if(require.main===module) main().catch(e=>{console.error('INSTALACIÓN DETENIDA:',e.message);console.error('No se elimina ni se modifica ningún contenedor anterior. Si se creó el contenedor de ensayo, conserva sus registros y revisa docs/14.2_instalacion.md.');process.exitCode=1;});
module.exports={PLAN,TABLES,withGuard,verifySql,verifyOutput};
