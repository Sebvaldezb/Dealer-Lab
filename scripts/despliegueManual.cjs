'use strict';
// DIGVE 15.4. El usuario crea los recursos con docker network/volume/run.
// Este auxiliar genera credenciales e importa el esquema en el MySQL de ensayo.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {spawnSync} = require('node:child_process');
const {setTimeout: delay} = require('node:timers/promises');
const {PLAN,withGuard,verifySql,verifyOutput} = require('./instalarEnsayo.cjs');
const ROOT = path.resolve(__dirname,'..');
const NAME = 'mysql01-ensayo-compose';
const VOL = 'dealerlab_compose_data';
const NET = 'red01';
const LABEL = 'com.dealerlab.despliegue';
const MYSQL_ENV = path.join(ROOT,'.env.manual.mysql');
const APP_ENV = path.join(ROOT,'.env.manual.app');
const parseEnv = lines => Object.fromEntries(lines.filter(x=>x.includes('=')).map(x=>[x.slice(0,x.indexOf('=')),x.slice(x.indexOf('=')+1)]));
const hex = n => crypto.randomBytes(n).toString('hex');
function generateEnv(){
 const rootPassword=hex(24), appPassword=hex(24), jwt=hex(32);
 return {mysql:`MYSQL_ROOT_PASSWORD=${rootPassword}\nMYSQL_DATABASE=dealerlab_db\nMYSQL_USER=dealerlab_app\nMYSQL_PASSWORD=${appPassword}\n`,app:`PORT=4000\nDB_HOST=mysql01\nDB_PORT=3306\nDB_USER=dealerlab_app\nDB_PASSWORD=${appPassword}\nDB_NAME=dealerlab_db\nJWT_SECRET=${jwt}\nJWT_EXPIRES_IN=8h\n`};
}
function docker(args, options={}){
 const r=spawnSync('docker',args,{encoding:'utf8',windowsHide:true,maxBuffer:64*1024*1024,timeout:120000,...options});
 if(r.error) throw r.error;
 if(r.status!==0) throw new Error(`Docker: código ${r.status}: ${(r.stderr||'').trim().slice(-3000)}`);
 return r.stdout||'';
}
function localDocker(){
 const contexts=JSON.parse(docker(['context','inspect']));
 const endpoint=process.env.DOCKER_HOST||contexts[0]?.Endpoints?.docker?.Host||'';
 if(!/^(npipe|unix):\/\//.test(endpoint)) throw new Error('Utiliza Docker local, no un servidor remoto.');
 docker(['info','--format','{{.ServerVersion}}']);
}
function assertTarget(c, expected){
 const actual=parseEnv(c?.Config?.Env||[]);
 const expectedKeys=['MYSQL_ROOT_PASSWORD','MYSQL_PASSWORD','MYSQL_DATABASE','MYSQL_USER'];
 if(c?.Name!==`/${NAME}`||c?.Config?.Image!=='mysql:8.0'||c?.Config?.Labels?.[LABEL]!=='manual-15.4'||!c?.State?.Running||!c?.Mounts?.some(m=>m.Type==='volume'&&m.Name===VOL&&m.Destination==='/var/lib/mysql'&&m.RW)||!c?.NetworkSettings?.Networks?.[NET]?.Aliases?.includes('mysql01')||!expectedKeys.every(k=>expected[k]&&actual[k]===expected[k])) throw new Error('El destino no corresponde al MySQL aislado de la etapa 15.4. No se ejecutará SQL.');
}
function prepare(){
 if(fs.existsSync(MYSQL_ENV)||fs.existsSync(APP_ENV))throw new Error('Ya existen archivos de credenciales manuales. No se sobrescribirán.');
 if(docker(['ps','-a','--format','{{.Names}}']).split(/\r?\n/).some(n=>[NAME,'appContainer'].includes(n)))throw new Error('Ya existe un contenedor reservado. Revisar manualmente.');
 if(docker(['volume','ls','--format','{{.Name}}']).split(/\r?\n/).includes(VOL))throw new Error('Ya existe el volumen reservado. No se reutilizará automáticamente.');
 const e=generateEnv();
 fs.writeFileSync(MYSQL_ENV,e.mysql,{flag:'wx',mode:0o600});
 try{fs.writeFileSync(APP_ENV,e.app,{flag:'wx',mode:0o600});}catch(err){fs.unlinkSync(MYSQL_ENV);throw err;}
 console.log('Credenciales generadas: .env.manual.mysql y .env.manual.app. No las compartas.');
}
function mysql(sql,app=false){
 const command=app?'MYSQL_PWD="$MYSQL_PASSWORD" exec mysql --protocol=TCP -h127.0.0.1 -udealerlab_app --default-character-set=utf8mb4 --batch --raw --skip-column-names dealerlab_db':'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot --default-character-set=utf8mb4 --batch --raw --skip-column-names dealerlab_db';
 return docker(['exec','-i',NAME,'sh','-c',command],{input:sql+'\n'});
}
async function init(){
 const expected=parseEnv(fs.readFileSync(MYSQL_ENV,'utf8').split(/\r?\n/));
 const app=parseEnv(fs.readFileSync(APP_ENV,'utf8').split(/\r?\n/));
 if(expected.MYSQL_DATABASE!=='dealerlab_db'||expected.MYSQL_USER!=='dealerlab_app'||app.DB_HOST!=='mysql01'||app.DB_PORT!=='3306'||app.DB_USER!==expected.MYSQL_USER||app.DB_NAME!==expected.MYSQL_DATABASE||app.DB_PASSWORD!==expected.MYSQL_PASSWORD) throw new Error('Configuración manual inconsistente.');
 assertTarget(JSON.parse(docker(['inspect',NAME]))[0],expected);
 const scripts=PLAN.map(([file,predicate])=>[file,withGuard(fs.readFileSync(path.join(ROOT,file),'utf8').replace(/^\uFEFF/,''),predicate)]);
 let ready=false;
 for(let i=0;i<90;i++){try{if(mysql('SELECT 1;',true).trim()==='1'){ready=true;break;}}catch{}await delay(2000);}
 if(!ready)throw new Error('MySQL todavía no responde. Consulta docker logs '+NAME);
 if(mysql("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA='dealerlab_db';").trim()!=='0')throw new Error('La base no está vacía. No se ejecutarán migraciones sobre datos existentes.');
 const log=path.join(ROOT,'docs','15.4_resultado_local.txt');
 fs.mkdirSync(path.dirname(log),{recursive:true});
 fs.appendFileSync(log,'\nDIGVE 15.4 — '+new Date().toISOString()+'\n');
 mysql('ALTER DATABASE dealerlab_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
 for(const [file,sql] of scripts){
  console.log('Aplicando '+file);
  const out=mysql(sql);
  if(sql.includes('DIGVE_142_COMMIT_OK')&&!out.split(/\r?\n/).includes('DIGVE_142_COMMIT_OK'))throw new Error('No se recibió confirmación: '+file);
  fs.appendFileSync(log,'\n==== '+file+' ====\n'+out+'\n');
 }
 mysql("REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'dealerlab_app'@'%';\nGRANT SELECT, INSERT, UPDATE ON dealerlab_db.* TO 'dealerlab_app'@'%';");
 const out=mysql(verifySql(),true); verifyOutput(out);
 fs.appendFileSync(log,'\n==== Verificación como cuenta de aplicación ====\n'+out+'\n');
 console.log(out);console.log('SQL verificado: 23 scripts. Puedes arrancar appContainer.');
}
async function main(){
 if(process.argv.length!==4||process.argv[3]!=='--confirmar-ensayo'||!['preparar','inicializar'].includes(process.argv[2]))throw new Error('Uso: node scripts/despliegueManual.cjs preparar|inicializar --confirmar-ensayo');
 if(path.basename(ROOT)!=='DealerLab_V1_Ensayo')throw new Error('Ejecutar únicamente en DealerLab_V1_Ensayo.');
 localDocker();
 if(process.argv[2]==='preparar')prepare();else await init();
}
if(require.main===module)main().catch(e=>{console.error('DETENIDO:',e.message);console.error('No se eliminó ningún recurso de Docker. Si hubo un error de migración, conserva el registro antes de continuar.');process.exitCode=1;});
module.exports={generateEnv,parseEnv,assertTarget};
