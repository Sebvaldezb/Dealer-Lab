'use strict';
// DIGVE 15.6: preparación reproducible. No crea ni elimina recursos Docker.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {PLAN,TABLES,withGuard,verifySql} = require('./instalarEnsayo.cjs');
const {generateEnv} = require('./despliegueManual.cjs');
const ROOT=path.resolve(__dirname,'..');
const TARGET=path.join(ROOT,'.dealerlab-limpio');
const expected=['COLLATION=utf8mb4_unicode_ci','TABLAS=19','JUEGOS=6','VARIANTES=6','PAGOS=4','BLACKJACK=34','HOLDEM=26','LECCIONES=60','MOTORES=27','EJERCICIOS=28','USUARIOS=0',...TABLES.map(t=>'TABLA:'+t),'GRANT USAGE ON *.* TO `dealerlab_app`@`%`','GRANT SELECT, INSERT, UPDATE ON `dealerlab_db`.* TO `dealerlab_app`@`%`'];
function profile(mode){
 if(mode==='--ensayo')return {DL_PROJECT:'dealerlab-limpio',DL_MYSQL_CONTAINER:'mysql01-limpio',DL_APP_CONTAINER:'appContainer-limpio',DL_MYSQL_PORT:'3310',DL_APP_PORT:'4002',DL_APP_IMAGE:'app01:limpio',DL_NETWORK:'red01-limpio',DL_VOLUME:'dealerlab_limpio_data'};
 if(mode==='--entrega')return {DL_PROJECT:'dealerlab-entrega',DL_MYSQL_CONTAINER:'mysql01',DL_APP_CONTAINER:'appContainer',DL_MYSQL_PORT:'3307',DL_APP_PORT:'4001',DL_APP_IMAGE:'app01:1',DL_NETWORK:'red01',DL_VOLUME:'dealerlab_mysql_data'};
 throw new Error('Usa --ensayo o --entrega.');
}
function checkNames(p,{containers,networks,volumes}){
 for(const [items,names] of [[containers,[p.DL_MYSQL_CONTAINER,p.DL_APP_CONTAINER]],[networks,[p.DL_NETWORK]],[volumes,[p.DL_VOLUME]]])for(const name of names)if(items.includes(name))throw new Error('Recurso ya existente: '+name+'. No se reutilizará.');
}
function docker(args){
 const r=spawnSync('docker',args,{encoding:'utf8',windowsHide:true,timeout:30000});
 if(r.error)throw r.error;if(r.status!==0)throw new Error('No se pudo consultar Docker: '+args.join(' '));return r.stdout.trim();
}
function preflight(p){
 const c=JSON.parse(docker(['context','inspect']));
 const endpoint=process.env.DOCKER_HOST||c[0]?.Endpoints?.docker?.Host||'';
 if(!/^(npipe|unix):\/\//.test(endpoint))throw new Error('Utiliza Docker local.');
 const list=args=>docker(args).split(/\r?\n/);
 checkNames(p,{containers:list(['ps','-a','--format','{{.Names}}']),networks:list(['network','ls','--format','{{.Name}}']),volumes:list(['volume','ls','--format','{{.Name}}'])});
 for(const key of Object.keys(p))if(process.env[key]!==undefined)throw new Error('Retira la variable de entorno externa '+key+' antes de preparar.');
}
function planFiles(root=ROOT){
 return PLAN.map(([file,predicate],i)=>({file,name:String(i+1).padStart(2,'0')+'.sql',guarded:!!predicate,sql:withGuard(fs.readFileSync(path.join(root,file),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n'),predicate)}));
}
function shell(files){
 // Subshell: funciona tanto si el entrypoint lo ejecuta como si lo carga con source.
 const calls=files.map(f=>`  echo 'Aplicando ${f.file}'\n  root_sql < "$payload/${f.name}" > "$output"\n${f.guarded?'  grep -Fxq DIGVE_142_COMMIT_OK "$output"\n':''}`).join('');
 return `#!/bin/bash\n(\n  set -eu\n  payload=/docker-entrypoint-initdb.d/payload\n  marker=/var/lib/mysql/.dealerlab-init-15.6-ok\n  output=$(mktemp)\n  trap 'rm -f "$output"' EXIT\n  root_sql() { MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --protocol=socket -uroot --default-character-set=utf8mb4 --batch --raw --skip-column-names dealerlab_db; }\n  app_sql() { MYSQL_PWD="$MYSQL_PASSWORD" mysql --protocol=socket -u"$MYSQL_USER" --default-character-set=utf8mb4 --batch --raw --skip-column-names dealerlab_db; }\n  test ! -e "$marker"\n  test "$(printf '%s\\n' "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA='dealerlab_db';" | root_sql)" = 0\n  printf '%s\\n' 'ALTER DATABASE dealerlab_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;' | root_sql\n${calls}  root_sql < "$payload/permisos.sql"\n  app_sql < "$payload/verificar.sql" > "$output"\n  cat "$output"\n  while IFS= read -r line; do grep -Fxq -- "$line" "$output"; done < "$payload/esperado.txt"\n  printf '%s\\n' 'DIGVE 15.6: SQL verificado: 23 scripts; 19 tablas.' > "$marker"\n  cat "$marker"\n)\n`;
}
function writeSetup(target,p,files,env=generateEnv()){
 // Nunca sobrescribir secretos o una inicialización anterior.
 fs.mkdirSync(target,{mode:0o700});
 const put=(rel,data,mode=0o644)=>fs.writeFileSync(path.join(target,rel),data,{flag:'wx',mode});
 try{
  fs.mkdirSync(path.join(target,'init','payload'),{recursive:true,mode:0o755});
  put('mysql.env',env.mysql,0o600);put('app.env',env.app,0o600);
  put('compose.env',Object.entries(p).map(([k,v])=>`${k}=${v}`).join('\n')+'\n',0o600);
  for(const f of files)put('init/payload/'+f.name,f.sql);
  put('init/payload/permisos.sql',"REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'dealerlab_app'@'%';\nGRANT SELECT, INSERT, UPDATE ON dealerlab_db.* TO 'dealerlab_app'@'%';\n");
  put('init/payload/verificar.sql',verifySql()+'\n');put('init/payload/esperado.txt',expected.join('\n')+'\n');
  put('init/01-dealerlab.sh',shell(files));
 }catch(e){throw new Error('Preparación incompleta. No se inició Docker. Revisa la carpeta nueva .dealerlab-limpio: '+e.message);}
}
function main(){
 if(process.argv.length!==3)throw new Error('Uso: node scripts/prepararCompose.cjs --ensayo|--entrega');
 if(fs.existsSync(TARGET))throw new Error('Ya existe .dealerlab-limpio. No se sobrescribirá. Conserva sus credenciales.');
 const p=profile(process.argv[2]);const files=planFiles();preflight(p);writeSetup(TARGET,p,files);
 console.log('Preparación lista: 23 SQL, 6 guardas y credenciales privadas generadas.');
 console.log('Proyecto: '+p.DL_PROJECT+' | app: '+p.DL_APP_PORT+' | MySQL: '+p.DL_MYSQL_PORT);
 console.log('No se crearon contenedores. Comprueba puertos y ejecuta Compose.');
}
if(require.main===module)try{main();}catch(e){console.error('DETENIDO: '+e.message);process.exitCode=1;}
module.exports={profile,checkNames,planFiles,shell,writeSetup,expected};
