'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {parseEnv,assertTarget}=require('./despliegueManual.cjs');
const ROOT=path.resolve(__dirname,'..');
function docker(args,opts={}) {
 const r=spawnSync('docker',args,{encoding:'utf8',windowsHide:true,maxBuffer:64*1024*1024,timeout:120000,...opts});
 if(r.error||r.status!==0)throw new Error('Falló '+args[0]+'; revisa Docker local. No se modificó ningún contenedor.');
 return r.stdout;
}
function assertApp(c,e){
 const a=parseEnv(c?.Config?.Env||[]);
 if(c?.Name!=='/appContainer'||c?.Config?.Image!=='app01:1'||c?.Config?.Labels?.['com.dealerlab.despliegue']!=='manual-15.4'||!c?.State?.Running||!c?.NetworkSettings?.Networks?.red01||!['DB_HOST','DB_PORT','DB_USER','DB_PASSWORD','DB_NAME','JWT_SECRET'].every(k=>e[k]&&a[k]===e[k]))throw new Error('appContainer no corresponde al ensayo manual activo.');
}
function main(){
 if(path.basename(ROOT)!=='DealerLab_V1_Ensayo'||process.argv[2]!=='--confirmar-ensayo')throw new Error('Ejecuta en DealerLab_V1_Ensayo con --confirmar-ensayo.');
 const ctx=JSON.parse(docker(['context','inspect']));
 if(!/^(npipe|unix):\/\//.test(process.env.DOCKER_HOST||ctx[0]?.Endpoints?.docker?.Host||''))throw new Error('Usa Docker local.');
 const read=n=>parseEnv(fs.readFileSync(path.join(ROOT,n),'utf8').split(/\r?\n/));
 const m=read('.env.manual.mysql'),a=read('.env.manual.app');
 if(m.MYSQL_DATABASE!=='dealerlab_db'||m.MYSQL_USER!=='dealerlab_app'||a.DB_HOST!=='mysql01'||a.DB_PORT!=='3306'||a.DB_NAME!==m.MYSQL_DATABASE||a.DB_USER!==m.MYSQL_USER||a.DB_PASSWORD!==m.MYSQL_PASSWORD)throw new Error('Configuración incompatible.');
 assertTarget(JSON.parse(docker(['inspect','mysql01-ensayo-compose']))[0],m);
 assertApp(JSON.parse(docker(['inspect','appContainer']))[0],a);
 const check=docker(['exec','appContainer','node','-e',`const m=require('mysql2/promise');(async()=>{const c=await m.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});try{const [r]=await c.query('SELECT COUNT(*) AS n FROM juegos');if(r[0].n<1)throw Error('sin juegos');console.log('SQL_OK')}finally{await c.end()}})().catch(()=>process.exitCode=1)`]);
 if(!check.includes('SQL_OK'))throw new Error('Conexión SQL no verificada.');
 const dir=path.resolve(ROOT,'..','DealerLab_Respaldos');fs.mkdirSync(dir,{recursive:true});
 const file=path.join(dir,'ensayo-15.5-'+new Date().toISOString().replace(/[:.]/g,'-')+'.sql');
 const dump=docker(['exec','mysql01-ensayo-compose','sh','-c','MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -uroot --single-transaction --no-tablespaces --databases dealerlab_db'],{encoding:null});
 if(!dump?.length||!dump.toString('utf8').includes('-- Dump completed on'))throw new Error('Respaldo incompleto; no continuar.');
 fs.writeFileSync(file,dump,{flag:'wx',mode:0o600});
 console.log('Destino manual verificado. Conexión SQL correcta.');
 console.log('Respaldo SQL guardado fuera del proyecto: '+file);
 console.log('No se modificaron contenedores. Puedes realizar la migración.');
}
if(require.main===module){try{main()}catch(e){console.error('DETENIDO: '+e.message);process.exitCode=1}}
module.exports={assertApp};
