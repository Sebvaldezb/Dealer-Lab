'use strict';
// Lectura exclusiva de datos sintéticos de la instalación limpia. No imprime secretos.
const {spawnSync}=require('node:child_process');
const code=`const mysql=require('mysql2/promise');
(async()=>{let c;try{
c=await mysql.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});
const [juegos]=await c.execute('SELECT id_juego,nombre,descripcion,activo FROM juegos WHERE nombre LIKE ? ORDER BY id_juego',['DIGVE Postman %']);
const [usuarios]=await c.execute('SELECT id_usuario,nombre,correo,activo FROM usuarios WHERE correo LIKE ? ORDER BY id_usuario',['digve-%@dealerlab.example']);
console.log(JSON.stringify({juegos,usuarios},null,2));
if(!juegos.length||!usuarios.length)process.exitCode=2;
}catch(e){console.error('No se pudo verificar la persistencia:',e.code||'error');process.exitCode=1;}finally{if(c)await c.end();}})();`;
const result=spawnSync('docker',['exec','appContainer','node','-e',code],{stdio:'inherit',shell:false});
if(result.error){console.error('No fue posible ejecutar Docker.');process.exitCode=1;}else process.exitCode=result.status??1;
