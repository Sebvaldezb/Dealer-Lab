# DealerLab — DIGVE 15.3: Imagen Docker

Aplicar en `DealerLab_V1_Ensayo`, después de validar 15.2. No reemplaza código existente, SQL, .env ni dependencias del host. Dockerfile usa Node 22 Debian (compatible con Vite 8 y módulos ESM requeridos por CommonJS), npm ci, compilación Linux, npm prune --omit=dev y una segunda etapa de ejecución con usuario node. Se conserva todo src porque los motores del backend requieren módulos mjs de views/components. Solo dist es publicado por Express. Se incluye scripts/crearAdmin.js para crear administradores más adelante. La lista de inclusión de .dockerignore excluye secretos de la raíz, node_modules, dist local y SQL de inicialización; los scripts SQL serán utilizados desde el host o por MySQL en la etapa Compose. No pasar contraseñas por ARG ni incluirlas en el código fuente.

## Construir y comprobar (PowerShell, desde raíz)

```powershell
npm test
docker build -t app01:1 .
docker image inspect app01:1 --format '{{.Id}}'
docker run --rm --entrypoint node app01:1 -e "const f=require('node:fs'); if(!f.existsSync('/app/dist/index.html') || f.existsSync('/app/.env')) process.exit(1); require('bcrypt'); require('./src/views/components/holdemManos.mjs'); console.log('dist y dependencias correctos; .env no incluido')"
```

Prueba HTTP sin conectar las bases de datos existentes (confirmar que 4001 esté libre y el nombre temporal no exista):

```powershell
docker run -d --rm --name dealerlab-imagen-prueba -p 127.0.0.1:4001:4000 -e DB_HOST=127.0.0.1 -e DB_PORT=3306 -e DB_USER=dealerlab_app -e DB_NAME=dealerlab_db app01:1
docker logs dealerlab-imagen-prueba
Invoke-RestMethod http://127.0.0.1:4001/api/health
(Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4001/login).StatusCode
docker stop dealerlab-imagen-prueba
```

No intentar iniciar sesión en esta prueba: no hay MySQL configurado. Health check únicamente verifica HTTP. El contenedor temporal se elimina al detenerse por --rm; la imagen permanece. No eliminar los contenedores mysql01 ni dealerlab-v1-ensayo, ni sus volúmenes. No publicar credenciales. Próxima etapa: red bridge red01, MySQL aislado y prueba manual con datos reales de ensayo. Las cuatro pruebas nuevas son estáticas, no construyen la imagen. La compilación Docker real queda por validar localmente. Total previsto: 145 pruebas. 
